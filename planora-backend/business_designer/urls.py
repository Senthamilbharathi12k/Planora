
from django.urls import path

from .views import (
    BusinessDesignListCreateView,
    BusinessDesignDetailView,
)

urlpatterns = [
    path(
        "",
        BusinessDesignListCreateView.as_view(),
        name="business-design-list-create"
    ),

    path(
        "<int:pk>/",
        BusinessDesignDetailView.as_view(),
        name="business-design-detail"
    ),
]
