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
      response: 'I am here to assist you with banana crop care, watering schedules, and disease management. Please check your internet connection for full live AI responses.',
      language
    };
  }
}
