
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import BusinessDesign
from .serializers import BusinessDesignSerializer


class BusinessDesignListCreateView(generics.ListCreateAPIView):

    serializer_class = BusinessDesignSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return BusinessDesign.objects.filter(
            user=self.request.user
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class BusinessDesignDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = BusinessDesignSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return BusinessDesign.objects.filter(
            user=self.request.user
        )
