import os
import requests
from config import settings
from services.rag_service import search_knowledge_base

LANGUAGE_NAMES = {
    "en": "English",
    "hi": "Hindi (हिंदी)",
    "ta": "Tamil (தமிழ்)",
    "te": "Telugu (తెలుగు)",
    "ml": "Malayalam (മലയാളം)",
    "kn": "Kannada (ಕನ್ನಡ)",
    "mr": "Marathi (मराठी)"
}

FALLBACK_RESPONSES = {
    "hi": "नमस्ते किसान भाई! मैं एग्रीमित्र एआई कृषि सहायक हूँ। केले की फसल, सिंचाई, उर्वरक और बीमारियों से बचाव के लिए आप मुझसे प्रश्न पूछ सकते हैं।",
    "ta": "வணக்கம் விவசாயி நண்பரே! நான் அக்ரிமித்ரா AI விவசாய உதவியாளர். வாழைப் பயிர் பராமரிப்பு, நீர்ப்பாசனம், உரம் மற்றும் நோய்கள் குறித்து என்னிடம் கேட்கலாம்.",
    "te": "నమస్కారం రైతు సోదరా! నేను అగ్రిమిత్ర AI వ్యవసాయ సహాయకుడిని. అరటి సాగు, నీటిపారుదల, ఎరువులు మరియు తెగుళ్ల నివారణ గురించి నన్ను అడగవచ్చు.",
    "ml": "നമസ്കാരം കർഷക സുഹൃത്തേ! ഞാൻ അഗ്രിമിത്ര AI കാർഷിക സഹായിയാണ്. വാഴക്കൃഷി, നനയ്ക്കൽ, വളപ്രയോഗം, രോഗനിയന്ത്രണം എന്നിവയെക്കുറിച്ച് ചോദിക്കാം.",
    "kn": "ನಮಸ್ಕಾರ ರೈತ ಬಂಧುವೇ! ನಾನು ಅಗ್ರಿಮಿತ್ರ AI ಕೃಷಿ ಸಹಾಯಕ. ಬಾಳೆ ಬೆಳೆ, ನೀರಾವರಿ, ಗೊಬ್ಬರ ಮತ್ತು ರೋಗ ನಿಯಂತ್ರಣದ ಬಗ್ಗೆ ನನ್ನನ್ನು ಕೇಳಬಹುದು.",
    "mr": "नमस्कार शेतकरी मित्रा! मी ॲग्रीमित्र AI कृषी सहाय्यक आहे. केळी पीक, पाणी व्यवस्थापन, खत आणि रोगांविषयी मला विचारू शकता.",
    "en": "Hello farmer! I am your AgriMitra AI Smart Farming Assistant. Ask me anything about banana crop care, watering schedules, disease prevention, or fertilizer application."
}

