import os
import json

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KNOWLEDGE_PATH = os.path.join(PROJECT_ROOT, "knowledge_base", "banana_farming.json")

RAG_LABELS = {
    "en": {"disease": "Condition", "symptoms": "Symptoms", "causes": "Causes", "precautions": "Precautions", "management": "Management"},
    "hi": {"disease": "स्थिति", "symptoms": "लक्षण", "causes": "कारण", "precautions": "सावधानियाँ", "management": "उपचार"},
    "ta": {"disease": "நிலை", "symptoms": "அறிகுறிகள்", "causes": "காரணங்கள்", "precautions": "முன்னெச்சரிக்கை", "management": "மேலாண்மை"},
    "te": {"disease": "పరిస్థితి", "symptoms": "లక్షణాలు", "causes": "కారణాలు", "precautions": "జాగ్రత్తలు", "management": "నిర్వహణ"},
    "ml": {"disease": "അവസ്ഥ", "symptoms": "ലക്ഷണങ്ങൾ", "causes": "കാരണങ്ങൾ", "precautions": "മുൻകരുതലുകൾ", "management": "പരിഹാരം"},
    "kn": {"disease": "ಸ್ಥಿತಿ", "symptoms": "ಲಕ್ಷಣಗಳು", "causes": "ಕಾರಣಗಳು", "precautions": "ಮುನ್ನೆಚ್ಚರಿಕೆ", "management": "ನಿರ್ವಹಣೆ"},
    "mr": {"disease": "स्थिती", "symptoms": "लक्षणे", "causes": "कारणे", "precautions": "खबरदारी", "management": "उपाय"},
}

def search_knowledge_base(query: str, detected_condition: str = None, language: str = "en") -> str:
    """Searches agricultural RAG knowledge base for grounding context in the target language."""
    if not os.path.exists(KNOWLEDGE_PATH):
        return ""

    lang_code = language if language in RAG_LABELS else "en"
    lbl = RAG_LABELS[lang_code]

    try:
        with open(KNOWLEDGE_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)

        diseases = data.get("diseases", {})
        query_lower = query.lower()

        matched_context = []

        # If a disease condition was scanned, add that disease info first
        if detected_condition and detected_condition in diseases:
            d_info = diseases[detected_condition]
            matched_context.append(
                f"{lbl['symptoms']}: {d_info.get('symptoms', {}).get(lang_code, d_info.get('symptoms', {}).get('en', ''))}\n"
                f"{lbl['causes']}: {d_info.get('causes', {}).get(lang_code, d_info.get('causes', {}).get('en', ''))}\n"
                f"{lbl['precautions']}: {d_info.get('precautions', {}).get(lang_code, d_info.get('precautions', {}).get('en', ''))}\n"
                f"{lbl['management']}: {d_info.get('management', {}).get(lang_code, d_info.get('management', {}).get('en', ''))}"
            )

        # Keyword matching across all disease knowledge
        for key, d_info in diseases.items():
            if key != detected_condition:
                name = d_info.get("name", "").lower()
                if any(w in query_lower for w in [key, name, "water", "irrigation", "yellow", "black", "spot", "wilt", "leaf", "fertilizer", "rain", "மழை", "தண்ணீர்", "உரம்", "मदद", "पानी", "खाद", "बारिश"]):
                    matched_context.append(
                        f"{lbl['management']}: {d_info.get('management', {}).get(lang_code, d_info.get('management', {}).get('en', ''))}"
                    )

        return "\n".join(matched_context[:2])
    except Exception as e:
        print(f"RAG Knowledge retrieval notice: {e}")
        return ""
