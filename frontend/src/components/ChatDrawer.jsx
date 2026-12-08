import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Bot, Send, X, User, Sparkles, Loader2 } from 'lucide-react';
import { sendChatMessage } from '../services/api';

export default function ChatDrawer({ isOpen, onClose, initialContext }) {
  const { language, t } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Initialize welcoming message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      let welcomeText = t('ask_assistant_sub');
      if (initialContext && initialContext.condition) {
        welcomeText = `I have loaded your scanned crop data: ${initialContext.condition} (${initialContext.confidence}% confidence). Ask me any question about prevention, treatment, or banana farming care!`;
      }
      setMessages([
        { sender: 'bot', text: welcomeText }
      ]);
    }
  }, [isOpen, initialContext, t, messages.length]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (!isOpen) return null;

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
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'Sorry, I had trouble processing that. Please try again.' }
      ]);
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
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end animate-fadeIn">
      <div className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl relative">
        
        {/* Chat Drawer Header */}
        <div className="bg-agri-900 text-white p-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-agri-500/30 border border-agri-400/40 flex items-center justify-center text-agri-300">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base leading-tight">{t('ask_assistant_title')}</h3>
              <p className="text-xs text-agri-200 font-medium">AgriMitra Multilingual LLM Assistant</p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Context Banner */}
        {initialContext && initialContext.condition && (
          <div className="bg-emerald-50 px-4 py-2 border-b border-emerald-100 flex items-center justify-between text-xs text-emerald-900">
            <span className="font-semibold truncate">Context: {initialContext.condition} ({initialContext.confidence}%)</span>
            <span className="bg-emerald-200/60 font-bold px-2 py-0.5 rounded text-[10px]">{initialContext.severity || 'Mild'}</span>
          </div>
        )}

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-2.5 max-w-[85%] ${
                msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                  msg.sender === 'user'
                    ? 'bg-agri-600 text-white'
                    : 'bg-agri-900 text-agri-300'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-agri-600 text-white rounded-tr-none shadow-sm'
                    : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none shadow-sm'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-2.5 max-w-[85%] mr-auto">
              <div className="w-7 h-7 rounded-full bg-agri-900 text-agri-300 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 rounded-tl-none shadow-sm flex items-center gap-2 text-xs text-slate-500 font-medium">
                <Loader2 className="w-4 h-4 text-agri-600 animate-spin" />
                <span>Thinking in {language.toUpperCase()}...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-4 py-2 bg-white border-t border-slate-100 flex gap-2 overflow-x-auto no-scrollbar">
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(prompt)}
              className="text-xs font-medium text-slate-600 bg-slate-100 hover:bg-agri-50 hover:text-agri-800 px-3 py-1.5 rounded-full whitespace-nowrap border border-slate-200 shrink-0 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={t('ask_input_placeholder')}
            className="flex-1 bg-slate-100 text-slate-800 text-sm px-4 py-3 rounded-xl border border-transparent focus:border-agri-500 focus:bg-white outline-none transition-all"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputMessage.trim() || isLoading}
            className="w-11 h-11 bg-agri-600 hover:bg-agri-700 disabled:opacity-50 text-white rounded-xl flex items-center justify-center shrink-0 shadow-md shadow-agri-600/30 transition-all"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

      </div>
    </div>
  );
}
