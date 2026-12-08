import requests
import json
from typing import Dict, Any

# Weather insights rule engine localized dictionary
INSIGHT_TRANSLATIONS = {
    "rain_likely": {
        "en": "Rain is likely tomorrow. Consider postponing irrigation and fertilizer application.",
        "hi": "कल बारिश होने की संभावना है। सिंचाई और खाद डालने का काम टालने पर विचार करें।",
        "ta": "நாளை மழை பெய்ய வாய்ப்புள்ளது. பாசனம் மற்றும் உரமிடுவதை தள்ளிப்போடுங்கள்.",
        "te": "రేపు వర్షం పడే అవకాశం ఉంది. నీటిపారుదల మరియు ఎరువులు వేయడం వాయిదా వేయండి.",
        "ml": "നാളെ മഴയ്ക്ക് സാധ്യതയുണ്ട്. നനയ്ക്കലും വളപ്രയോഗവും മാറ്റിവയ്ക്കുക.",
        "kn": "ನಾಳೆ ಮಳೆಯಾಗುವ ಸಾಧ್ಯತೆಯಿದೆ. ನೀರಾವರಿ ಮತ್ತು ಗೊಬ್ಬರ ಹಾಕುವುದನ್ನು ಮುಂದೂಡಿ.",
        "mr": "उद्या पाऊस पडण्याची शक्यता आहे. पाणी देणे आणि खत टाकणे पुढे ढकला."
    },
    "high_temp": {
        "en": "High temperature expected. Monitor crop water requirements and check drip emitters.",
        "hi": "उच्च तापमान की संभावना है। फसल के जल स्तर पर नज़र रखें और ड्रिप सिंचाई जांचें।",
        "ta": "அதிக வெப்பநிலை எதிர்பார்க்கப்படுகிறது. பயிர் நீர் தேவையை கண்காணிக்கவும்.",
        "te": "అధిక ఉష్ణోగ్రత నమోదయ్యే అవకాశం ఉంది. పంట నీటి అవసరాలను పర్యవేక్షించండి.",
        "ml": "ഉയർന്ന താപനില പ്രതീക്ഷിക്കുന്നു. വിളകൾക്ക് ആവശ്യത്തിന് വെള്ളം ഉറപ്പാക്കുക.",
        "kn": "ಹೆಚ್ಚಿನ ತಾಪಮಾನ ಕಾಯ್ದುಕೊಳ್ಳಿ. ಬೆಳೆಯ ನೀರಾವರಿ ಅಗತ್ಯಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
        "mr": "जास्त तापमान राहण्याची शक्यता आहे. पिकाला वेळेवर पाणी द्या."
    },
    "high_humidity": {
        "en": "High humidity (>80%) detected. Fungal disease risk (Sigatoka) is elevated. Inspect leaf undersides.",
        "hi": "उच्च आर्द्रता (>80%) दर्ज की गई। फंगल रोग (सिगातोका) का खतरा अधिक है। पत्तियों की निचली सतह की जांच करें।",
        "ta": "அதிக ஈரப்பதம் காணப்படுகிறது. பூஞ்சை நோய் ஆபத்து அதிகம். இலைகளின் கீழ் பகுதியை பரிசோதிக்கவும்.",
        "te": "అధిక తేమ నమోదైంది. సిగాటోకా ఫంగల్ వ్యాధి ముప్పు ఎక్కువ. ఆకుల అడుగు భాగాన్ని పరిశీలించండి.",
        "ml": "ഉയർന്ന ഈർപ്പം മൂലം ഫംഗസ് രോഗസാധ്യത (സിഗാടോക്ക) കൂടുതലാണ്. ഇലകൾ പരിശോധിക്കുക.",
        "kn": "ಹೆಚ್ಚಿನ ತೇವಾಂശದಿಂದಾಗಿ ಶಿಲೀಂಧ್ರ ರೋಗದ ಅಪಾಯ ಹೆಚ್ಚಾಗಿದೆ. ಎಲೆಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ.",
        "mr": "जास्त आर्द्रतेमुळे बुरशीजन्य रोगाचा धोका वाढला आहे. पानांची पाहणी करा."
    },
    "high_wind": {
        "en": "Strong winds expected (>25 km/h). Provide wooden propping for heavy banana fruit bunches.",
        "hi": "तेज़ हवाएँ चलने की संभावना (>25 km/h)। केले के भारी घारों को लकड़ी का सहारा दें।",
        "ta": "பலத்த காற்று வீசக்கூடும். வாழைத் தாறுகளுக்கு முட்டுக் கொடுத்து தாங்கவும்.",
        "te": "ఈదురుగాలులు వీచే అవకాశం ఉంది. అరటి గెలలకు కర్రల మద్దతు ఇవ్వండి.",
        "ml": "ശക്തമായ കാറ്റിന് സാധ്യത. വാഴക്കുലകൾക്ക് താങ്ങ് നൽകുക.",
        "kn": "ಬಲವಾದ ಗಾಳಿ ಬೀಸುವ ಸಾಧ್ಯತೆಯಿದೆ. ಬಾಳೆ ಗೊನೆಗಳಿಗೆ ಆಸರೆ ನೀಡಿ.",
        "mr": "जोरात वारा सुटण्याची शक्यता आहे. केळीच्या घडांना बांबूचा आधार द्या."
    },
    "ideal": {
        "en": "Good conditions for field work, de-suckering, and spray application today.",
        "hi": "आज खेत के काम, कटाई और छिड़काव के लिए अनुकूल मौसम है।",
        "ta": "இன்று வயல் வேலைகள் மற்றும் தெளிப்புப் பணிகளுக்கு உகந்த வானிலை.",
        "te": "ఈరోజు పొలం పనులు మరియు పిచికారీ చేయడానికి అనుకూల వాతావరణం.",
        "ml": "ഇന്ന് കൃഷിപ്പണികൾക്കും വളപ്രയോഗത്തിനും അനുകൂലമായ കാലാവസ്ഥയാണ്.",
        "kn": "ಇಂದು ಹೊಲದ ಕೆಲಸಗಳು ಮತ್ತು ಗೊಬ್ಬರ ಸಿಂಪಡಣೆಗೆ ಉತ್ತಮ ವಾತಾವರಣವಿದೆ.",
        "mr": "आज शेतातील कामे आणि फवारणीसाठी उत्तम हवामान आहे."
    }
}

