
from rest_framework import generics, permissions
from .models import FinancialPlan
from .serializers import FinancialPlanSerializer


class FinancialPlanListCreateView(generics.ListCreateAPIView):
    serializer_class = FinancialPlanSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return FinancialPlan.objects.filter(
            user=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class FinancialPlanDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = FinancialPlanSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return FinancialPlan.objects.filter(
            user=self.request.user
        )
