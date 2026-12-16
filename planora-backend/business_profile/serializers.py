
from rest_framework import serializers
from .models import BusinessProfile


ALLOWED_FACILITIES = {
    'Access Control',
    'Accessible Ramps',
    'Air Conditioning',
    'Break Room',
    'Cafeteria',
    'CCTV Security',
    'Changing Area',
    'Changing Room',
    'Changing Rooms',
    'Client Waiting Area',
    'Collaboration Space',
    'Color-Accurate Lighting',
    'Cooling System',
    'Customer Parking',
    'Customer Seating',
    'Customer Service Window',
    'Customer Waiting Area',
    'Dining Area',
    'Dining Facility',
    'Drinking Water',
    'Dust Extraction',
    'Elevator',
    'Emergency Exits',
    'Employee Seating',
    'ESD Protection',
    'Fire Extinguisher',
    'Fire Safety',
    'First Aid',
    'First Aid Room',
    'Full-Length Mirrors',
    'Generator / Power Backup',
    'Green Room',
    'Guest Parking',
    'Guest Restroom',
    'Guest Restrooms',
    'Guest Seating',
    'Hand Wash Area',
    'Hand Wash Facility',
    'Hand Wash Station',
    'High-Speed Internet',
    'Industrial Ventilation',
    'Landscaped Area',
    'Library',
    'Loading Area',
    'Meditation Space',
    'Meeting Room',
    'Mirrors',
    'Parking',
    'Patient Waiting Area',
    'Playground',
    'Power Backup',
    'Privacy / Soundproofing',
    'Privacy Area',
    'Relaxation Lounge',
    'Restricted Access',
    'Restroom',
    'Restrooms',
    'School Bus Parking',
    'Security System',
    'Shopping Baskets',
    'Shower Facility',
    'Showers',
    'Soft Lighting',
    'Soundproof Room',
    'Staff Changing Area',
    'Staff Restroom',
    'Staff Workspace',
    'Student Restrooms',
    'Student Waiting Area',
    'Swimming Pool',
    'Vehicle Parking',
    'Ventilation',
    'Video Conference Setup',
    'Waste Collection',
    'Waste Disposal',
    'Waste Storage',
    'Waste Treatment',
    'Water Supply',
    'Wheelchair Access',
    'Wi-Fi',
    'Worker Changing Room',
    'Worker Rest Area',
    'Worker Restroom',
    'Worker Safety Equipment',

    # Existing backend test facilities
    'Office Space',
    'Customer / Client Area',
    'Storage / Warehouse',
    'Parking Facility',
    'Internet & Wi-Fi',
    'Computer & IT Setup',
    'Inventory / Stock Area',
    'Delivery / Loading Area',
    'Restroom Facility',
    'Meeting / Conference Room',
}


class BusinessProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = BusinessProfile
        fields = [
            'id',
            'business_name',
            'business_type',
            'category',
            'description',
            'city',
            'state',
            'seating_capacity',
            'space_size',
            'facilities',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
        ]

    def validate_business_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                'Business name is required.'
            )

        return value

    def validate_city(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                'City is required.'
            )

        return value

    def validate_state(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                'State is required.'
            )

        return value

    
    def validate_facilities(self, value):

        if not isinstance(value, list):
            raise serializers.ValidationError(
                'Facilities must be a list.'
            )

        if not all(isinstance(item, str) for item in value):
            raise serializers.ValidationError(
                'Each facility must be a valid text value.'
            )

        # Reject duplicate selections
        if len(value) != len(set(value)):
            raise serializers.ValidationError(
                'Duplicate facilities are not allowed.'
            )

        invalid_items = []

        for item in value:
            item = item.strip()

            if not item:
                invalid_items.append(item)
                continue

            # New frontend format: Requirement: ...
            if item.startswith('Requirement: '):
                label = item.removeprefix('Requirement: ').strip()

                if not label:
                    invalid_items.append(item)

            # New frontend format: Facility: ...
            elif item.startswith('Facility: '):
                label = item.removeprefix('Facility: ').strip()

                if not label:
                    invalid_items.append(item)

            # Old plain facility values: preserve compatibility
            elif item in ALLOWED_FACILITIES:
                continue

            else:
                invalid_items.append(item)

        if invalid_items:
            raise serializers.ValidationError(
                f'Invalid facilities: {", ".join(invalid_items)}'
            )

        return value
