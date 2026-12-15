
from django.contrib import admin
from .models import LocationRecommendation, NearbyFacility


@admin.register(LocationRecommendation)
class LocationRecommendationAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'area',
        'city',
        'business_type',
        'monthly_rent',
        'suitability_score',
    )
    list_filter = ('city', 'business_type')
    search_fields = ('name', 'area', 'city')


@admin.register(NearbyFacility)
class NearbyFacilityAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'category',
        'city',
        'source',
    )
    list_filter = ('city', 'category')
    search_fields = ('name', 'city', 'address')
