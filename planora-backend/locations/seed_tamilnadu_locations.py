import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from locations.models import LocationRecommendation

# All coordinates and rental values below are approximate demo data.
# Existing Coimbatore and Salem records are not modified.

cities = {
    "Chennai": [
        ("T. Nagar", 13.0418, 80.2341, 35000, "High", "High", 94),
        ("Anna Nagar", 13.0850, 80.2101, 30000, "High", "Medium", 92),
        ("Velachery", 12.9750, 80.2210, 26000, "High", "High", 89),
        ("Tambaram", 12.9249, 80.1000, 18000, "Medium", "Medium", 85),
    ],
    "Madurai": [
        ("Anna Nagar", 9.9252, 78.1350, 20000, "High", "Medium", 93),
        ("KK Nagar", 9.9300, 78.1355, 18000, "Medium", "Medium", 90),
        ("Tallakulam", 9.9360, 78.1320, 22000, "High", "High", 88),
        ("Thirunagar", 9.8750, 78.0800, 14000, "Medium", "Low", 85),
    ],
    "Trichy": [
        ("Thillai Nagar", 10.8150, 78.6850, 22000, "High", "High", 94),
        ("Cantonment", 10.8050, 78.6900, 18000, "High", "Medium", 91),
        ("Srirangam", 10.8620, 78.6900, 16000, "Medium", "Medium", 88),
        ("Woraiyur", 10.8300, 78.6750, 15000, "Medium", "Low", 85),
    ],
    "Tiruppur": [
        ("Avinashi Road", 11.1080, 77.3410, 20000, "High", "High", 93),
        ("Kumar Nagar", 11.1100, 77.3350, 16000, "Medium", "Medium", 90),
        ("PN Road", 11.1200, 77.3300, 18000, "High", "Medium", 88),
        ("Dharapuram Road", 11.0950, 77.3450, 13000, "Medium", "Low", 85),
    ],
    "Erode": [
        ("Brough Road", 11.3410, 77.7170, 18000, "High", "High", 93),
        ("Perundurai Road", 11.3450, 77.6900, 16000, "High", "Medium", 90),
        ("Thindal", 11.3200, 77.6750, 14000, "Medium", "Low", 88),
        ("Surampatti", 11.3300, 77.7050, 12000, "Medium", "Medium", 85),
    ],
    "Tirunelveli": [
        ("Palayamkottai", 8.7270, 77.7350, 17000, "High", "Medium", 93),
        ("Vannarpettai", 8.7300, 77.7100, 18000, "High", "High", 90),
        ("Junction", 8.7350, 77.7050, 15000, "High", "Medium", 88),
        ("Maharaja Nagar", 8.7100, 77.7300, 13000, "Medium", "Low", 85),
    ],
    "Thanjavur": [
        ("Medical College Road", 10.7750, 79.1250, 16000, "High", "Medium", 93),
        ("New Bus Stand", 10.7650, 79.1350, 15000, "High", "High", 90),
        ("South Main Street", 10.7850, 79.1350, 18000, "High", "High", 88),
        ("Mariamman Kovil", 10.7900, 79.1600, 11000, "Medium", "Low", 85),
    ],
    "Vellore": [
        ("Katpadi", 12.9700, 79.1450, 18000, "High", "Medium", 93),
        ("Gandhi Nagar", 12.9850, 79.1450, 16000, "High", "Medium", 90),
        ("Thorapadi", 12.9250, 79.1350, 13000, "Medium", "Low", 87),
        ("Sathuvachari", 12.9350, 79.1450, 14000, "Medium", "Medium", 85),
    ],
    "Hosur": [
        ("Bagalur Road", 12.7400, 77.8250, 18000, "High", "Medium", 93),
        ("Denkanikottai Road", 12.7300, 77.8200, 15000, "Medium", "Medium", 90),
        ("Old Bangalore Road", 12.7350, 77.8300, 20000, "High", "High", 88),
        ("Mookandapalli", 12.7200, 77.8100, 12000, "Medium", "Low", 85),
    ],
    "Dindigul": [
        ("Palani Road", 10.3650, 77.9750, 15000, "High", "Medium", 92),
        ("RM Colony", 10.3650, 77.9600, 13000, "Medium", "Low", 89),
        ("Main Bazaar", 10.3650, 77.9700, 17000, "High", "High", 87),
        ("Natham Road", 10.3750, 77.9850, 11000, "Medium", "Low", 85),
    ],
    "Karur": [
        ("Covai Road", 10.9600, 78.0800, 15000, "High", "Medium", 92),
        ("Jawahar Bazaar", 10.9550, 78.0750, 17000, "High", "High", 90),
        ("Gandhigramam", 10.9450, 78.0850, 12000, "Medium", "Low", 87),
        ("Thanthonimalai", 10.9300, 78.0950, 11000, "Medium", "Low", 85),
    ],
    "Kanchipuram": [
        ("Gandhi Road", 12.8350, 79.7050, 17000, "High", "High", 93),
        ("Ennaikaran", 12.8250, 79.7100, 13000, "Medium", "Medium", 90),
        ("Orikkai", 12.8000, 79.7150, 12000, "Medium", "Low", 87),
        ("Pillaiyarpalayam", 12.8300, 79.6950, 14000, "Medium", "Medium", 85),
    ],
}

created_count = 0
skipped_count = 0

for city, locations in cities.items():
    for area, latitude, longitude, rent, footfall, competition, score in locations:

        obj, created = LocationRecommendation.objects.get_or_create(
            city=city,
            area=area,
            defaults={
                "name": f"{area} Business Zone",
                "state": "Tamil Nadu",
                "business_type": "Cafe",
                "monthly_rent": rent,
                "footfall": footfall,
                "competition": competition,
                "suitability_score": score,
                "latitude": latitude,
                "longitude": longitude,
                "description": (
                    f"Sample business location in {area}, {city}. "
                    "Rental value, footfall, competition and suitability "
                    "score are illustrative demo values and must be verified."
                ),
                "connectivity": "Road connectivity - sample information",
                "features": [
                    "Commercial area",
                    "Road access",
                    "Nearby shops"
                ],
                "reasons": [
                    "Potential customer accessibility",
                    "Business visibility",
                    "Commercial activity"
                ],
                "advantages": [
                    "Accessible location",
                    "Nearby commercial activity"
                ],
                "disadvantages": [
                    "Actual rental cost needs verification",
                    "Local competition needs verification"
                ],
                "nearby_facilities": [
                    "Shops",
                    "Public transport",
                    "Restaurants"
                ],
                "suitable_business_types": [
                    "Cafe",
                    "Restaurant",
                    "Retail",
                    "Food & Beverage"
                ],
                "source": "Planora Sample Data",
            }
        )

        if created:
            created_count += 1
            print(f"ADDED: {city} - {area}")
        else:
            skipped_count += 1
            print(f"ALREADY EXISTS: {city} - {area}")

print("\n========== IMPORT SUMMARY ==========")
print("New records added:", created_count)
print("Existing records skipped:", skipped_count)
print("Total location records:", LocationRecommendation.objects.count())
print("====================================")