def generate_agricultural_insight(today_temp: float, rain_prob: float, humidity: float, wind_speed: float, language: str) -> str:
    """Agricultural rule engine generating grounded farming guidance."""
    lang_code = language if language in INSIGHT_TRANSLATIONS["ideal"] else "en"
    
    if rain_prob > 55:
        return INSIGHT_TRANSLATIONS["rain_likely"][lang_code]
    elif humidity > 78:
        return INSIGHT_TRANSLATIONS["high_humidity"][lang_code]
    elif today_temp > 34:
        return INSIGHT_TRANSLATIONS["high_temp"][lang_code]
    elif wind_speed > 22:
        return INSIGHT_TRANSLATIONS["high_wind"][lang_code]
    else:
        return INSIGHT_TRANSLATIONS["ideal"][lang_code]

WMO_WEATHER_CODES = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Foggy",
    51: "Light Drizzle",
    53: "Drizzle",
    55: "Dense Drizzle",
    61: "Light Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    80: "Rain Showers",
    81: "Moderate Rain Showers",
    82: "Heavy Rain Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Severe Thunderstorm",
}

def decode_wmo_weather(code: Any) -> str:
    try:
        c = int(code)
    except (TypeError, ValueError):
        return "Partly Cloudy"
    if c in WMO_WEATHER_CODES:
        return WMO_WEATHER_CODES[c]
    if 51 <= c <= 67 or 80 <= c <= 82:
        return "Rain Showers"
    if 95 <= c <= 99:
        return "Thunderstorm"
    return "Partly Cloudy"

def geocode_location(location_name: str):
    """Resolve a city/district name to (lat, lon) via Open-Meteo Geocoding API."""
    if not location_name or location_name.startswith("Lat:"):
        return None
    city = location_name.split(",")[0].strip()
    if not city:
        return None
    try:
        geo_url = "https://geocoding-api.open-meteo.com/v1/search"
        resp = requests.get(
            geo_url,
            params={"name": city, "count": 1, "language": "en", "format": "json"},
            timeout=5,
        )
        if resp.status_code == 200:
            results = resp.json().get("results") or []
            if results:
                return float(results[0]["latitude"]), float(results[0]["longitude"])
    except Exception as e:
        print(f"Geocoding notice: {e}")
    return None

