
import secrets
from datetime import timedelta

from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.hashers import make_password, check_password
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.utils import timezone

from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.throttling import ScopedRateThrottle

from .models import PasswordResetOTP
from .serializers import RegisterSerializer


User = get_user_model()


class RegisterView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "register"

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():
            user = serializer.save()

            return Response({
                "message": "Account created successfully. Please login.",
                "user": {
                    "id": user.id,
                    "full_name": user.get_full_name(),
                    "email": user.email,
                },
            }, status=status.HTTP_201_CREATED)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class LoginView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"

    def post(self, request):
        email = request.data.get("email", "")
        password = request.data.get("password", "")

        if not isinstance(email, str) or not isinstance(password, str):
            return Response(
                {"message": "Valid email and password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        email = email.strip().lower()

        if not email or not password:
            return Response(
                {"message": "Email and password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(
            request,
            username=email,
            password=password
        )

        if user is None:
            return Response(
                {"message": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.is_active:
            return Response(
                {"message": "This account is inactive."},
                status=status.HTTP_403_FORBIDDEN
            )

        token, _ = Token.objects.get_or_create(user=user)

        return Response({
            "message": "Login successful.",
            "user": {
                "id": user.id,
                "full_name": user.get_full_name(),
                "email": user.email,
            },
            "token": token.key,
        }, status=status.HTTP_200_OK)


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()

        return Response(
            {"message": "Logout successful."},
            status=status.HTTP_200_OK
        )


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "password_reset"

    def post(self, request):
        email = request.data.get("email", "")

        if not isinstance(email, str) or not email.strip():
            return Response(
                {"message": "Valid email is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        email = email.strip().lower()

        user = User.objects.filter(
            email__iexact=email,
            is_active=True
        ).first()

        if not user:
            return Response({
                "message": (
                    "If an account exists with this email, "
                    "an OTP has been sent."
                )
            }, status=status.HTTP_200_OK)

        PasswordResetOTP.objects.filter(
            user=user,
            is_used=False
        ).update(is_used=True)

        otp = str(secrets.randbelow(900000) + 100000)

        otp_record = PasswordResetOTP.objects.create(
            user=user,
            otp_hash=make_password(otp),
            expires_at=timezone.now() + timedelta(minutes=5)
        )

        try:
            send_mail(
                subject="Planora - Password Reset OTP",
                message=(
                    f"Your Planora password reset OTP is: {otp}\n\n"
                    "This OTP expires in 5 minutes.\n"
                    "You have a maximum of 5 attempts.\n\n"
                    "If you did not request this, please ignore this email."
                ),
                from_email=None,
                recipient_list=[user.email],
                fail_silently=False,
            )
        except Exception:
            otp_record.delete()

            return Response(
                {"message": "Unable to send OTP email. Please try again later."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        return Response({
            "message": "If an account exists with this email, an OTP has been sent."
        }, status=status.HTTP_200_OK)


class VerifyPasswordOTPView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "otp_verify"

    def post(self, request):
        email = request.data.get("email", "")
        otp = request.data.get("otp", "")

        if not isinstance(email, str) or not isinstance(otp, str):
            return Response(
                {"message": "Email and OTP are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        email = email.strip().lower()
        otp = otp.strip()

        if not email or len(otp) != 6 or not otp.isdigit():
            return Response(
                {"message": "Enter a valid email and 6-digit OTP."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.filter(
            email__iexact=email,
            is_active=True
        ).first()

        if not user:
            return Response(
                {"message": "Invalid or expired OTP."},
                status=status.HTTP_400_BAD_REQUEST
            )

        otp_record = PasswordResetOTP.objects.filter(
            user=user,
            is_used=False
        ).first()

        if not otp_record or otp_record.is_expired():
            return Response(
                {"message": "OTP is invalid or expired. Please request a new OTP."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if otp_record.attempts >= 5:
            otp_record.is_used = True
            otp_record.save(update_fields=["is_used"])

            return Response(
                {"message": "Maximum OTP attempts reached. Please request a new OTP."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not check_password(otp, otp_record.otp_hash):
            otp_record.attempts += 1

            if otp_record.attempts >= 5:
                otp_record.is_used = True

            otp_record.save(update_fields=["attempts", "is_used"])

            return Response(
                {"message": "Incorrect OTP. Please try again."},
                status=status.HTTP_400_BAD_REQUEST
            )

        otp_record.is_verified = True
        otp_record.save(update_fields=["is_verified"])

        return Response({
            "message": "OTP verified successfully. You can reset your password."
        }, status=status.HTTP_200_OK)


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "password_change"

    def post(self, request):
        email = request.data.get("email", "")
        otp = request.data.get("otp", "")
        password = request.data.get("password", "")
        confirm_password = request.data.get("confirm_password", "")

        if not all([email, otp, password, confirm_password]):
            return Response(
                {"message": "All fields are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not isinstance(email, str) or not isinstance(otp, str):
            return Response(
                {"message": "Invalid email or OTP."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if password != confirm_password:
            return Response(
                {"message": "Passwords do not match."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.filter(
            email__iexact=email.strip().lower(),
            is_active=True
        ).first()

        if not user:
            return Response(
                {"message": "Invalid or expired OTP."},
                status=status.HTTP_400_BAD_REQUEST
            )

        otp_record = PasswordResetOTP.objects.filter(
            user=user,
            is_used=False,
            is_verified=True
        ).first()

        if (
            not otp_record
            or otp_record.is_expired()
            or not check_password(otp, otp_record.otp_hash)
        ):
            return Response(
                {"message": "OTP verification is required or has expired."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            validate_password(password, user)
        except ValidationError as error:
            return Response(
                {"message": " ".join(error.messages)},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(password)
        user.save(update_fields=["password"])

        otp_record.is_used = True
        otp_record.save(update_fields=["is_used"])

        Token.objects.filter(user=user).delete()

        return Response({
            "message": "Password reset successful. Please login with your new password."
        }, status=status.HTTP_200_OK)
