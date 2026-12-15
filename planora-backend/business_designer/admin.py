
from django.contrib import admin
from .models import BusinessDesign


@admin.register(BusinessDesign)
class BusinessDesignAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "design_name",
        "business_name",
        "user",
        "created_at",
        "updated_at",
    )

    list_filter = (
        "created_at",
        "updated_at",
    )

    search_fields = (
        "design_name",
        "business_name",
        "user__email",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    ordering = ("-updated_at",)
