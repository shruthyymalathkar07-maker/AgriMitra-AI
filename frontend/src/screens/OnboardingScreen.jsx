import React, { useState, useEffect } from 'react';
import { useLanguage, SUPPORTED_LANGUAGES } from '../i18n/LanguageContext';
import { Sprout, ChevronRight, CheckCircle2 } from 'lucide-react';

const GET_STARTED_LANGUAGES = [
  'Get Started',
  'शुरू करें',
  'தொடங்கவும்',
  'ప్రారంభించండి',
  'തുടങ്ങുക',
  'ಪ್ರಾರಂಭಿಸಿ',
  'सुरू करा'
];

// Starting from Tamil first
const CHOOSE_LANGUAGE_TITLES = [
  'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்', // Tamil (ta)
  'Choose Your Language',                  // English (en)
  'अपनी भाषा चुनें',                        // Hindi (hi)
  'మీ భాషను ఎంచుకోండి',                      // Telugu (te)
  'നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക',           // Malayalam (ml)
  'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',             // Kannada (kn)
  'तुमची भाषा निवडा'                        // Marathi (mr)
];

const SWIPE_HINT_LANGUAGES = [
  'மற்ற மொழிகளைக் காண சுவைப் செய்யவும்', // Tamil (ta)
  'Swipe to see other languages',          // English (en)
  'अन्य भाषाओं को देखने के लिए स्वाइप करें', // Hindi (hi)
  'ఇతర భాషలను చూడటానికి స్వైప్ చేయండి',     // Telugu (te)
  'മറ്റ് ഭാഷകൾ കാണാൻ സ്വൈപ്പ് ചെയ്യുക',     // Malayalam (ml)
  'ಇತರ ಭಾಷೆಗಳನ್ನು ನೋಡಲು ಸ್ವೈಪ್ ಮಾಡಿ',       // Kannada (kn)
  'इतर भाषा पाहण्यासाठी स्वाइप करा'          // Marathi (mr)
];

const CONTINUE_LANGUAGES = [
  'Continue',       // English
  'தொடரவும்',       // Tamil
  'आगे बढ़ें',        // Hindi
  'ముందుకు సాగండి',  // Telugu
  'തുടരുക',        // Malayalam
  'ಮುಂದೆ ಸಾಗಿ',      // Kannada
  'पुढे जा'          // Marathi
];

const CONTINUE_BUTTON_TEXT = {
  en: 'Continue',
  hi: 'आगे बढ़ें',
  ta: 'தொடரவும்',
  te: 'ముందుకు సాగండి',
  ml: 'തുടരുക',
  kn: 'ಮುಂದೆ ಸಾಗಿ',
  mr: 'पुढे जा'
};

