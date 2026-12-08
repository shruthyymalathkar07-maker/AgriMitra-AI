from fastapi import APIRouter, Query
from services.weather_service import fetch_weather_data

router = APIRouter(prefix="/weather", tags=["Weather"])

@router.get("")
async def get_weather(
    lat: float = Query(13.0827, description="Latitude"),
    lon: float = Query(80.2707, description="Longitude"),
    location_name: str = Query("Chennai, Tamil Nadu", description="Display location name"),
    language: str = Query("en", description="Target response language")
):
    """
    3-Day Weather Forecast & Rule-Based Agricultural Insight Endpoint
    """
    return fetch_weather_data(lat=lat, lon=lon, location_name=location_name, language=language)
