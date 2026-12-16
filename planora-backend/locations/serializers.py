
from rest_framework import serializers

from .models import (
    LocationRecommendation,
    NearbyFacility,
    SavedLocation
)


class LocationRecommendationSerializer(serializers.ModelSerializer):

    class Meta:
        model = LocationRecommendation

        fields = [
            'id',
            'name',
            'area',
            'city',
            'state',
            'business_type',
            'monthly_rent',
            'footfall',
            'competition',
            'suitability_score',
            'latitude',
            'longitude',
            'description',
            'connectivity',
            'features',
            'reasons',
            'advantages',
            'disadvantages',
            'nearby_facilities',
            'suitable_business_types',
            'source',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
        ]

    def validate_suitability_score(self, value):
        if value is not None and not 0 <= value <= 100:
            raise serializers.ValidationError(
                'Suitability score must be between 0 and 100.'
            )
        return value

    def validate_features(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError(
                'Features must be a list.'
            )
        return value

    def validate_reasons(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError(
                'Reasons must be a list.'
            )
        return value

    def validate_advantages(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError(
                'Advantages must be a list.'
            )
        return value

    def validate_disadvantages(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError(
                'Disadvantages must be a list.'
            )
        return value

    def validate_nearby_facilities(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError(
                'Nearby facilities must be a list.'
            )
        return value

    def validate_suitable_business_types(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError(
                'Suitable business types must be a list.'
            )
        return value


class NearbyFacilitySerializer(serializers.ModelSerializer):

    class Meta:
        model = NearbyFacility

        fields = [
            'id',
            'name',
            'name_ta',
            'category',
            'facility_type',
            'city',
            'address',
            'address_ta',
            'latitude',
            'longitude',
            'osm_id',
            'source',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
        ]


class SavedLocationSerializer(serializers.ModelSerializer):

    class Meta:
        model = SavedLocation

        fields = [
            'id',
            'location',
            'name',
            'area',
            'city',
            'business_type',
            'latitude',
            'longitude',
            'location_data',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
        ]

    def validate_location_data(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError(
                'Location data must be a JSON object.'
            )
        return value
