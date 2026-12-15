from django.urls import path
from .views import BusinessReportView

urlpatterns = [
    path('', BusinessReportView.as_view(), name='business-report'),
]