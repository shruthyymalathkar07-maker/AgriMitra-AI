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

LOCALIZED_DISEASE_NAMES = {
    "banana_sigatoka": {
        "en": "Sigatoka Leaf Spot",
        "hi": "सिगातोका पत्ती धब्बा रोग",
        "ta": "சிகடோகா இலைப் புள்ளி நோய்",
        "te": "సిగాటోకా ఆకు మచ్చ తెగులు",
        "ml": "സിഗാടോക്ക ഇലപ്പുള്ളി രോഗം",
        "kn": "ಸಿಗಟೋಕಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
        "mr": "सिगाटोका पानावरील ठिपके रोग",
    },
    "banana_cordana": {
        "en": "Cordana Leaf Spot",
        "hi": "कोर्डाना पत्ती धब्बा रोग",
        "ta": "கோர்டானா இலைப் புள்ளி நோய்",
        "te": "కోర్డానా ఆకు మచ్చ తెగులు",
        "ml": "കോർഡാന ഇലപ്പുള്ളി രോഗം",
        "kn": "ಕಾರ್ಡಾನಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ",
        "mr": "कोर्डाना पानावरील ठिपके रोग",
    },
    "banana_pestalotiopsis": {
        "en": "Pestalotiopsis Leaf Blight",
        "hi": "पेस्टालोटियोप्सिस पत्ती झुलसा",
        "ta": "பெஸ்டலோட்டியோப்சிஸ் இலை கருகல் நோய்",
        "te": "పెస్టలోటియోప్సిస్ ఆకు ఎండు తెగులు",
        "ml": "പെസ്റ്റലോഷിയോപ്സിസ് ഇല കരിച്ചിൽ",
        "kn": "ಪೆಸ್ಟಲೋಟಿಯೋಪ್ಸಿಸ್ ಎಲೆ ಅಂಗಮಾರಿ",
        "mr": "पेस्टालोटिओप्सिस पानावरील करपा",
    },
    "banana_panama_wilt": {
        "en": "Panama Wilt Disease",
        "hi": "पनामा उकठा रोग",
        "ta": "பனாமா வாடல் நோய்",
        "te": "పనామా ఎండు తెగులు",
        "ml": "പനാമ വാട്ടരോഗം",
        "kn": "ಪನಾಮಾ ಬಾಡು ರೋಗ",
        "mr": "पनामा मर रोग",
    },
    "banana_bunchy_top": {
        "en": "Banana Bunchy Top Virus",
        "hi": "केले का गुच्छा शीर्ष रोग",
        "ta": "வாழை முடிச்சுத் தலை நோய்",
        "te": "అరటి బంచి టాప్ వైరస్",
        "ml": "വാഴയുടെ കൂമ്പടപ്പ് രോഗം",
        "kn": "ಬಾಳೆ ಬಂಚಿ ಟಾಪ್ ರೋಗ",
        "mr": "केळीचा बंची टॉप विषाणू रोग",
    },
    "banana_bacterial_soft_rot": {
        "en": "Bacterial Soft Rot",
        "hi": "जीवाणु मृदु सड़न रोग",
        "ta": "பாக்டீரியா அழுகல் நோய்",
        "te": "బాక్టీరియల్ కుళ్ళు తెగులు",
        "ml": "ബാക്ടീരിയൽ ചീയൽ രോഗം",
        "kn": "ಬ್ಯಾಕ್ಟೀರಿಯಾ ಕೊಳೆ ರೋಗ",
        "mr": "जिवाणूजन्य मऊ कूज रोग",
    },
    "banana_moko_disease": {
        "en": "Moko Bacterial Wilt",
        "hi": "मोको जीवाणु उकठा रोग",
        "ta": "மோகோ பாக்டீரியா வாடல் நோய்",
        "te": "మోకో బాక్టీరియల్ ఎండు తెగులు",
        "ml": "മോകോ ബാക്ടീരിയൽ വാട്ടരോഗം",
        "kn": "ಮೋಕೋ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಬಾಡು ರೋಗ",
        "mr": "मोको जिवाणूजन्य मर रोग",
    },
    "banana_insect_pest": {
        "en": "Insect Pest Damage",
        "hi": "कीट प्रकोप क्षति",
        "ta": "பூச்சித் தாக்குதல் சேதம்",
        "te": "పురుగుల నష్టం",
        "ml": "കീടബാധ മൂലമുള്ള നാശം",
        "kn": "ಕೀಟ ಬಾಧೆ ಹಾನಿ",
        "mr": "कीटकांचा प्रादुर्भाव",
    },
    "banana_mosaic_virus": {
        "en": "Banana Bract Mosaic Virus",
        "hi": "केला मोज़ेक वायरस",
        "ta": "வாழை தேமல் வைரஸ் நோய்",
        "te": "అరటి మొజాయిక్ వైరస్",
        "ml": "വാഴ മൊസൈക്ക് വൈറസ്",
        "kn": "ಬಾಳೆ ಮೊಸಾಯಿಕ್ ವೈರಸ್",
        "mr": "केळी मोझॅक विषाणू रोग",
    },
    "banana_anthracnose": {
        "en": "Anthracnose Disease",
        "hi": "एन्थ्रेक्नोज़ रोग",
        "ta": "ஆந்த்ராக்னோஸ் நோய்",
        "te": "ఆంత్రాక్నోస్ తెగులు",
        "ml": "ആന്ത്രാക്നോസ് രോഗം",
        "kn": "ಆಂಥ್ರಾಕ್ನೋಸ್ ರೋಗ",
        "mr": "अँथ्रॅकनोज रोग",
    },
    "banana_freckle": {
        "en": "Banana Freckle Disease",
        "hi": "केला फ्रेकल धब्बा रोग",
        "ta": "வாழை புள்ளி நோய்",
        "te": "అరటి ఫ్రెకిల్ తెగులు",
        "ml": "വാഴ ഫ്രെക്കിൾ രോഗം",
        "kn": "ಬಾಳೆ ಫ್ರೆಕಲ್ ರೋಗ",
        "mr": "केळी फ्रेकल रोग",
    },
    "banana_healthy": {
        "en": "Healthy Banana Leaf",
        "hi": "स्वस्थ केले का पत्ता",
        "ta": "ஆரோக்கியமான வாழை இலை",
        "te": "ఆరోగ్యకరమైన అరటి ఆకు",
        "ml": "ആരോഗ്യമുള്ള വാഴയില",
        "kn": "ಆರೋಗ್ಯಕರ ಬಾಳೆ ಎಲೆ",
        "mr": "निरोगी केळीचे पान",
    },
}

