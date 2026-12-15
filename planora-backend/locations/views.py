
from django.db import transaction

from rest_framework import viewsets, filters, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticatedOrReadOnly, AllowAny
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticatedOrReadOnly, AllowAny, IsAuthenticated
from .models import LocationRecommendation, NearbyFacility,SavedLocation

from .serializers import (
    LocationRecommendationSerializer,
    NearbyFacilitySerializer,
    SavedLocationSerializer
    
)

from .osm_services import (
    geocode_city,
    fetch_nearby_facilities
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
        filters.OrderingFilter
    ]

    search_fields = [
        'name',
        'area',
        'city',
        'business_type'
    ]

    ordering_fields = [
        'monthly_rent',
        'suitability_score',
        'name'
    ]

    def get_queryset(self):

        queryset = super().get_queryset()

        city = self.request.query_params.get('city')
        business_type = self.request.query_params.get('business_type')
        max_rent = self.request.query_params.get('max_rent')

        # City filter
        if city:
            queryset = queryset.filter(
                city__icontains=city.strip()
            )

        # Business type filter
        if business_type:
            queryset = queryset.filter(
                business_type=business_type
            )

        # Maximum rent filter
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
                    'max_rent': 'Enter a valid non-negative rent amount.'
                })

        return queryset

    # =================================================
    # LOCATION COMPARISON API
    # POST /api/locations/recommendations/compare/
    # =================================================

    @action(
    detail=False,
    methods=['post'],
    permission_classes=[AllowAny]
    )
    def compare(self, request):

        # Support both request formats:
        # {"location_ids": [1, 2]}
        # {"ids": [1, 2]}

        ids = request.data.get(
            'location_ids',
            request.data.get('ids', [])
        )

        # Validate list
        if not isinstance(ids, list):

            raise ValidationError({
                'location_ids': 'Location IDs must be provided as a list.'
            })

        # Minimum locations
        if len(ids) < 2:

            raise ValidationError({
                'location_ids': 'Provide at least two location IDs to compare.'
            })

        # Maximum locations
        if len(ids) > 3:

            raise ValidationError({
                'location_ids': 'You can compare a maximum of three locations.'
            })

        # Validate IDs
        for location_id in ids:

            if (
                isinstance(location_id, bool)
                or not isinstance(location_id, int)
                or location_id <= 0
            ):

                raise ValidationError({
                    'location_ids': 'Every location ID must be a positive integer.'
                })

        # Check duplicate IDs
        if len(ids) != len(set(ids)):

            raise ValidationError({
                'location_ids': 'Duplicate location IDs are not allowed.'
            })

        # Fetch locations
        locations = LocationRecommendation.objects.filter(
            id__in=ids
        )

        # Check whether all IDs exist
        if locations.count() != len(ids):

            raise ValidationError({
                'location_ids': 'One or more location IDs are invalid.'
            })

        # Preserve requested order
        location_map = {
            location.id: location
            for location in locations
        }

        ordered_locations = [
            location_map[location_id]
            for location_id in ids
        ]

        # Serialize locations
        serializer = self.get_serializer(
            ordered_locations,
            many=True
        )

        # Find best location
        best_location = max(
            ordered_locations,
            key=lambda location: (
                location.suitability_score
                if location.suitability_score is not None
                else -1
            )
        )

        best_location_data = LocationRecommendationSerializer(
            best_location
        ).data

        return Response(
            {
                'message': 'Locations compared successfully.',
                'total_compared': len(ordered_locations),
                'locations': serializer.data,
                'best_location': best_location_data
            },
            status=status.HTTP_200_OK
        )


# =====================================================
# 2. NEARBY FACILITY API
# =====================================================

