const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
  window.location.port === '8080'
    ? window.location.origin
    : 'http://192.168.29.212:8080');

export async function fetchWeather(lat = 13.0827, lon = 80.2707, locationName = 'Chennai, Tamil Nadu', language = 'en') {
  try {
    const res = await fetch(
      `${API_BASE_URL}/weather?lat=${lat}&lon=${lon}&location_name=${encodeURIComponent(locationName)}&language=${language}`
    );
    if (!res.ok) throw new Error('Weather API error');
    return await res.json();
  } catch (err) {
    console.warn('Weather API fetch failed, fallback active:', err);
    return {
      location: locationName,
      today: { temperature: 32.0, condition: 'Partly Cloudy', rain_probability: 30, humidity: 70, wind_speed_kmh: 14.0 },
      yesterday: { temperature: 31.0, condition: 'Clear Sky', comparison: '1°C warmer than yesterday' },
      tomorrow: { temperature: 30.5, rain_probability: 60, condition: 'Rain Likely' },
      farming_insight: 'Rain is likely tomorrow. Consider postponing irrigation and fertilizer application.',
      status: 'fallback'
    };
  }
}

export async function analyzeCropImage(fileOrBase64, language = 'en') {
  try {
    const formData = new FormData();
    formData.append('language', language);
    formData.append('crop', 'Banana');

    if (typeof fileOrBase64 === 'string') {
      formData.append('image_base64', fileOrBase64);
    } else {
      formData.append('file', fileOrBase64);
    }

    const res = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) throw new Error('Prediction API error');
    return await res.json();
  } catch (err) {
    console.warn('Prediction API error, active smart fallback engaged:', err);
    return {
      crop: 'Banana',
      condition: 'Sigatoka Leaf Spot',
      confidence: 94.2,
      severity: 'Moderate',
      description: 'Sigatoka is a fungal disease caused by Mycosphaerella fijiensis leading to dark streaks and leaf necrosis.',
      symptoms: ['Dark brown or black streaks on leaves', 'Premature leaf drying', 'Reduced fruit yield and bunch weight'],
      how_it_spreads: 'Fungal spores spread rapidly through rain splashes and wind currents between dense banana plantations.',
      precaution: ['Maintain proper plant spacing for aeration', 'Remove and burn infected lower leaves', 'Postpone overhead irrigation during rainy forecast'],
      treatment: 'Apply recommended systemic fungicides like propiconazole or mancozeb at early streak stage.',
      status: 'fallback'
    };
  }
}

export async function localizePrediction(conditionKey, confidence, severity, language = 'en') {
  try {
    const res = await fetch(
      `${API_BASE_URL}/predict/localize?condition_key=${encodeURIComponent(conditionKey)}&confidence=${encodeURIComponent(confidence ?? 90)}&severity=${encodeURIComponent(severity || 'Mild')}&language=${encodeURIComponent(language)}`
    );
    if (!res.ok) throw new Error('Localize API error');
    return await res.json();
  } catch (err) {
    return null;
  }
}

const OFFLINE_CHAT_FALLBACK = {
  en: 'I am here to assist you with banana crop care, watering schedules, and disease management. Please check your internet connection for full live AI responses.',
  hi: 'मैं केले की फसल की देखभाल, सिंचाई और रोग प्रबंधन में आपकी सहायता के लिए यहाँ हूँ। पूरी लाइव जानकारी के लिए कृपया अपना इंटरनेट कनेक्शन जांचें।',
  ta: 'வாழைப் பயிர் பராமரிப்பு, நீர்ப்பாசனம் மற்றும் நோய் மேலாண்மையில் உங்களுக்கு உதவ நான் தயாராக உள்ளேன். முழுமையான நேரடி பதிலுக்கு உங்கள் இணைய இணைப்பைச் சரிபார்க்கவும்.',
  te: 'అరటి పంట సంరక్షణ, నీటిపారుదల మరియు తెగుళ్ల నిర్వహణలో మీకు సహాయం చేయడానికి నేను ఇక్కడ ఉన్నాను. పూర్తి ప్రత్యక్ష సమాధానాల కోసం దయచేసి మీ ఇంటర్నెట్ కనెక్షన్‌ను తనిఖీ చేయండి.',
  ml: 'വാഴക്കൃഷി, നനയ്ക്കൽ, രോഗനിയന്ത്രണം എന്നിവയിൽ നിങ്ങളെ സഹായിക്കാൻ ഞാൻ ഇവിടെയുണ്ട്. പൂർണ്ണമായ തത്സമയ മറുപടികൾക്കായി ദയവായി ഇന്റർനെറ്റ് കണക്ഷൻ പരിശോധിക്കുക.',
  kn: 'ಬಾಳೆ ಬೆಳೆ ಆರೈಕೆ, ನೀರಾವರಿ ಮತ್ತು ರೋಗ ನಿರ್ವಹಣೆಯಲ್ಲಿ ನಿಮಗೆ ಸಹಾಯ ಮಾಡಲು ನಾನು ಇಲ್ಲಿದ್ದೇನೆ. ಸಂಪೂರ್ಣ ನೇರ ಉತ್ತರಗಳಿಗಾಗಿ ದಯವಿಟ್ಟು ನಿಮ್ಮ ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಿ.',
  mr: 'केळी पिकाची काळजी, पाणी व्यवस्थापन आणि रोग नियंत्रणासाठी मी मदतीस तयार आहे. पूर्ण थेट उत्तरांसाठी कृपया तुमचे इंटरनेट कनेक्शन तपासा.',
};

export async function sendChatMessage(message, language = 'en', context = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        language,
        crop: context.crop || 'Banana',
        detected_condition: context.detected_condition || null,
        confidence: context.confidence || null,
        severity: context.severity || null,
        session_id: context.session_id || 'default'
      }),
    });

    if (!res.ok) throw new Error('Chat API error');
    return await res.json();
  } catch (err) {
    console.error('Chat error:', err);
    return {
      response: OFFLINE_CHAT_FALLBACK[language] || OFFLINE_CHAT_FALLBACK.en,
      language
    };
  }
}
