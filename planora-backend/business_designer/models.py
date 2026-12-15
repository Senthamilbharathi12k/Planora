
from django.conf import settings
from django.db import models


class BusinessDesign(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="business_designs"
    )

    design_name = models.CharField(
        max_length=255,
        default="My Business Design"
    )

    business_name = models.CharField(
        max_length=255,
        blank=True,
        default=""
    )

    # Selected facilities from Business Profile
    selected_facilities = models.JSONField(
        default=list,
        blank=True
    )

    # Floor, walls, doors, windows and ceiling configurations
    room_structure = models.JSONField(
        default=dict,
        blank=True
    )

    # Furniture and equipment catalog objects
    furniture_items = models.JSONField(
        default=list,
        blank=True
    )

    # Complete 2D layout information
    design_2d = models.JSONField(
        default=dict,
        blank=True
    )

    # Complete 3D scene information
    design_3d = models.JSONField(
        default=dict,
        blank=True
    )

    # Information required for design reports
    report_data = models.JSONField(
        default=dict,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        db_table = "business_designer_designs"
        ordering = ["-updated_at"]

    def __str__(self):
        return f"{self.design_name} - {self.user}"