class NearbyFacilityViewSet(viewsets.ModelViewSet):

    queryset = NearbyFacility.objects.all()

    serializer_class = NearbyFacilitySerializer

    permission_classes = [IsAuthenticatedOrReadOnly]

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter
    ]

    search_fields = [
        'name',
        'city',
        'category',
        'facility_type'
    ]

    ordering_fields = [
        'name',
        'category'
    ]

    def get_queryset(self):

        queryset = super().get_queryset()

        city = self.request.query_params.get('city')
        category = self.request.query_params.get('category')

        # City filter
        if city:
            queryset = queryset.filter(
                city__icontains=city.strip()
            )

        # Category filter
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

    1. Receive city and radius.
    2. Find city coordinates using Nominatim.
    3. Fetch nearby facilities using Overpass API.
    4. Save or update facilities in MySQL.
    """

    city = request.data.get('city', '')
    country = request.data.get('country', 'India')
    radius = request.data.get('radius', 3000)

    # Validate city
    if not isinstance(city, str) or not city.strip():

        return Response(
            {'error': 'City name is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Validate country
    if not isinstance(country, str) or not country.strip():

        return Response(
            {'error': 'Country name is required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    city = city.strip()
    country = country.strip()

    # Validate radius
    try:
        radius = int(radius)

    except (ValueError, TypeError):

        return Response(
            {'error': 'Radius must be a valid integer.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if radius < 250 or radius > 10000:

        return Response(
            {
                'error': 'Radius must be between 250 and 10000 metres.'
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    try:

        # STEP 1: Geocode city
        city_data = geocode_city(
            city,
            country
        )

        # STEP 2: Fetch nearby facilities
        facilities = fetch_nearby_facilities(
            city_data['latitude'],
            city_data['longitude'],
            radius
        )

        if not isinstance(facilities, list):
            raise ValueError(
                'Invalid facility data received from OpenStreetMap.'
            )

        saved_count = 0

        # STEP 3: Save facilities
        with transaction.atomic():

            for facility in facilities:

                osm_id = facility.get('osm_id')

                if not osm_id:
                    continue

                defaults = {
                    'name': facility.get(
                        'name',
                        'Unnamed Facility'
                    ),
                    'category': facility.get(
                        'category',
                        'Other'
                    ),
                    'facility_type': facility.get(
                        'facility_type',
                        ''
                    ),
                    'city': city,
                    'address': facility.get(
                        'address',
                        ''
                    ),
                    'latitude': facility['latitude'],
                    'longitude': facility['longitude'],
                    'source': 'OpenStreetMap'
                }

                NearbyFacility.objects.update_or_create(
                    osm_id=str(osm_id),
                    defaults=defaults
                )

                saved_count += 1

        # STEP 4: Return response
        return Response(
            {
                'message': 'Nearby facilities fetched successfully.',
                'city': city,
                'country': country,
                'latitude': city_data['latitude'],
                'longitude': city_data['longitude'],
                'total_facilities': len(facilities),
                'saved_facilities': saved_count,
                'facilities': facilities
            },
            status=status.HTTP_200_OK
        )

    except ValueError as error:

        return Response(
            {'error': str(error)},
            status=status.HTTP_400_BAD_REQUEST
        )

    except Exception as error:

        return Response(
            {
                'error': 'Unable to fetch OpenStreetMap data.',
                'details': str(error)
            },
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )
# =====================================================
# 4. USER SAVED LOCATION API
# GET    /api/locations/saved/
# POST   /api/locations/saved/
# DELETE /api/locations/saved/<id>/
# =====================================================

class SavedLocationViewSet(viewsets.ModelViewSet):

    serializer_class = SavedLocationSerializer
    permission_classes = [IsAuthenticated]

    http_method_names = ['get', 'post', 'delete', 'head', 'options']

    def get_queryset(self):
        return SavedLocation.objects.filter(
            user=self.request.user
        )

    def perform_create(self, serializer):

        location_id = serializer.validated_data.get('location')

        if location_id:
            serializer.save(user=self.request.user)
        else:
            serializer.save(user=self.request.user)