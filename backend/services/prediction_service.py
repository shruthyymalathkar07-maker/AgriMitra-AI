import os
import sys
import json

# Add project root and ml directory to sys.path
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ML_DIR = os.path.join(PROJECT_ROOT, "ml")
KNOWLEDGE_PATH = os.path.join(PROJECT_ROOT, "knowledge_base", "banana_farming.json")

if ML_DIR not in sys.path:
    sys.path.insert(0, ML_DIR)

import predict as ml_predict

_KNOWLEDGE_BASE = None

def get_knowledge_base():
    global _KNOWLEDGE_BASE
    if _KNOWLEDGE_BASE is None:
        if os.path.exists(KNOWLEDGE_PATH):
            with open(KNOWLEDGE_PATH, "r", encoding="utf-8") as f:
                _KNOWLEDGE_BASE = json.load(f)
        else:
            _KNOWLEDGE_BASE = {"diseases": {}}
    return _KNOWLEDGE_BASE

def process_image_prediction(image_bytes: bytes, language: str = "en") -> dict:
    """Runs ML inference and attaches localized disease advice."""
    raw_pred = ml_predict.predict_banana_disease(image_bytes)
    
    if raw_pred.get("status") == "low_confidence":
        return {
            "crop": raw_pred["crop"],
            "condition": "Uncertain / Low Confidence",
            "confidence": raw_pred["confidence"],
            "severity": raw_pred["severity"],
            "status": "low_confidence",
            "message": raw_pred.get("message", "We could not confidently identify this condition. Please capture a clearer image of the leaf.")
        }

    cond_key = raw_pred["condition_key"]
    kb = get_knowledge_base()
    disease_info = kb.get("diseases", {}).get(cond_key, {})

    lang_code = language if language in ["en", "hi", "ta", "te", "ml", "kn", "mr"] else "en"

    disease_name = disease_info.get("name", cond_key.replace("banana_", "").replace("_", " ").title())
    
    def get_lang_text(field):
        field_dict = disease_info.get(field, {})
        if isinstance(field_dict, dict):
            return field_dict.get(lang_code, field_dict.get("en", "Information not available."))
        return str(field_dict)

    symptoms = get_lang_text("symptoms")
    causes = get_lang_text("causes")
    how_it_spreads = get_lang_text("how_it_spreads")
    precautions = get_lang_text("precautions")
    management = get_lang_text("management")

    return {
        "crop": "Banana",
        "condition_key": cond_key,
        "condition": disease_name,
        "scientific_name": disease_info.get("scientific_name", ""),
        "confidence": raw_pred["confidence"],
        "severity": raw_pred["severity"],
        "status": "high_confidence",
        "details": {
            "what_is_this": f"{disease_name} ({disease_info.get('scientific_name', '')}). {symptoms}",
            "how_did_it_happen": causes,
            "symptoms": symptoms,
            "how_does_it_spread": how_it_spreads,
            "precaution": precautions,
            "what_can_i_do": management
        }
    }
