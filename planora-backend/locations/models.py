
from django.db import models


BUSINESS_TYPES = [
    'Cafe',
    'Retail',
    'Food & Beverage',
    'Healthcare',
    'Education',
    'Technology',
    'Manufacturing',
    'Professional Services',
    'Hospitality',
    'Beauty & Wellness',
    'Other',
]


def get_all_business_types():
    return BUSINESS_TYPES.copy()


class LocationRecommendation(models.Model):

    BUSINESS_TYPES = [
        (item, item) for item in BUSINESS_TYPES
    ]

    name = models.CharField(max_length=150)
    area = models.CharField(max_length=150)
    city = models.CharField(max_length=100)

    state = models.CharField(
        max_length=100,
        blank=True,
        default='Tamil Nadu'
    )

    business_type = models.CharField(
        max_length=50,
        choices=BUSINESS_TYPES,
        default='Other'
    )

    monthly_rent = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True
    )

    footfall = models.CharField(max_length=30, blank=True)
    competition = models.CharField(max_length=30, blank=True)

    suitability_score = models.PositiveSmallIntegerField(
        null=True,
        blank=True
    )

    latitude = models.DecimalField(
        max_digits=10,
        decimal_places=7
    )

    longitude = models.DecimalField(
        max_digits=10,
        decimal_places=7
    )

    description = models.TextField(blank=True)

    connectivity = models.CharField(
        max_length=255,
        blank=True,
        default=''
    )

    features = models.JSONField(
        default=list,
        blank=True
    )

    reasons = models.JSONField(
        default=list,
        blank=True
    )

    advantages = models.JSONField(
        default=list,
        blank=True
    )

    disadvantages = models.JSONField(
        default=list,
        blank=True
    )

    nearby_facilities = models.JSONField(
        default=list,
        blank=True
    )

    suitable_business_types = models.JSONField(
        default=get_all_business_types,
        blank=True
    )

    source = models.CharField(
        max_length=50,
        default='OpenStreetMap'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-suitability_score', 'name']
        verbose_name = 'Location Recommendation'
        verbose_name_plural = 'Location Recommendations'

    def save(self, *args, **kwargs):
        self.suitable_business_types = get_all_business_types()
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.name} - {self.area}, {self.city}'


class NearbyFacility(models.Model):

    FACILITY_CATEGORIES = [
        ('Transport', 'Transport'),
        ('Education', 'Education'),
        ('Healthcare', 'Healthcare'),
        ('Shopping', 'Shopping'),
        ('Food', 'Food & Restaurants'),
        ('Finance', 'Banks & ATMs'),
        ('Accommodation', 'Hotels & Accommodation'),
        ('Recreation', 'Parks & Recreation'),
        ('Other', 'Other'),
    ]

    name = models.CharField(max_length=200)

    # Tamil name
    name_ta = models.CharField(
        max_length=200,
        blank=True,
        default=''
    )

    category = models.CharField(
        max_length=50,
        choices=FACILITY_CATEGORIES,
        default='Other'
    )

    facility_type = models.CharField(
        max_length=100,
        blank=True
    )

    city = models.CharField(max_length=100)
    address = models.TextField(blank=True)

    # Tamil address
    address_ta = models.TextField(
        blank=True,
        default=''
    )

    latitude = models.DecimalField(
        max_digits=10,
        decimal_places=7
    )

    longitude = models.DecimalField(
        max_digits=10,
        decimal_places=7
    )

    osm_id = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        unique=True
    )

    source = models.CharField(
        max_length=50,
        default='OpenStreetMap'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['category', 'name']
        verbose_name = 'Nearby Facility'
        verbose_name_plural = 'Nearby Facilities'

    def __str__(self):
        return f'{self.name} - {self.category}'


class SavedLocation(models.Model):

    user = models.ForeignKey(
        'auth.User',
        on_delete=models.CASCADE,
        related_name='saved_locations'
    )

    location = models.ForeignKey(
        LocationRecommendation,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='user_saved_locations'
    )

    name = models.CharField(max_length=150)
    area = models.CharField(max_length=150, blank=True)
    city = models.CharField(max_length=100)
    business_type = models.CharField(max_length=50, blank=True)

    latitude = models.DecimalField(
        max_digits=10,
        decimal_places=7,
        null=True,
        blank=True
    )

    longitude = models.DecimalField(
        max_digits=10,
        decimal_places=7,
        null=True,
        blank=True
    )

    location_data = models.JSONField(
        default=dict,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return f'{self.name} - {self.user}'
