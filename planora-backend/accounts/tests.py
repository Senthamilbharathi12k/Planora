
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password
from django.test import override_settings
from django.utils import timezone

from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from accounts.models import PasswordResetOTP


User = get_user_model()


@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend"
)
class AuthenticationAPITests(APITestCase):

    def setUp(self):
        self.email = "test@planora.com"
        self.password = "PlanoraTest@12345"

        self.user = User.objects.create_user(
            username=self.email,
            email=self.email,
            password=self.password,
            first_name="Planora",
            last_name="Student",
        )

    def test_user_registration(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "full_name": "New Planora User",
                "email": "newuser@planora.com",
                "password": self.password,
                "confirm_password": self.password,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            response.data,
        )

        self.assertTrue(
            User.objects.filter(
                email="newuser@planora.com"
            ).exists()
        )

    def test_user_login(self):
        response = self.client.post(
            "/api/auth/login/",
            {
                "email": self.email,
                "password": self.password,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data,
        )

        self.assertIn("token", response.data)

        self.assertTrue(
            Token.objects.filter(user=self.user).exists()
        )

    def test_invalid_login(self):
        response = self.client.post(
            "/api/auth/login/",
            {
                "email": self.email,
                "password": "WrongPassword123",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_user_logout(self):
        token = Token.objects.create(user=self.user)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Token {token.key}"
        )

        response = self.client.post(
            "/api/auth/logout/",
            {},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data,
        )

        self.assertFalse(
            Token.objects.filter(user=self.user).exists()
        )

    def test_forgot_password(self):
        response = self.client.post(
            "/api/auth/forgot-password/",
            {"email": self.email},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data,
        )

    def test_reset_password(self):
        new_password = "NewPlanoraPassword@12345"
        otp = "123456"

        PasswordResetOTP.objects.create(
            user=self.user,
            otp_hash=make_password(otp),
            expires_at=timezone.now() + timedelta(minutes=5),
            is_verified=True,
        )

        response = self.client.post(
            "/api/auth/reset-password/",
            {
                "email": self.email,
                "otp": otp,
                "password": new_password,
                "confirm_password": new_password,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data,
        )

        self.user.refresh_from_db()

        self.assertTrue(
            self.user.check_password(new_password)
        )
