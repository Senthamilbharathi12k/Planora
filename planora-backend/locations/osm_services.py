
import json
import urllib.parse
import urllib.request
import urllib.error


# ==========================================
# OPENSTREETMAP CONFIGURATION
# ==========================================

NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"

# Primary and backup Overpass servers
OVERPASS_URLS = [
    "https://ovp.dresel.systems/api-as/interpreter",
    "https://overpass-api.de/api/interpreter",
]

USER_AGENT = "PlanoraLocationApp/1.0 (Business Location Planning)"


# ==========================================
# STEP 1: CITY GEOCODING
# ==========================================

def geocode_city(city, country="India"):
    """
    Convert city name into latitude and longitude.
    Supports different cities and countries.
    """

    if not city or not city.strip():
        raise ValueError("City name is required.")

    if not country or not country.strip():
        raise ValueError("Country name is required.")

    params = urllib.parse.urlencode({
        "city": city.strip(),
        "country": country.strip(),
        "format": "jsonv2",
        "limit": 1
    })

    request = urllib.request.Request(
        f"{NOMINATIM_URL}?{params}",
        headers={
            "User-Agent": USER_AGENT
        }
    )

    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            body = response.read().decode("utf-8").strip()

        if not body:
            raise Exception("Geocoding service returned an empty response.")

        results = json.loads(body)

    except urllib.error.HTTPError as error:
        raise Exception(
            f"Geocoding service returned HTTP {error.code}."
        )

    except urllib.error.URLError as error:
        raise Exception(
            f"Unable to connect to geocoding service: {error}"
        )

    except json.JSONDecodeError:
        raise Exception("Geocoding service returned invalid JSON.")

    if not results:
        raise ValueError(
            f"No location found for {city}, {country}."
        )

    result = results[0]

    return {
        "city": city.strip(),
        "country": country.strip(),
        "latitude": float(result["lat"]),
        "longitude": float(result["lon"]),
        "display_name": result.get("display_name", "")
    }


# ==========================================
# STEP 2: FACILITY CATEGORY MAPPING
# ==========================================

def get_facility_category(tags):

    amenity = tags.get("amenity", "")
    shop = tags.get("shop", "")
    tourism = tags.get("tourism", "")
    leisure = tags.get("leisure", "")
    railway = tags.get("railway", "")
    highway = tags.get("highway", "")

    if amenity in [
        "hospital", "clinic", "doctors", "pharmacy", "dentist"
    ]:
        return "Healthcare"

    if amenity in [
        "school", "college", "university", "kindergarten"
    ]:
        return "Education"

    if amenity in ["bank", "atm"]:
        return "Finance"

    if amenity in [
        "restaurant", "cafe", "fast_food", "food_court"
    ]:
        return "Food"

    if amenity in ["bus_station", "bus_stop"]:
        return "Transport"

    if railway in ["station", "halt", "tram_stop"]:
        return "Transport"

    if highway == "bus_stop":
        return "Transport"

    if amenity == "fuel":
        return "Transport"

    if tourism in [
        "hotel", "guest_house", "hostel", "motel"
    ]:
        return "Accommodation"

    if leisure in [
        "park", "garden", "sports_centre", "fitness_centre"
    ]:
        return "Recreation"

    if shop or amenity in ["marketplace", "market"]:
        return "Shopping"

    return "Other"


# ==========================================
# STEP 3: NEARBY FACILITY SEARCH
# ==========================================

def fetch_nearby_facilities(latitude, longitude, radius=3000):
    """
    Fetch nearby facilities using OpenStreetMap Overpass API.

    latitude  : City latitude
    longitude : City longitude
    radius    : Search radius in metres
    """

    latitude = float(latitude)
    longitude = float(longitude)
    radius = int(radius)

    if not -90 <= latitude <= 90:
        raise ValueError("Invalid latitude.")

    if not -180 <= longitude <= 180:
        raise ValueError("Invalid longitude.")

    if not 250 <= radius <= 10000:
        raise ValueError(
            "Radius must be between 250 and 10000 metres."
        )

    # Overpass query
    query = f"""
    [out:json][timeout:25];
    (
      node(around:{radius},{latitude},{longitude})["amenity"];
      way(around:{radius},{latitude},{longitude})["amenity"];
      relation(around:{radius},{latitude},{longitude})["amenity"];

      node(around:{radius},{latitude},{longitude})["shop"];
      way(around:{radius},{latitude},{longitude})["shop"];

      node(around:{radius},{latitude},{longitude})["tourism"];
      way(around:{radius},{latitude},{longitude})["tourism"];

      node(around:{radius},{latitude},{longitude})["leisure"];
      way(around:{radius},{latitude},{longitude})["leisure"];

      node(around:{radius},{latitude},{longitude})["railway"="station"];
      way(around:{radius},{latitude},{longitude})["railway"="station"];

      node(around:{radius},{latitude},{longitude})["highway"="bus_stop"];
    );
    out center;
    """

    data = urllib.parse.urlencode({
        "data": query
    }).encode("utf-8")

    # ======================================
    # TRY MULTIPLE OVERPASS SERVERS
    # ======================================

    errors = []
    result = None

    for endpoint in OVERPASS_URLS:

        request = urllib.request.Request(
            endpoint,
            data=data,
            headers={
                "User-Agent": USER_AGENT,
                "Content-Type": "application/x-www-form-urlencoded"
            },
            method="POST"
        )

        try:
            with urllib.request.urlopen(
                request,
                timeout=60
            ) as response:

                response_body = (
                    response.read().decode("utf-8").strip()
                )

            if not response_body:
                errors.append(
                    f"{endpoint}: Empty response"
                )
                continue

            try:
                result = json.loads(response_body)

            except json.JSONDecodeError:
                errors.append(
                    f"{endpoint}: Invalid JSON response: "
                    f"{response_body[:200]}"
                )
                result = None
                continue

            if not isinstance(result, dict) or "elements" not in result:
                errors.append(
                    f"{endpoint}: Invalid Overpass response structure"
                )
                result = None
                continue

            # Server successfully returned valid JSON
            break

        except urllib.error.HTTPError as error:
            errors.append(
                f"{endpoint}: HTTP {error.code}"
            )
            continue

        except urllib.error.URLError as error:
            errors.append(
                f"{endpoint}: Connection error - {error}"
            )
            continue

        except TimeoutError:
            errors.append(
                f"{endpoint}: Request timed out"
            )
            continue

    if result is None:
        raise Exception(
            "All Overpass servers failed: "
            + " | ".join(errors)
        )

    # ======================================
    # PROCESS FACILITY DATA
    # ======================================

    facilities = []

    for element in result.get("elements", []):

        tags = element.get("tags", {})

        if element["type"] == "node":

            lat = element.get("lat")
            lon = element.get("lon")

        else:

            center = element.get("center", {})

            lat = center.get("lat")
            lon = center.get("lon")

        if lat is None or lon is None:
            continue

        name = tags.get("name")

        if not name:
            name = (
                tags.get("amenity")
                or tags.get("shop")
                or tags.get("tourism")
                or tags.get("leisure")
                or tags.get("railway")
                or "Unnamed place"
            )

        facilities.append({

            "osm_id": (
                f'{element["type"]}/{element["id"]}'
            ),

            "name": name,

            "category": get_facility_category(tags),

            "facility_type": (
                tags.get("amenity")
                or tags.get("shop")
                or tags.get("tourism")
                or tags.get("leisure")
                or tags.get("railway")
                or tags.get("highway")
                or "Place"
            ),

            "latitude": float(lat),

            "longitude": float(lon),

            "address": tags.get("addr:full", "")

        })

    return facilities
