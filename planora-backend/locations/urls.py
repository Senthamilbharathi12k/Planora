
from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    LocationRecommendationViewSet,
    NearbyFacilityViewSet,
    SavedLocationViewSet,
    discover_nearby_facilities
)

router = DefaultRouter()

router.register(
    r'recommendations',
    LocationRecommendationViewSet,
    basename='location-recommendations'
)

router.register(
    r'facilities',
    NearbyFacilityViewSet,
    basename='nearby-facilities'
)
router.register(
    r'saved',
    SavedLocationViewSet,
    basename='saved-locations'
)

urlpatterns = [
    path(
        'discover/',
        discover_nearby_facilities,
        name='discover-nearby-facilities'
    ),
]

urlpatterns += router.urls
