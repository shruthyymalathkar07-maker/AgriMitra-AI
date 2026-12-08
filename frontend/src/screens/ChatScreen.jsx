import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { ArrowLeft, Bot, Send, User, Loader2, Volume2, VolumeX, Mic, MicOff } from 'lucide-react';
import { sendChatMessage } from '../services/api';
import { speakText, stopSpeaking, startListening, isRecognitionSupported } from '../utils/voice';

export default function ChatScreen({ onBack, initialContext }) {
  const { language, t } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  const getLocalizedSeverity = (sev) => {
    if (!sev) return t('severity_mild');
    const s = sev.toLowerCase();
    if (s === 'none') return t('severity_none');
    if (s === 'moderate') return t('severity_moderate');
    if (s === 'severe') return t('severity_severe');
    return t('severity_mild');
  };

  // Initialize welcoming message or disease context message
  useEffect(() => {
    let welcomeText = t('ask_assistant_sub');
    if (initialContext && initialContext.condition) {
      welcomeText = `${initialContext.condition} (${initialContext.confidence}%). ${t('scan_loaded_intro')}`;
    }
    setMessages([{ sender: 'bot', text: welcomeText }]);
    if (voiceEnabled) {
      speakText(welcomeText, language);
    }
    return () => {
      stopSpeaking();
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
    };
  }, [initialContext, language, t]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleToggleVoice = () => {
    if (voiceEnabled) {
      stopSpeaking();
      setVoiceEnabled(false);
    } else {
      setVoiceEnabled(true);
    }
  };

  const handleMicToggle = () => {
    if (isListening) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      setIsListening(false);
      return;
    }

    stopSpeaking();
    setIsListening(true);
    recognitionRef.current = startListening(
      language,
      (transcript) => {
        setInputMessage(transcript);
        handleSendMessage(transcript);
      },
      () => setIsListening(false),
      () => setIsListening(false)
    );
  };

  const handleSendMessage = async (queryText) => {
    const textToSend = queryText || inputMessage;
    if (!textToSend.trim() || isLoading) return;

    const userMsg = { sender: 'user', text: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const res = await sendChatMessage(textToSend, language, {
        crop: 'Banana',
        detected_condition: initialContext?.condition_key || initialContext?.condition,
        confidence: initialContext?.confidence,
        severity: initialContext?.severity
      });

      const botMsg = { sender: 'bot', text: res.response };
      setMessages((prev) => [...prev, botMsg]);
      if (voiceEnabled) {
        speakText(res.response, language);
      }
    } catch (err) {
      const errText = t('error_network');
      setMessages((prev) => [...prev, { sender: 'bot', text: errText }]);
      if (voiceEnabled) {
        speakText(errText, language);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    t('chip_irrigation_prompt'),
    t('chip_fertilizer_prompt'),
    t('chip_disease_prompt'),
    t('chip_weather_prompt')
  ];

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-slate-800 flex flex-col justify-between animate-fadeIn select-none">
      
      {/* 1. Dedicated Full Page Header */}
      <div className="bg-agri-900 text-white px-4 sm:px-6 py-4 sticky top-0 z-30 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              stopSpeaking();
              onBack();
            }}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-agri-500/30 border border-agri-400/40 flex items-center justify-center text-agri-300 shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-extrabold text-base leading-tight text-white truncate">{t('ask_assistant_title')}</h2>
              <p className="text-xs text-agri-200 font-medium truncate">{t('assistant_subtitle')}</p>
            </div>
          </div>
        </div>

        <button
          onClick={handleToggleVoice}
          className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border shrink-0 transition-colors ${
            voiceEnabled
              ? 'bg-emerald-600 text-white border-emerald-400'
              : 'bg-agri-800 text-agri-200 border-agri-700'
          }`}
        >
          {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          <span>{voiceEnabled ? t('voice_on') : t('voice_off')}</span>
        </button>
      </div>

      {/* 2. Active Scanned Context Banner */}
      {initialContext && initialContext.condition && (
        <div className="bg-emerald-100 border-b border-emerald-200 px-6 py-2.5 flex items-center justify-between text-xs text-emerald-900 font-semibold shadow-xs">
          <div className="flex items-center gap-2 truncate">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
            <span className="truncate">{t('active_context')}: {initialContext.condition} ({initialContext.confidence}%)</span>
          </div>
          <span className="bg-emerald-200 text-emerald-900 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
            {getLocalizedSeverity(initialContext.severity)}
          </span>
        </div>
      )}

      {/* 3. Conversation Messages Stream */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 max-w-lg mx-auto w-full">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-3 max-w-[88%] ${
              msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold shadow-xs ${
                msg.sender === 'user'
                  ? 'bg-agri-600 text-white'
                  : 'bg-agri-900 text-agri-300'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div className="space-y-1.5">
              <div
                className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-agri-600 text-white rounded-tr-none shadow-md'
                    : 'bg-white text-slate-800 border border-slate-200/90 rounded-tl-none shadow-sm'
                }`}
              >
                {msg.text}
              </div>
              {msg.sender === 'bot' && (
                <button
                  onClick={() => speakText(msg.text, language)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-200 transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{t('listen')}</span>
                </button>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 max-w-[88%] mr-auto">
            <div className="w-8 h-8 rounded-full bg-agri-900 text-agri-300 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200/90 rounded-tl-none shadow-sm flex items-center gap-2 text-xs text-slate-600 font-medium">
              <Loader2 className="w-4 h-4 text-agri-600 animate-spin" />
              <span>{t('generating_response')}</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* 4. Quick Suggestion Prompt Pills */}
      <div className="bg-white border-t border-slate-100 py-2 px-4 shadow-xs">
        <div className="max-w-lg mx-auto flex gap-2 overflow-x-auto no-scrollbar">
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(prompt)}
              className="text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-agri-50 hover:text-agri-800 px-3.5 py-2 rounded-full whitespace-nowrap border border-slate-200 shrink-0 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* 5. Message Input Bar */}
      <div className="bg-white border-t border-slate-200 p-4 sticky bottom-0 z-20 shadow-lg">
        <div className="max-w-lg mx-auto flex items-center gap-2">
          {isRecognitionSupported() && (
            <button
              onClick={handleMicToggle}
              title={t('speak_question')}
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all shadow-sm ${
                isListening
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
              }`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          )}
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={isListening ? t('listening_now') : t('ask_input_placeholder')}
            className="flex-1 bg-slate-100 text-slate-900 text-sm px-4 py-3.5 rounded-2xl border border-transparent focus:border-agri-500 focus:bg-white outline-none transition-all font-medium"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputMessage.trim() || isLoading}
            className="w-12 h-12 bg-agri-600 hover:bg-agri-700 disabled:opacity-50 text-white rounded-2xl flex items-center justify-center shrink-0 shadow-md shadow-agri-600/30 transition-all"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>

    </div>
  );
}
