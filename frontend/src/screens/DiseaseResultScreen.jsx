import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { ArrowLeft, AlertTriangle, ShieldCheck, HelpCircle, Activity, Stethoscope, MessageSquare, RefreshCw, ChevronDown, ChevronUp, Volume2, VolumeX } from 'lucide-react';
import { speakText, stopSpeaking } from '../utils/voice';
import { localizePrediction } from '../services/api';

export default function DiseaseResultScreen({ resultData, imagePreview, onBack, onOpenChatWithContext }) {
  const { language, t } = useLanguage();
  const [openSections, setOpenSections] = useState({
    what_is_this: true,
    how_did_it_happen: true,
    symptoms: true,
    how_does_it_spread: true,
    precaution: true,
  });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [displayData, setDisplayData] = useState(resultData);

  useEffect(() => {
    let active = true;
    setDisplayData(resultData);
    if (resultData && resultData.condition_key && resultData.language !== language) {
      localizePrediction(
        resultData.condition_key,
        resultData.confidence,
        resultData.severity,
        language
      ).then((localized) => {
        if (active && localized && localized.condition) {
          setDisplayData(localized);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [resultData, language]);

  const activeData = displayData || resultData;
  const isLowConfidence = !activeData || activeData.status === 'low_confidence' || activeData.confidence < 70;
  const details = activeData?.details || {};

  const getLocalizedSeverity = (sev) => {
    if (!sev) return t('severity_mild');
    const s = sev.toLowerCase();
    if (s === 'none') return t('severity_none');
    if (s === 'moderate') return t('severity_moderate');
    if (s === 'severe') return t('severity_severe');
    return t('severity_mild');
  };

  const buildSpokenSummary = () => {
    if (!activeData) return '';
    if (isLowConfidence) {
      return activeData.message || t('low_confidence_msg');
    }
    const parts = [
      `${activeData.condition}.`,
      details.what_is_this ? `${t('what_is_this')} ${details.what_is_this}` : '',
      details.how_did_it_happen ? `${t('how_did_it_happen')} ${details.how_did_it_happen}` : '',
      details.precaution ? `${t('precaution')} ${details.precaution}` : '',
      details.what_can_i_do ? `${t('what_can_i_do')} ${details.what_can_i_do}` : '',
    ];
    return parts.filter(Boolean).join(' ');
  };

  const handleToggleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      const text = buildSpokenSummary();
      speakText(
        text,
        language,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false)
      );
    }
  };

  useEffect(() => {
    if (activeData && (!activeData.condition_key || !activeData.language || activeData.language === language)) {
      const text = buildSpokenSummary();
      speakText(
        text,
        language,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false)
      );
    }
    return () => {
      stopSpeaking();
    };
  }, [activeData, language]);

  if (!activeData) return null;

  const toggleSection = (sectionKey) => {
    setOpenSections((prev) => ({ ...prev, [sectionKey]: !prev[sectionKey] }));
  };

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-slate-800 pb-12 animate-fadeIn select-none">
      
      {/* Header Bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-30 flex items-center justify-between shadow-sm">
        <button
          onClick={() => {
            stopSpeaking();
            onBack();
          }}
          className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="font-extrabold text-slate-900 text-lg">{t('disease_result_title')}</h2>
        <button
          onClick={handleToggleSpeak}
          className={`h-9 px-3 rounded-full flex items-center justify-center gap-1.5 text-xs font-bold transition-colors ${
            isSpeaking
              ? 'bg-amber-100 text-amber-800 border border-amber-300'
              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
          }`}
        >
          {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          <span>{isSpeaking ? t('stop_audio') : t('listen')}</span>
        </button>
      </div>

      <div className="max-w-md mx-auto px-6 pt-6 space-y-6">
        
        {/* Scanned Image Preview Card */}
        <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden shadow-lg border-2 border-agri-200 bg-slate-900">
          <img
            src={imagePreview}
            alt="Scanned leaf"
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white font-bold text-xs px-3 py-1.5 rounded-full border border-white/20">
            {t('crop')}: {t('banana')}
          </div>
        </div>

        {/* LOW CONFIDENCE WARNING STATE */}
        {isLowConfidence ? (
          <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-6 shadow-sm text-center">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-amber-900 text-lg mb-1">{t('low_confidence_title')}</h3>
            <p className="text-sm text-amber-800 leading-relaxed mb-5">
              {activeData.message || t('low_confidence_msg')}
            </p>
            <button
              onClick={onBack}
              className="w-full py-3.5 px-6 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-2xl shadow-md flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-5 h-5" />
              <span>{t('retake')}</span>
            </button>
          </div>
        ) : (
          <>
            {/* Main Result Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-agri-700">{t('detected_condition')}</div>
                  <h1 className="text-2xl font-black text-slate-900 mt-1 leading-tight">{activeData.condition}</h1>
                  {language === 'en' && activeData.scientific_name && (
                    <div className="text-xs italic text-slate-500 font-medium mt-0.5">{activeData.scientific_name}</div>
                  )}
                </div>

                <div className="text-right">
                  <div className="bg-agri-100 text-agri-800 font-extrabold text-sm px-3 py-1.5 rounded-xl border border-agri-200">
                    {activeData.confidence}%
                  </div>
                  <div className="text-[10px] text-slate-400 font-semibold mt-1">{t('confidence')}</div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">{t('severity')}:</span>
                <span className={`font-bold px-3 py-1 rounded-full ${
                  activeData.severity === 'Severe'
                    ? 'bg-red-100 text-red-700'
                    : activeData.severity === 'Moderate'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {getLocalizedSeverity(activeData.severity)}
                </span>
              </div>
            </div>

            {/* Accordion Detail Breakdown Cards */}
            <div className="space-y-3">
              
              {/* 1. What is this? */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <button
                  onClick={() => toggleSection('what_is_this')}
                  className="w-full p-4 text-left font-bold text-slate-900 flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <HelpCircle className="w-5 h-5 text-agri-600" />
                    <span>{t('what_is_this')}</span>
                  </div>
                  {openSections.what_is_this ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {openSections.what_is_this && (
                  <div className="px-4 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-50 pt-3">
                    {details.what_is_this}
                  </div>
                )}
              </div>

              {/* 2. How did it happen? */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <button
                  onClick={() => toggleSection('how_did_it_happen')}
                  className="w-full p-4 text-left font-bold text-slate-900 flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Activity className="w-5 h-5 text-amber-500" />
                    <span>{t('how_did_it_happen')}</span>
                  </div>
                  {openSections.how_did_it_happen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {openSections.how_did_it_happen && (
                  <div className="px-4 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-50 pt-3">
                    {details.how_did_it_happen}
                  </div>
                )}
              </div>

              {/* 3. Symptoms */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <button
                  onClick={() => toggleSection('symptoms')}
                  className="w-full p-4 text-left font-bold text-slate-900 flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Stethoscope className="w-5 h-5 text-blue-500" />
                    <span>{t('symptoms')}</span>
                  </div>
                  {openSections.symptoms ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {openSections.symptoms && (
                  <div className="px-4 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-50 pt-3">
                    {details.symptoms}
                  </div>
                )}
              </div>

              {/* 4. How does it spread? */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <button
                  onClick={() => toggleSection('how_does_it_spread')}
                  className="w-full p-4 text-left font-bold text-slate-900 flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-orange-500" />
                    <span>{t('how_does_it_spread')}</span>
                  </div>
                  {openSections.how_does_it_spread ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {openSections.how_does_it_spread && (
                  <div className="px-4 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-50 pt-3">
                    {details.how_does_it_spread}
                  </div>
                )}
              </div>

              {/* 5. Precaution */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <button
                  onClick={() => toggleSection('precaution')}
                  className="w-full p-4 text-left font-bold text-slate-900 flex items-center justify-between hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <span>{t('precaution')}</span>
                  </div>
                  {openSections.precaution ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {openSections.precaution && (
                  <div className="px-4 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-50 pt-3">
                    {details.precaution}
                  </div>
                )}
              </div>

              {/* 6. What can I do? (Management / Solutions) */}
              <div className="bg-agri-900 text-white rounded-2xl border border-agri-800 p-4 shadow-md">
                <div className="font-extrabold text-base mb-2 text-agri-300 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" />
                  <span>{t('what_can_i_do')}</span>
                </div>
                <p className="text-sm font-medium text-slate-100 leading-relaxed">
                  {details.what_can_i_do}
                </p>
              </div>

            </div>

            {/* Launch Chatbot Button with Preloaded Context */}
            <button
              onClick={() => onOpenChatWithContext(activeData)}
              className="w-full py-4 px-6 bg-agri-600 hover:bg-agri-700 text-white font-bold text-base rounded-2xl shadow-lg shadow-agri-600/30 flex items-center justify-center gap-2 transition-all"
            >
              <MessageSquare className="w-5 h-5" />
              <span>{t('ask_ai_about_disease')}</span>
            </button>
          </>
        )}

      </div>
    </div>
  );
}
