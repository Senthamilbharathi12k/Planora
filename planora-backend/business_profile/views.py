
from rest_framework import generics
from rest_framework.exceptions import ValidationError
from rest_framework.authentication import TokenAuthentication
from rest_framework.permissions import IsAuthenticated

from .models import BusinessProfile
from .serializers import BusinessProfileSerializer


class BusinessProfileCreateView(generics.CreateAPIView):
    serializer_class = BusinessProfileSerializer
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def create(self, request, *args, **kwargs):
        if BusinessProfile.objects.filter(
            user=request.user
        ).exists():
            raise ValidationError({
                'message': (
                    'You already have a business profile. '
                    'Please update your existing profile.'
                )
            })

        return super().create(request, *args, **kwargs)


class BusinessProfileView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = BusinessProfileSerializer
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    lookup_field = 'user'
    lookup_url_kwarg = 'user'

    def get_queryset(self):
        return BusinessProfile.objects.filter(
            user=self.request.user
        )

    def get_object(self):
        return generics.get_object_or_404(
            self.get_queryset(),
            user=self.request.user
        )