LOCALIZED_LOW_CONFIDENCE = {
    "en": ("Uncertain Detection", "We could not confidently identify this condition. Please capture a clearer photo of the leaf in good light."),
    "hi": ("अस्पष्ट पहचान", "हम इस पत्ते की स्थिति को स्पष्ट रूप से नहीं पहचान सके। कृपया अच्छी रोशनी में एक स्पष्ट फ़ोटो लें।"),
    "ta": ("தெளிவற்ற கண்டறிதல்", "இந்த இலையின் நிலையைத் தெளிவாகக் கண்டறிய முடியவில்லை. நல்ல வெளிச்சத்தில் தெளிவான புகைப்படம் எடுக்கவும்."),
    "te": ("అస్పష్టమైన గుర్తింపు", "ఈ ఆకు పరిస్థితిని స్పష్టంగా గుర్తించలేకపోయాము. దయచేసి మంచి వెలుతురులో స్పష్టమైన ఫోటో తీయండి."),
    "ml": ("വ്യക്തമല്ലാത്ത തിരിച്ചറിയൽ", "ഈ ഇലയുടെ അവസ്ഥ കൃത്യമായി തിരിച്ചറിയാൻ കഴിഞ്ഞില്ല. നല്ല വെളിച്ചത്തിൽ വ്യക്തമായ ഫോട്ടോ എടുക്കുക."),
    "kn": ("ಅಸ್ಪಷ್ಟ ಗುರುತಿಸುವಿಕೆ", "ಈ ಎಲೆಯ ಸ್ಥಿತಿಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಉತ್ತಮ ಬೆಳಕಿನಲ್ಲಿ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆಯಿರಿ."),
    "mr": ("अस्पष्ट ओळख", "या पानाची स्थिती स्पष्टपणे ओळखता आली नाही. कृपया चांगल्या प्रकाशात स्पष्ट फोटो काढा."),
}

def get_knowledge_base():
    global _KNOWLEDGE_BASE
    if _KNOWLEDGE_BASE is None:
        if os.path.exists(KNOWLEDGE_PATH):
            with open(KNOWLEDGE_PATH, "r", encoding="utf-8") as f:
                _KNOWLEDGE_BASE = json.load(f)
        else:
            _KNOWLEDGE_BASE = {"diseases": {}}
    return _KNOWLEDGE_BASE

def build_localized_prediction(cond_key: str, confidence: float, severity: str, language: str = "en") -> dict:
    """Build full localized disease response for a given condition_key."""
    lang_code = language if language in ["en", "hi", "ta", "te", "ml", "kn", "mr"] else "en"
    kb = get_knowledge_base()
    disease_info = kb.get("diseases", {}).get(cond_key, {})

    disease_name = LOCALIZED_DISEASE_NAMES.get(cond_key, {}).get(
        lang_code,
        disease_info.get("name", cond_key.replace("banana_", "").replace("_", " ").title())
    )

    def get_lang_text(field):
        field_dict = disease_info.get(field, {})
        if isinstance(field_dict, dict):
            return field_dict.get(lang_code, field_dict.get("en", ""))
        return str(field_dict)

    symptoms = get_lang_text("symptoms")
    causes = get_lang_text("causes")
    how_it_spreads = get_lang_text("how_it_spreads")
    precautions = get_lang_text("precautions")
    management = get_lang_text("management")

    scientific_name = disease_info.get("scientific_name", "") if lang_code == "en" else ""
    what_is_this = f"{disease_name} ({scientific_name}). {symptoms}" if scientific_name else f"{disease_name}. {symptoms}"

    return {
        "crop": "Banana",
        "language": lang_code,
        "condition_key": cond_key,
        "condition": disease_name,
        "scientific_name": scientific_name,
        "confidence": confidence,
        "severity": severity,
        "status": "high_confidence",
        "details": {
            "what_is_this": what_is_this,
            "how_did_it_happen": causes,
            "symptoms": symptoms,
            "how_does_it_spread": how_it_spreads,
            "precaution": precautions,
            "what_can_i_do": management
        }
    }

def process_image_prediction(image_bytes: bytes, language: str = "en") -> dict:
    """Runs ML inference and attaches localized disease advice."""
    raw_pred = ml_predict.predict_banana_disease(image_bytes)
    lang_code = language if language in ["en", "hi", "ta", "te", "ml", "kn", "mr"] else "en"

    if raw_pred.get("status") == "low_confidence":
        low_title, low_msg = LOCALIZED_LOW_CONFIDENCE[lang_code]
        return {
            "crop": raw_pred["crop"],
            "language": lang_code,
            "condition": low_title,
            "confidence": raw_pred["confidence"],
            "severity": raw_pred["severity"],
            "status": "low_confidence",
            "message": low_msg
        }

    return build_localized_prediction(
        cond_key=raw_pred["condition_key"],
        confidence=raw_pred["confidence"],
        severity=raw_pred["severity"],
        language=lang_code
    )
