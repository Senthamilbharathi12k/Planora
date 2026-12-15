
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import BusinessProfile


User = get_user_model()


class BusinessProfileAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username='planora_test@example.com',
            email='planora_test@example.com',
            password='TestPassword@123'
        )

        self.other_user = User.objects.create_user(
            username='other_test@example.com',
            email='other_test@example.com',
            password='TestPassword@123'
        )

        self.token = Token.objects.create(user=self.user)

        self.client.credentials(
            HTTP_AUTHORIZATION=f'Token {self.token.key}'
        )

        self.url = '/api/business-profile/'
        self.detail_url = '/api/business-profile/me/'

        self.valid_data = {
            'business_name': 'Planora Business',
            'business_type': 'Cafe',
            'category': 'Coffee & Beverages',
            'description': 'A modern business.',
            'city': 'Coimbatore',
            'state': 'Tamil Nadu',
            'seating_capacity': 30,
            'space_size': 800,
            'facilities': [
                'Office Space',
                'Customer / Client Area',
                'Internet & Wi-Fi'
            ]
        }

        self.all_facilities = [
            'Office Space',
            'Customer / Client Area',
            'Storage / Warehouse',
            'Parking Facility',
            'Internet & Wi-Fi',
            'Security System',
            'Computer & IT Setup',
            'Inventory / Stock Area',
            'Delivery / Loading Area',
            'Restroom Facility',
            'Meeting / Conference Room',
            'Power Backup',
        ]

    def test_unauthenticated_user_cannot_create_profile(self):
        self.client.credentials()

        response = self.client.post(
            self.url,
            self.valid_data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_authenticated_user_can_create_profile(self):
        response = self.client.post(
            self.url,
            self.valid_data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            msg=f'Create failed: {response.data}'
        )

        self.assertEqual(BusinessProfile.objects.count(), 1)

        self.assertEqual(
            BusinessProfile.objects.first().user,
            self.user
        )

    def test_user_cannot_create_duplicate_profile(self):
        BusinessProfile.objects.create(
            user=self.user,
            **self.valid_data
        )

        response = self.client.post(
            self.url,
            self.valid_data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(BusinessProfile.objects.count(), 1)

    def test_user_can_retrieve_own_profile(self):
        BusinessProfile.objects.create(
            user=self.user,
            **self.valid_data
        )

        response = self.client.get(self.detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data['business_name'],
            'Planora Business'
        )

    def test_user_can_update_own_profile(self):
        BusinessProfile.objects.create(
            user=self.user,
            **self.valid_data
        )

        updated_data = self.valid_data.copy()
        updated_data['business_name'] = 'Updated Planora Business'

        response = self.client.put(
            self.detail_url,
            updated_data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            msg=f'Update failed: {response.data}'
        )

        self.assertEqual(
            response.data['business_name'],
            'Updated Planora Business'
        )

    def test_user_can_partially_update_profile(self):
        BusinessProfile.objects.create(
            user=self.user,
            **self.valid_data
        )

        response = self.client.patch(
            self.detail_url,
            {'city': 'Salem'},
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data['city'],
            'Salem'
        )

    def test_invalid_facility_is_rejected(self):
        invalid_data = self.valid_data.copy()
        invalid_data['facilities'] = ['Invalid Facility']

        response = self.client.post(
            self.url,
            invalid_data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_all_new_business_facilities_are_accepted(self):
        data = self.valid_data.copy()
        data['facilities'] = self.all_facilities

        response = self.client.post(
            self.url,
            data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
            msg=f'Facility validation failed: {response.data}'
        )

        self.assertEqual(
            response.data['facilities'],
            self.all_facilities
        )

    def test_duplicate_facilities_are_rejected(self):
        data = self.valid_data.copy()
        data['facilities'] = [
            'Office Space',
            'Office Space'
        ]

        response = self.client.post(
            self.url,
            data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_user_cannot_access_another_users_profile(self):
        BusinessProfile.objects.create(
            user=self.other_user,
            **self.valid_data
        )

        response = self.client.get(self.detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_user_can_delete_own_profile(self):
        BusinessProfile.objects.create(
            user=self.user,
            **self.valid_data
        )

        response = self.client.delete(self.detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

        self.assertFalse(
            BusinessProfile.objects.filter(
                user=self.user
            ).exists()
        )
