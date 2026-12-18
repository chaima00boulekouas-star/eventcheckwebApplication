import httpx

GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"


def get_weather_forecast(location: str, event_date):

    # 1. Find the location coordinates
    geo_response = httpx.get(
        GEOCODING_URL,
        params={"name": location, "count": 1, "language": "en", "format": "json"},
        timeout=10.0,
    )

    geo_response.raise_for_status()
    geo_data = geo_response.json()

    results = geo_data.get("results", [])

    if not results:
        raise ValueError("Location not found")

    place = results[0]

    latitude = place["latitude"]
    longitude = place["longitude"]

    # 2. Request the weather forecast
    weather_response = httpx.get(
        FORECAST_URL,
        params={
            "latitude": latitude,
            "longitude": longitude,
            "daily": (
                "weather_code,"
                "temperature_2m_max,"
                "temperature_2m_min,"
                "precipitation_probability_max"
            ),
            "timezone": "auto",
            "forecast_days": 7,
        },
        timeout=10.0,
    )

    weather_response.raise_for_status()
    weather_data = weather_response.json()

    daily = weather_data.get("daily", {})
    dates = daily.get("time", [])

    # 3. Find the forecast for the event date
    target_date = event_date.isoformat()

    if target_date not in dates:
        raise ValueError("Forecast unavailable for this event date")

    index = dates.index(target_date)

    return {
        "location": place["name"],
        "country": place.get("country"),
        "event_date": target_date,
        "weather_code": daily["weather_code"][index],
        "temperature_max": daily["temperature_2m_max"][index],
        "temperature_min": daily["temperature_2m_min"][index],
        "precipitation_probability": (daily["precipitation_probability_max"][index]),
    }
