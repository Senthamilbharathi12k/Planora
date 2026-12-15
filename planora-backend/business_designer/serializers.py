
from rest_framework import serializers
from .models import BusinessDesign


class BusinessDesignSerializer(serializers.ModelSerializer):

    class Meta:
        model = BusinessDesign
        fields = [
            "id",
            "design_name",
            "business_name",
            "selected_facilities",
            "room_structure",
            "furniture_items",
            "design_2d",
            "design_3d",
            "report_data",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_selected_facilities(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError(
                "Selected facilities must be a list."
            )
        return value

    def validate_furniture_items(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError(
                "Furniture items must be a list."
            )
        return value

    def validate_room_structure(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError(
                "Room structure must be an object."
            )
        return value

    def validate_design_2d(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError(
                "2D design data must be an object."
            )
        return value

    def validate_design_3d(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError(
                "3D design data must be an object."
            )
        return value

    def validate_report_data(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError(
                "Report data must be an object."
            )
        return value