def fetch_weather_data(lat: float = 13.0827, lon: float = 80.2707, location_name: str = "Chennai, Tamil Nadu", language: str = "en") -> Dict[str, Any]:
    """Fetch 3-day weather forecast (Yesterday, Today, Tomorrow) via Open-Meteo API."""
    try:
        # If user selected a manual city/district while default Chennai coords were passed, geocode it
        if abs(lat - 13.0827) < 0.001 and abs(lon - 80.2707) < 0.001 and "chennai" not in location_name.lower():
            resolved = geocode_location(location_name)
            if resolved:
                lat, lon = resolved

        url = (
            f"https://api.open-meteo.com/v1/forecast?"
            f"latitude={lat}&longitude={lon}&past_days=1&forecast_days=2&"
            f"current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&"
            f"daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,uv_index_max&"
            f"timezone=auto"
        )
        resp = requests.get(url, timeout=8)
        if resp.status_code == 200:
            data = resp.json()
            daily = data.get("daily", {})
            current = data.get("current", {})

            temps_max = daily.get("temperature_2m_max", [30.0, 32.0, 31.0])
            rain_probs = daily.get("precipitation_probability_max", [0, 0, 0])
            weather_codes = daily.get("weather_code", [1, 2, 2])
            uv_indices = daily.get("uv_index_max", [6, 6, 6])

            # Yesterday: index 0, Today: index 1, Tomorrow: index 2
            yesterday_temp = float(temps_max[0]) if len(temps_max) > 0 and temps_max[0] is not None else 30.0
            today_temp = float(current.get("temperature_2m") if current.get("temperature_2m") is not None else (temps_max[1] if len(temps_max) > 1 else 32.0))
            tomorrow_temp = float(temps_max[2]) if len(temps_max) > 2 and temps_max[2] is not None else 31.0

            rain_today = int(rain_probs[1]) if len(rain_probs) > 1 and rain_probs[1] is not None else 0
            rain_tomorrow = int(rain_probs[2]) if len(rain_probs) > 2 and rain_probs[2] is not None else 0

            humidity = float(current.get("relative_humidity_2m") if current.get("relative_humidity_2m") is not None else 68.0)
            wind = float(current.get("wind_speed_10m") if current.get("wind_speed_10m") is not None else 14.0)
            uv_today = round(float(uv_indices[1]), 1) if len(uv_indices) > 1 and uv_indices[1] is not None else 6.0

            yesterday_cond = decode_wmo_weather(weather_codes[0] if len(weather_codes) > 0 else 1)
            today_cond = decode_wmo_weather(current.get("weather_code", weather_codes[1] if len(weather_codes) > 1 else 2))
            tomorrow_cond = decode_wmo_weather(weather_codes[2] if len(weather_codes) > 2 else 2)

            temp_diff = round(today_temp - yesterday_temp, 1)
            if temp_diff > 0:
                comparison = f"{temp_diff}°C warmer than yesterday"
            elif temp_diff < 0:
                comparison = f"{abs(temp_diff)}°C cooler than yesterday"
            else:
                comparison = "Same temperature as yesterday"

            insight = generate_agricultural_insight(today_temp, rain_tomorrow, humidity, wind, language)

            return {
                "location": location_name,
                "latitude": lat,
                "longitude": lon,
                "today": {
                    "temperature": round(today_temp, 1),
                    "condition": today_cond,
                    "rain_probability": rain_today,
                    "humidity": int(round(humidity)),
                    "wind_speed_kmh": round(wind, 1),
                    "uv_index": uv_today
                },
                "yesterday": {
                    "temperature": round(yesterday_temp, 1),
                    "condition": yesterday_cond,
                    "comparison": comparison
                },
                "tomorrow": {
                    "temperature": round(tomorrow_temp, 1),
                    "rain_probability": rain_tomorrow,
                    "condition": tomorrow_cond
                },
                "farming_insight": insight,
                "status": "success"
            }
    except Exception as e:
        print(f"Weather API notice: {e}. Fallback weather engine active.")
    
    # Fallback default weather response
    insight = generate_agricultural_insight(32.0, 65.0, 75.0, 14.0, language)
    return {
        "location": location_name,
        "latitude": lat,
        "longitude": lon,
        "today": {
            "temperature": 32.0,
            "condition": "Partly Cloudy",
            "rain_probability": 35,
            "humidity": 75,
            "wind_speed_kmh": 14.0,
            "uv_index": 7
        },
        "yesterday": {
            "temperature": 31.0,
            "condition": "Clear Sky",
            "comparison": "1°C warmer than yesterday"
        },
        "tomorrow": {
            "temperature": 30.5,
            "rain_probability": 65,
            "condition": "Rain Likely"
        },
        "farming_insight": insight,
        "status": "fallback"
    }
