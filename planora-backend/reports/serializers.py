from rest_framework import serializers

from financial_calculator.models import FinancialPlan
from locations.models import LocationRecommendation
from business_profile.models import BusinessProfile
from business_designer.models import BusinessDesign


class FinancialPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = FinancialPlan
        fields = "__all__"


class LocationRecommendationSerializer(serializers.ModelSerializer):
    class Meta:
        model = LocationRecommendation
        fields = "__all__"


class BusinessProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = BusinessProfile
        fields = "__all__"

class BusinessDesignSerializer(serializers.ModelSerializer):
    updatedAt = serializers.DateTimeField(
        source="updated_at",
        read_only=True
    )

    class Meta:
        model = BusinessDesign
        fields = "__all__"