export default function OnboardingScreen({ onCompleteOnboarding }) {
  const { language, changeLanguage, t } = useLanguage();
  const [stage, setStage] = useState(1);
  const [activeLangIndex, setActiveLangIndex] = useState(0);
  const [activeChooseLangIndex, setActiveChooseLangIndex] = useState(0);
  const [activeContinueLangIndex, setActiveContinueLangIndex] = useState(0);
  
  // No card highlighted by default (starts null)
  const [selectedLangCode, setSelectedLangCode] = useState(null);

  // Cycle "Get Started" in all 7 languages for Stage 1
  useEffect(() => {
    if (stage === 1) {
      const interval = setInterval(() => {
        setActiveLangIndex((prev) => (prev + 1) % GET_STARTED_LANGUAGES.length);
      }, 1800);
      return () => clearInterval(interval);
    }
  }, [stage]);

  // Cycle "Choose Your Language" and Continue text in all 7 languages for Stage 2
  useEffect(() => {
    if (stage === 2) {
      const interval = setInterval(() => {
        setActiveChooseLangIndex((prev) => (prev + 1) % CHOOSE_LANGUAGE_TITLES.length);
        setActiveContinueLangIndex((prev) => (prev + 1) % CONTINUE_LANGUAGES.length);
      }, 1800);
      return () => clearInterval(interval);
    }
  }, [stage]);

  const handleGetStarted = () => {
    setStage(2);
  };

  const handleSelectLanguage = (langCode) => {
    setSelectedLangCode(langCode);
    changeLanguage(langCode);
  };

  const handleContinue = () => {
    onCompleteOnboarding();
  };

  // Reorder supported languages so Tamil (ta) comes first
  const orderedLanguages = [
    SUPPORTED_LANGUAGES.find(l => l.code === 'ta'),
    SUPPORTED_LANGUAGES.find(l => l.code === 'en'),
    SUPPORTED_LANGUAGES.find(l => l.code === 'hi'),
    ...SUPPORTED_LANGUAGES.filter(l => l.code !== 'ta' && l.code !== 'en' && l.code !== 'hi')
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-800 flex flex-col justify-between relative overflow-hidden select-none">
      
      {/* STAGE 1: Static Split Composition Background Image (Wheat Crop + Drone Digital Grid) */}
      {stage === 1 && (
        <div className="relative w-full h-full min-h-screen flex flex-col justify-end overflow-hidden pb-12 px-6">
          
          {/* HERO SPLIT BACKGROUND IMAGE */}
          <div className="absolute inset-0 z-0">
            <img 
              src="/assets/agri_smart_hero.jpg" 
              alt="AgriMitra Smart Agriculture" 
              className="w-full h-full object-cover object-center"
            />
            {/* Dark gradient shadow overlay at bottom for optimal text & button legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>
            <div className="absolute inset-0 bg-slate-950/20"></div>
          </div>

          {/* DOWN CENTER CONTAINER: Logo + Name -> Clean Glassmorphism Grey Button */}
          <div className="z-10 text-center max-w-sm sm:max-w-md mx-auto w-full space-y-6 animate-fadeIn">
            
            {/* DOWN CENTER: AgriMitra AI Logo & Title */}
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-br from-emerald-400 via-agri-500 to-emerald-700 p-1 shadow-2xl shadow-emerald-500/40 flex items-center justify-center transform hover:scale-105 transition-transform duration-300">
                <div className="w-full h-full bg-slate-950/90 backdrop-blur-md rounded-[22px] flex items-center justify-center text-emerald-400">
                  <Sprout className="w-9 h-9 sm:w-11 sm:h-11" />
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight drop-shadow-xl">
                AgriMitra
              </h1>
              <p className="text-slate-200 text-xs sm:text-sm font-medium tracking-wide drop-shadow-md">
                Smart farming assistance powered by AI
              </p>
            </div>

            {/* NEXT LINE: Clean Glassmorphism Grey Button with Get Started text */}
            <div className="pt-2">
              <button
                onClick={handleGetStarted}
                className="w-full bg-slate-900/80 hover:bg-slate-800/90 active:scale-95 text-white backdrop-blur-xl border border-white/30 shadow-2xl rounded-2xl py-4 px-6 flex items-center justify-center gap-3 transition-all duration-300 group"
              >
                <span className="font-extrabold text-lg sm:text-xl text-white tracking-tight transition-all duration-500 min-h-[28px] flex items-center justify-center">
                  {GET_STARTED_LANGUAGES[activeLangIndex]}
                </span>
                <ChevronRight className="w-6 h-6 text-emerald-400 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

          </div>

        </div>
      )}

      {/* STAGE 2: Farmer with Smart Tablet & Floating Horizontal Language Carousel */}
      {stage === 2 && (
        <div className="relative w-full h-full min-h-screen flex flex-col justify-between overflow-hidden p-5 sm:p-6 z-10 animate-fadeIn">
          
          {/* HERO FARMER TABLET BACKGROUND IMAGE */}
          <div className="absolute inset-0 z-0">
            <img 
              src="/assets/agri_farmer_tablet.jpg" 
              alt="Farmer with Smart Agriculture Tablet" 
              className="w-full h-full object-cover object-center"
            />
            {/* Soft gradient shadow top & bottom so old man holding tablet in center is visible */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-transparent to-slate-950/95"></div>
          </div>

          {/* Top Bar: Top AgriMitra Logo (Stage 2/2 text REMOVED) */}
          <div className="z-10 flex items-center justify-start mb-2">
            <div className="flex items-center gap-2 bg-slate-900/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20 shadow-md">
              <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center text-white shadow-md">
                <Sprout className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-sm text-white tracking-tight">AgriMitra</span>
            </div>
          </div>

          {/* Continuous Moving Tractor Icon (No Circle Shell, No Grey Board, No Green Line) */}
          <div className="relative w-full max-w-md mx-auto h-8 overflow-hidden z-10 my-1 pointer-events-none">
            <div 
              className="absolute top-0 text-2xl transform -scale-x-100 drop-shadow-md"
              style={{
                animation: 'tractorSlideContinuous 6s linear infinite'
              }}
            >
              🚜
            </div>
            <style>{`
              @keyframes tractorSlideContinuous {
                0% { left: -5%; }
                100% { left: 92%; }
              }
            `}</style>
          </div>

          {/* Bottom Container: Placed lower down so farmer holding tablet is visible */}
          <div className="z-10 max-w-md mx-auto w-full mt-auto space-y-3 pb-2">
            
            {/* Title cycling across all 7 languages starting from Tamil first */}
            <div className="text-left px-1 drop-shadow-lg">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight transition-all duration-500 min-h-[36px] flex items-center">
                {CHOOSE_LANGUAGE_TITLES[activeChooseLangIndex]}
              </h2>
              <p className="text-slate-200 text-xs sm:text-sm font-medium mt-0.5 drop-shadow-md">
                {t('choose_language_sub')}
              </p>
            </div>

            {/* Premium Horizontal Card Carousel (Floating directly over background, NO outer grey board, NO default highlight) */}
            <div className="flex overflow-x-auto gap-3 py-2 px-1 scrollbar-none snap-x snap-mandatory w-full">
              {orderedLanguages.map((lang) => {
                const isSelected = selectedLangCode === lang.code;
                return (
                  <button
                    key={lang.code}
                    onClick={() => handleSelectLanguage(lang.code)}
                    className={`snap-center min-w-[130px] sm:min-w-[145px] p-3.5 rounded-2xl text-left border transition-all duration-300 flex flex-col justify-between shrink-0 shadow-2xl backdrop-blur-xl ${
                      isSelected
                        ? 'bg-emerald-600/95 border-emerald-300 text-white ring-2 ring-emerald-400/50 scale-105'
                        : 'bg-slate-900/75 border-white/20 text-slate-100 hover:bg-slate-900/90 hover:border-emerald-400/50'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <span className="text-[11px] font-semibold text-emerald-200 uppercase tracking-wider">{lang.name}</span>
                      {isSelected && (
                        <CheckCircle2 className="w-4.5 h-4.5 text-white shrink-0" />
                      )}
                    </div>
                    <div>
                      <div className="font-black text-lg sm:text-xl text-white leading-tight">
                        {lang.native}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Helper Text: Swipe to see other languages in all languages starting from Tamil */}
            <div className="text-center text-xs font-semibold text-emerald-300/90 tracking-wide mt-1 flex items-center justify-center gap-1.5 animate-pulse drop-shadow-md">
              <span>👈</span>
              <span>{SWIPE_HINT_LANGUAGES[activeChooseLangIndex]}</span>
              <span>👉</span>
            </div>

            {/* Glassmorphism Grey Button (Matches Stage 1 Get Started Button Style & Cycles 7 Languages) */}
            <div className="pt-1">
              <button
                onClick={handleContinue}
                className="w-full bg-slate-900/80 hover:bg-slate-800/90 active:scale-95 text-white backdrop-blur-xl border border-white/30 shadow-2xl rounded-2xl py-4 px-6 flex items-center justify-center gap-3 transition-all duration-300 group"
              >
                <span className="font-extrabold text-lg sm:text-xl text-white tracking-tight transition-all duration-500 min-h-[28px] flex items-center justify-center">
                  {selectedLangCode ? (CONTINUE_BUTTON_TEXT[selectedLangCode] || CONTINUE_LANGUAGES[activeContinueLangIndex]) : CONTINUE_LANGUAGES[activeContinueLangIndex]}
                </span>
                <ChevronRight className="w-6 h-6 text-emerald-400 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
