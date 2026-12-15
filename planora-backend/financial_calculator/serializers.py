
from rest_framework import serializers
from .models import FinancialPlan


class FinancialPlanSerializer(serializers.ModelSerializer):

    class Meta:
        model = FinancialPlan
        fields = "__all__"

        read_only_fields = [
            "id",
            "user",
            "created_at",
            "updated_at",
        ]
