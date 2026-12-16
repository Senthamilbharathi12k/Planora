
from django.db import transaction

from rest_framework import viewsets, filters, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import (
    IsAuthenticatedOrReadOnly,
    AllowAny,
    IsAuthenticated,
)
from rest_framework.exceptions import ValidationError

from .models import (
    LocationRecommendation,
    NearbyFacility,
    SavedLocation,
)

from .serializers import (
    LocationRecommendationSerializer,
    NearbyFacilitySerializer,
    SavedLocationSerializer,
)

from .osm_services import (
    geocode_city,
    fetch_nearby_facilities,
)


# =====================================================
# 1. LOCATION RECOMMENDATION API
# =====================================================

class LocationRecommendationViewSet(viewsets.ModelViewSet):

    queryset = LocationRecommendation.objects.all()
    serializer_class = LocationRecommendationSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = [
        'name',
        'area',
        'city',
        'business_type',
    ]

    ordering_fields = [
        'monthly_rent',
        'suitability_score',
        'name',
    ]

    def get_queryset(self):

        queryset = super().get_queryset()

        city = self.request.query_params.get('city')
        business_type = self.request.query_params.get('business_type')
        max_rent = self.request.query_params.get('max_rent')

        if city:
            queryset = queryset.filter(
                city__icontains=city.strip()
            )

        if business_type:
            queryset = queryset.filter(
                business_type=business_type
            )

        if max_rent:

            try:
                rent = float(max_rent)

                if rent < 0:
                    raise ValueError

                queryset = queryset.filter(
                    monthly_rent__lte=rent
                )

            except (ValueError, TypeError):

                raise ValidationError({
                    'max_rent': (
                        'Enter a valid non-negative rent amount.'
                    )
                })

        return queryset

    @action(
        detail=False,
        methods=['post'],
        permission_classes=[AllowAny],
    )
    def compare(self, request):

        ids = request.data.get(
            'location_ids',
            request.data.get('ids', [])
        )

        if not isinstance(ids, list):
            raise ValidationError({
                'location_ids': 'Location IDs must be a list.'
            })

        if len(ids) < 2:
            raise ValidationError({
                'location_ids': 'Provide at least two location IDs.'
            })

        if len(ids) > 3:
            raise ValidationError({
                'location_ids': 'Maximum three locations can be compared.'
            })

        for location_id in ids:

            if (
                isinstance(location_id, bool)
                or not isinstance(location_id, int)
                or location_id <= 0
            ):
                raise ValidationError({
                    'location_ids': (
                        'Every location ID must be a positive integer.'
                    )
                })

        if len(ids) != len(set(ids)):
            raise ValidationError({
                'location_ids': 'Duplicate location IDs are not allowed.'
            })

        locations = LocationRecommendation.objects.filter(
            id__in=ids
        )

        if locations.count() != len(ids):
            raise ValidationError({
                'location_ids': 'One or more location IDs are invalid.'
            })

        location_map = {
            location.id: location
            for location in locations
        }

        ordered_locations = [
            location_map[location_id]
            for location_id in ids
        ]

        serializer = self.get_serializer(
            ordered_locations,
            many=True
        )

        best_location = max(
            ordered_locations,
            key=lambda location: (
                location.suitability_score
                if location.suitability_score is not None
                else -1
            )
        )

        return Response({
            'message': 'Locations compared successfully.',
            'total_compared': len(ordered_locations),
            'locations': serializer.data,
            'best_location': LocationRecommendationSerializer(
                best_location
            ).data,
        }, status=status.HTTP_200_OK)


# =====================================================
# 2. NEARBY FACILITY API
# =====================================================

class NearbyFacilityViewSet(viewsets.ModelViewSet):

    queryset = NearbyFacility.objects.all()
    serializer_class = NearbyFacilitySerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = [
        'name',
        'name_ta',
        'city',
        'category',
        'facility_type',
        'address',
        'address_ta',
    ]

    ordering_fields = [
        'name',
        'category',
    ]

    def get_queryset(self):

        queryset = super().get_queryset()

        city = self.request.query_params.get('city')
        category = self.request.query_params.get('category')

        if city:
            queryset = queryset.filter(
                city__icontains=city.strip()
            )

        if category:
            queryset = queryset.filter(
                category=category
            )

        return queryset


# =====================================================
# 3. OPENSTREETMAP FACILITY DISCOVERY API
# POST /api/locations/discover/
# =====================================================

