
from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from unittest.mock import patch

from .models import LocationRecommendation, NearbyFacility


class LocationRecommendationTests(APITestCase):

    def setUp(self):
        """
        Create a test user and sample location records.
        Authenticate the API client for protected POST requests.
        """

        User = get_user_model()

        self.user = User.objects.create_user(
            username="locationtester",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=self.user)

        self.location1 = LocationRecommendation.objects.create(
            name="City Centre",
            area="Gandhipuram",
            city="Coimbatore",
            state="Tamil Nadu",
            business_type="Cafe",
            monthly_rent=25000,
            footfall="High",
            competition="Medium",
            suitability_score=92,
            latitude=11.0168,
            longitude=76.9558,
            description="Good commercial location for a cafe.",
            connectivity="Excellent",
            features=["Parking", "Main Road"],
            reasons=["High footfall", "Good connectivity"],
            advantages=["Good visibility"],
            disadvantages=["High rent"],
            nearby_facilities=["Bus Stand"],
            suitable_business_types=["Cafe", "Food & Beverage"]
        )

        self.location2 = LocationRecommendation.objects.create(
            name="RS Puram",
            area="RS Puram",
            city="Coimbatore",
            state="Tamil Nadu",
            business_type="Retail",
            monthly_rent=18000,
            footfall="Medium",
            competition="Low",
            suitability_score=85,
            latitude=11.0102,
            longitude=76.9515,
            description="Suitable location for retail business.",
            connectivity="Good",
            features=["Shopping Area"],
            reasons=["Retail market"],
            advantages=["Lower rent"],
            disadvantages=["Moderate footfall"],
            nearby_facilities=["Hospital"],
            suitable_business_types=["Retail", "Beauty & Wellness"]
        )

    # --------------------------------------------------
    # LOCATION RECOMMENDATION TESTS
    # --------------------------------------------------

    def test_create_location_recommendation(self):

        self.assertEqual(
            LocationRecommendation.objects.count(),
            2
        )

    def test_location_recommendation_list(self):

        url = reverse("location-recommendations-list")

        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_location_recommendation_api_fields(self):

        url = reverse("location-recommendations-list")

        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        data = response.data

        if isinstance(data, dict) and "results" in data:
            data = data["results"]

        self.assertGreaterEqual(len(data), 1)

        location = data[0]

        expected_fields = [
            "id",
            "name",
            "area",
            "city",
            "state",
            "business_type",
            "monthly_rent",
            "footfall",
            "competition",
            "suitability_score",
            "description",
            "features",
            "reasons",
            "suitable_business_types",
            "connectivity",
            "advantages",
            "disadvantages",
            "nearby_facilities",
            "latitude",
            "longitude"
        ]

        for field in expected_fields:
            self.assertIn(field, location)

    def test_location_filter_by_city(self):

        url = reverse("location-recommendations-list")

        response = self.client.get(
            url,
            {"city": "Coimbatore"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_location_filter_by_business_type(self):

        url = reverse("location-recommendations-list")

        response = self.client.get(
            url,
            {"business_type": "Cafe"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        data = response.data

        if isinstance(data, dict) and "results" in data:
            data = data["results"]

        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]["business_type"], "Cafe")

    def test_location_filter_by_max_rent(self):

        url = reverse("location-recommendations-list")

        response = self.client.get(
            url,
            {"max_rent": 20000}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        data = response.data

        if isinstance(data, dict) and "results" in data:
            data = data["results"]

        for location in data:
            self.assertLessEqual(
                float(location["monthly_rent"]),
                20000
            )

    def test_location_filter_invalid_max_rent(self):

        url = reverse("location-recommendations-list")

        response = self.client.get(
            url,
            {"max_rent": "invalid"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    # --------------------------------------------------
    # LOCATION COMPARISON TESTS
    # --------------------------------------------------

    def test_location_comparison(self):

        url = reverse(
            "location-recommendations-compare"
        )

        response = self.client.post(
            url,
            {
                "location_ids": [
                    self.location1.id,
                    self.location2.id
                ]
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["total_compared"],
            2
        )

        self.assertIsNotNone(
            response.data["best_location"]
        )

    def test_location_comparison_with_one_id(self):

        url = reverse(
            "location-recommendations-compare"
        )

        response = self.client.post(
            url,
            {
                "location_ids": [
                    self.location1.id
                ]
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_location_comparison_with_invalid_id(self):

        url = reverse(
            "location-recommendations-compare"
        )

        response = self.client.post(
            url,
            {
                "location_ids": [
                    self.location1.id,
                    999999
                ]
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    # --------------------------------------------------
    # NEARBY FACILITY TESTS
    # --------------------------------------------------

    def test_create_nearby_facility(self):

        facility = NearbyFacility.objects.create(
            name="Gandhipuram Bus Stand",
            category="transport",
            facility_type="Bus Station",
            city="Coimbatore",
            address="Gandhipuram, Coimbatore",
            latitude=11.0168,
            longitude=76.9558,
            source="OpenStreetMap"
        )

        self.assertIsNotNone(facility.id)

    def test_nearby_facility_list(self):

        url = reverse("nearby-facilities-list")

        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_nearby_facility_filter_by_city(self):

        NearbyFacility.objects.create(
            name="Gandhipuram Bus Stand",
            category="transport",
            facility_type="Bus Station",
            city="Coimbatore",
            address="Gandhipuram, Coimbatore",
            latitude=11.0168,
            longitude=76.9558
        )

        url = reverse("nearby-facilities-list")

        response = self.client.get(
            url,
            {"city": "Coimbatore"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    # --------------------------------------------------
    # DISCOVER NEARBY FACILITIES TESTS
    # --------------------------------------------------

    def test_discover_without_city(self):

        url = reverse("discover-nearby-facilities")

        response = self.client.post(
            url,
            {
                "country": "India",
                "radius": 3000
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_discover_with_invalid_radius(self):

        url = reverse("discover-nearby-facilities")

        response = self.client.post(
            url,
            {
                "city": "Coimbatore",
                "country": "India",
                "radius": 100
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    @patch("locations.views.fetch_nearby_facilities")
    @patch("locations.views.geocode_city")
    def test_discover_nearby_facilities_success(
        self,
        mock_geocode,
        mock_fetch
    ):

        mock_geocode.return_value = {
            "latitude": 11.0168,
            "longitude": 76.9558
        }

        mock_fetch.return_value = [
            {
                "name": "Gandhipuram Bus Stand",
                "category": "transport",
                "facility_type": "Bus Station",
                "address": "Gandhipuram, Coimbatore",
                "latitude": 11.0168,
                "longitude": 76.9558,
                "osm_id": "test_osm_001"
            }
        ]

        url = reverse("discover-nearby-facilities")

        response = self.client.post(
            url,
            {
                "city": "Coimbatore",
                "country": "India",
                "radius": 3000
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["saved_facilities"],
            1
        )

        self.assertEqual(
            NearbyFacility.objects.count(),
            1
        )

        mock_geocode.assert_called_once()
        mock_fetch.assert_called_once()
