
from django.urls import path

from .views import (
    BusinessProfileCreateView,
    BusinessProfileView,
)


urlpatterns = [
    path(
        '',
        BusinessProfileCreateView.as_view(),
        name='business-profile-create'
    ),

    path(
        'me/',
        BusinessProfileView.as_view(),
        name='business-profile-detail'
    ),
]