@api_view(['POST'])
@permission_classes([AllowAny])
def discover_nearby_facilities(request):

    """
    Discover nearby facilities using OpenStreetMap.

    Existing non-empty names and addresses are preserved.
    Only valid new information fills empty fields.
    """

    city = request.data.get('city', '')
    country = request.data.get('country', 'India')
    radius = request.data.get('radius', 3000)

    if not isinstance(city, str) or not city.strip():
        return Response(
            {'error': 'City name is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not isinstance(country, str) or not country.strip():
        return Response(
            {'error': 'Country name is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    city = city.strip()
    country = country.strip()

    try:
        radius = int(radius)
    except (ValueError, TypeError):
        return Response(
            {'error': 'Radius must be a valid integer.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not 250 <= radius <= 10000:
        return Response(
            {'error': 'Radius must be between 250 and 10000 metres.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:

        city_data = geocode_city(city, country)

        facilities = fetch_nearby_facilities(
            city_data['latitude'],
            city_data['longitude'],
            radius,
        )

        if not isinstance(facilities, list):
            raise RuntimeError(
                'Invalid facility data received from OpenStreetMap.'
            )

        created_count = 0
        updated_count = 0
        unchanged_count = 0

        # Validate the complete OSM result before database writes.
        valid_facilities = []

        for facility in facilities:

            if not isinstance(facility, dict):
                continue

            osm_id = facility.get('osm_id')
            latitude = facility.get('latitude')
            longitude = facility.get('longitude')

            if not osm_id or latitude is None or longitude is None:
                continue

            valid_facilities.append(facility)

        with transaction.atomic():

            for facility in valid_facilities:

                osm_id = str(facility['osm_id'])

                incoming_name = str(
                    facility.get('name') or ''
                ).strip()

                incoming_name_ta = str(
                    facility.get('name_ta') or ''
                ).strip()

                incoming_address = str(
                    facility.get('address') or ''
                ).strip()

                incoming_address_ta = str(
                    facility.get('address_ta') or ''
                ).strip()

                defaults = {
                    'name': incoming_name or 'Unnamed place',
                    'name_ta': incoming_name_ta,
                    'category': facility.get('category', 'Other'),
                    'facility_type': facility.get(
                        'facility_type', ''
                    ),
                    'city': city,
                    'address': incoming_address,
                    'address_ta': incoming_address_ta,
                    'latitude': facility['latitude'],
                    'longitude': facility['longitude'],
                    'source': 'OpenStreetMap',
                }

                obj, created = NearbyFacility.objects.get_or_create(
                    osm_id=osm_id,
                    defaults=defaults,
                )

                if created:
                    created_count += 1
                    continue

                changed_fields = []

                # Replace only blank or generic names.
                generic_names = {
                    '',
                    'unnamed place',
                    'unnamed facility',
                }

                if (
                    incoming_name
                    and obj.name.strip().lower() in generic_names
                    and incoming_name.strip().lower() not in generic_names
                ):
                    obj.name = incoming_name
                    changed_fields.append('name')

                # Fill Tamil name only if currently empty.
                if not obj.name_ta and incoming_name_ta:
                    obj.name_ta = incoming_name_ta
                    changed_fields.append('name_ta')

                # Fill addresses only if currently empty.
                if not obj.address and incoming_address:
                    obj.address = incoming_address
                    changed_fields.append('address')

                if not obj.address_ta and incoming_address_ta:
                    obj.address_ta = incoming_address_ta
                    changed_fields.append('address_ta')

                # Keep existing category unless it is generic.
                if (
                    obj.category == 'Other'
                    and facility.get('category')
                ):
                    obj.category = facility['category']
                    changed_fields.append('category')

                if not obj.facility_type and facility.get('facility_type'):
                    obj.facility_type = facility['facility_type']
                    changed_fields.append('facility_type')

                # Refresh coordinates from the same OSM object.
                obj.latitude = facility['latitude']
                obj.longitude = facility['longitude']
                changed_fields.extend(['latitude', 'longitude'])

                if changed_fields:
                    obj.save(update_fields=list(set(changed_fields)))
                    updated_count += 1
                else:
                    unchanged_count += 1

        return Response(
            {
                'message': 'Nearby facilities fetched successfully.',
                'city': city,
                'country': country,
                'latitude': city_data['latitude'],
                'longitude': city_data['longitude'],
                'total_facilities': len(facilities),
                'valid_facilities': len(valid_facilities),
                'created_facilities': created_count,
'updated_facilities': updated_count,
'unchanged_facilities': unchanged_count,
'saved_facilities': created_count + updated_count,
            },
            status=status.HTTP_200_OK
        )

    except ValueError as error:
        return Response(
            {'error': str(error)},
            status=status.HTTP_400_BAD_REQUEST
        )

    except Exception:
        return Response(
            {
                'error': (
                    'Unable to fetch OpenStreetMap data. '
                    'Please try again later.'
                )
            },
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )


# =====================================================
# 4. USER SAVED LOCATION API
# =====================================================

class SavedLocationViewSet(viewsets.ModelViewSet):

    serializer_class = SavedLocationSerializer
    permission_classes = [IsAuthenticated]

    http_method_names = [
        'get',
        'post',
        'delete',
        'head',
        'options',
    ]

    def get_queryset(self):
        return SavedLocation.objects.filter(
            user=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
