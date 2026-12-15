from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.authentication import TokenAuthentication

from financial_calculator.models import FinancialPlan
from locations.models import LocationRecommendation
from business_profile.models import BusinessProfile
from business_designer.models import BusinessDesign

from .serializers import (
    FinancialPlanSerializer,
    LocationRecommendationSerializer,
    BusinessProfileSerializer,
    BusinessDesignSerializer,
)


class BusinessReportView(APIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        business_profile = BusinessProfile.objects.filter(
            user=user
        ).first()

        financial_plan = FinancialPlan.objects.filter(
            user=user
        ).order_by("-id").first()

        business_design = BusinessDesign.objects.filter(
            user=user
        ).order_by("-updated_at", "-id").first()

        location_id = request.query_params.get("location_id")
        selected_location = None

        if location_id:
            selected_location = LocationRecommendation.objects.filter(
                id=location_id
            ).first()

        return Response({
            "business_summary": (
                BusinessProfileSerializer(business_profile).data
                if business_profile else None
            ),
            "location_report": (
                LocationRecommendationSerializer(selected_location).data
                if selected_location else None
            ),
            "financial_report": (
                FinancialPlanSerializer(financial_plan).data
                if financial_plan else None
            ),
            "business_design_report": (
                BusinessDesignSerializer(business_design).data
                if business_design else None
            ),
        })