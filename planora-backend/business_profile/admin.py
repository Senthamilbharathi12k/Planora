
from django.contrib import admin
from .models import BusinessProfile


@admin.register(BusinessProfile)
class BusinessProfileAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'business_name',
        'business_type',
        'category',
        'city',
        'state',
        'user',
        'created_at',
    )

    list_filter = (
        'business_type',
        'category',
        'state',
        'created_at',
    )

    search_fields = (
        'business_name',
        'city',
        'state',
        'user__email',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
    )

    ordering = ('-created_at',)
