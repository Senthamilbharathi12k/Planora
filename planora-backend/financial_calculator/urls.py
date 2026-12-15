
from django.urls import path
from .views import (
    FinancialPlanListCreateView,
    FinancialPlanDetailView,
)

urlpatterns = [
    path(
        "",
        FinancialPlanListCreateView.as_view(),
        name="financial-plan-list-create"
    ),
    path(
        "<int:pk>/",
        FinancialPlanDetailView.as_view(),
        name="financial-plan-detail"
    ),
]
