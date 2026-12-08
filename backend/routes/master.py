from fastapi import APIRouter
import json
import os

router = APIRouter(tags=["Master Data"])

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KNOWLEDGE_PATH = os.path.join(PROJECT_ROOT, "knowledge_base", "banana_farming.json")

SUPPORTED_LANGUAGES = [
    {"code": "en", "name": "English", "native": "English"},
    {"code": "hi", "name": "Hindi", "native": "हिंदी"},
    {"code": "ta", "name": "Tamil", "native": "தமிழ்"},
    {"code": "te", "name": "Telugu", "native": "తెలుగు"},
    {"code": "ml", "name": "Malayalam", "native": "മലയാളം"},
    {"code": "kn", "name": "Kannada", "native": "ಕನ್ನಡ"},
    {"code": "mr", "name": "Marathi", "native": "मराठी"}
]

SUPPORTED_CROPS = [
    {"id": "banana", "name": "Banana", "scientific": "Musa acuminata", "status": "active", "supported_diseases_count": 5}
]

@router.get("/languages")
async def get_languages():
    return {"languages": SUPPORTED_LANGUAGES}

@router.get("/crops")
async def get_crops():
    return {"crops": SUPPORTED_CROPS}

@router.get("/diseases")
async def get_diseases():
    if os.path.exists(KNOWLEDGE_PATH):
        with open(KNOWLEDGE_PATH, "r", encoding="utf-8") as f:
            kb = json.load(f)
            return {"diseases": kb.get("diseases", {})}
    return {"diseases": {}}

@router.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "app": "AgriMitra AI Engine",
        "version": "1.0.0",
        "features": {
            "banana_disease_ml": True,
            "multilingual_i18n": True,
            "rule_based_weather_insights": True,
            "gemini_farming_chatbot": True,
            "rag_knowledge_base": True
        }
    }