def generate_llm_response(
    user_message: str,
    language: str = "en",
    crop: str = "Banana",
    detected_condition: str = None,
    confidence: float = None,
    severity: str = None,
    conversation_history: list = None
) -> str:
    """Generate conversational farming assistance response via OpenRouter, Gemini, or grounded RAG."""
    lang_name = LANGUAGE_NAMES.get(language, "English")
    rag_context = search_knowledge_base(user_message, detected_condition, language=language)

    # System Prompt Construction
    system_prompt = (
        f"You are AgriMitra, an expert, friendly AI farming assistant helping Indian farmers.\n"
        f"Target Response Language: MANDATORY MUST RESPOND IN {lang_name}.\n"
        f"Current Crop: {crop}\n"
    )

    if detected_condition:
        system_prompt += (
            f"DISEASE CONTEXT FROM PREVIOUS SCAN:\n"
            f"- Condition: {detected_condition}\n"
            f"- Confidence: {confidence}%\n"
            f"- Severity: {severity}\n"
            f"If the farmer asks 'how to prevent this', 'what is the treatment', or related questions, "
            f"refer specifically to the scanned condition '{detected_condition}'.\n"
        )

    if rag_context:
        system_prompt += f"GROUNDED AGRICULTURAL KNOWLEDGE BASE:\n{rag_context}\n"

    system_prompt += (
        "\nInstruction: Provide practical, clear, farmer-friendly steps. Keep explanations concise, encouraging, and accurate. "
        f"You MUST write the ENTIRE response in {lang_name} language."
    )

    # 1. Try OpenRouter API if OPENROUTER_API_KEY is configured
    if settings.OPENROUTER_API_KEY:
        try:
            url = "https://openrouter.ai/api/v1/chat/completions"
            headers = {
                "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
                "HTTP-Referer": "https://agrimitra.ai",
                "X-Title": "AgriMitra",
                "Content-Type": "application/json"
            }
            messages = [{"role": "system", "content": system_prompt}]
            
            if conversation_history:
                for h in conversation_history[-4:]:
                    messages.append({"role": h.get("role", "user"), "content": h.get("content", "")})

            messages.append({"role": "user", "content": user_message})

            payload = {
                "model": settings.OPENROUTER_MODEL or "google/gemini-flash-1.5",
                "messages": messages,
                "temperature": 0.5
            }
            res = requests.post(url, json=payload, headers=headers, timeout=10)
            if res.status_code == 200:
                data = res.json()
                bot_text = data["choices"][0]["message"]["content"]
                return bot_text.strip()
            else:
                print(f"OpenRouter API response error ({res.status_code}): {res.text}")
        except Exception as e:
            print(f"OpenRouter API notice: {e}")

    # 2. Try Direct Google Gemini API if GEMINI_API_KEY is configured
    if settings.GEMINI_API_KEY:
        gemini_models = ["gemini-3.6-flash", "gemini-3.5-flash", "gemini-flash-latest"]
        for g_model in gemini_models:
            try:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{g_model}:generateContent?key={settings.GEMINI_API_KEY}"
                payload = {
                    "contents": [
                        {
                            "role": "user",
                            "parts": [{"text": f"{system_prompt}\n\nFarmer Question: {user_message}"}]
                        }
                    ]
                }
                res = requests.post(url, json=payload, timeout=20)
                if res.status_code == 200:
                    data = res.json()
                    bot_text = data["candidates"][0]["content"]["parts"][0]["text"]
                    return bot_text.strip()
            except Exception as e:
                print(f"Gemini API ({g_model}) notice: {e}")

    # 3. Grounded Agricultural RAG Response Fallback
    if rag_context:
        if language == "hi":
            return f"कृषि ज्ञानकोष के अनुसार:\n{rag_context}\n\nक्या आप इस फसल के बारे में कुछ और जानना चाहते हैं?"
        elif language == "ta":
            return f"விவசாய தகவல் களஞ்சியத்தின்படி:\n{rag_context}\n\nமேலும் விவரங்கள் தேவையா?"
        elif language == "te":
            return f"వ్యవసాయ సమాచారం ప్రకారం:\n{rag_context}\n\nమరేమైనా సహాయం కావాలా?"
        elif language == "ml":
            return f"കാർഷിക വിവര ശേഖരത്തിൽ നിന്നും:\n{rag_context}\n\nകൂടുതൽ കാര്യങ്ങൾ അറിയണമെന്നുണ്ടോ?"
        elif language == "kn":
            return f"ಕೃಷಿ ಮಾಹಿತಿ ಪ್ರಕಾರ:\n{rag_context}\n\nಮತ್ತೇನಾದರೂ ಸಹಾಯ ಬೇಕೇ?"
        elif language == "mr":
            return f"कृषी माहितीनुसार:\n{rag_context}\n\nअजून काही माहिती हवी आहे का?"
        else:
            return f"Based on verified agricultural guidelines:\n{rag_context}\n\nWould you like further guidance on fertilizer or watering schedule?"

    return FALLBACK_RESPONSES.get(language, FALLBACK_RESPONSES["en"])
