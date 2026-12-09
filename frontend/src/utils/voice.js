const LANG_LOCALE = {
  en: 'en-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  kn: 'kn-IN',
  mr: 'mr-IN',
};

export function hasNativeAndroidTTS() {
  return typeof window !== 'undefined' && window.AndroidTTS && typeof window.AndroidTTS.speak === 'function';
}

export function isSpeechSupported() {
  return hasNativeAndroidTTS() || (typeof window !== 'undefined' && 'speechSynthesis' in window);
}

export function isRecognitionSupported() {
  return typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
}

export function stopSpeaking() {
  if (hasNativeAndroidTTS()) {
    try {
      window.AndroidTTS.stop();
    } catch (e) {}
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
  }
}

export function speakText(text, language = 'en', onStart = null, onEnd = null) {
  if (!text || !text.trim()) {
    if (onEnd) onEnd();
    return false;
  }

  const cleanText = text.replace(/[*#_`~]/g, ' ').replace(/\s+/g, ' ').trim();
  const targetLocale = LANG_LOCALE[language] || 'en-IN';

  // 1. Prefer Native Android TextToSpeech inside Capacitor APK
  if (hasNativeAndroidTTS()) {
    try {
      if (onStart) onStart();
      window.AndroidTTS.speak(cleanText, targetLocale);
      return true;
    } catch (e) {
      console.warn('AndroidTTS notice:', e);
    }
  }

  // 2. Browser Web Speech API fallback
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const langPrefix = targetLocale.split('-')[0];

    utterance.lang = targetLocale;
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      const exactVoice = voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase());
      const prefixVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix.toLowerCase()));
      if (exactVoice) utterance.voice = exactVoice;
      else if (prefixVoice) utterance.voice = prefixVoice;
    }

    if (onStart) utterance.onstart = onStart;
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (e) {
    console.warn('Speech synthesis notice:', e);
    if (onEnd) onEnd();
    return false;
  }
}

export function startListening(language = 'en', onResult, onError, onEnd) {
  if (!isRecognitionSupported()) {
    if (onError) onError('not_supported');
    return null;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.lang = LANG_LOCALE[language] || 'en-IN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    if (transcript && onResult) onResult(transcript);
  };

  recognition.onerror = (event) => {
    if (onError) onError(event.error);
  };

  recognition.onend = () => {
    if (onEnd) onEnd();
  };

  recognition.start();
  return recognition;
}
