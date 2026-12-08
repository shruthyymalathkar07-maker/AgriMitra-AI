import React, { useState, useEffect } from 'react';
import { useLanguage, SUPPORTED_LANGUAGES } from '../i18n/LanguageContext';
import { Sprout, MapPin, Globe, Bot, ChevronRight, History, Sparkles, X, Check } from 'lucide-react';
import WeatherCard from '../components/WeatherCard';
import CropScanCard from '../components/CropScanCard';
import { fetchWeather, analyzeCropImage } from '../services/api';
import { Geolocation } from '@capacitor/geolocation';

export default function HomeScreen({ onSelectScanResult, onOpenChat }) {
  const { language, changeLanguage, t } = useLanguage();
  
  const [weatherData, setWeatherData] = useState(null);
  const [locationName, setLocationName] = useState('Chennai, Tamil Nadu');
  const [coords, setCoords] = useState({ lat: 13.0827, lon: 80.2707 });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [recentScans, setRecentScans] = useState([]);
  
  // Modals
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [manualState, setManualState] = useState('Tamil Nadu');
  const [manualDistrict, setManualDistrict] = useState('Chennai');

  // Load weather and location
  useEffect(() => {
    loadWeatherData(coords.lat, coords.lon, locationName);
    const savedScans = localStorage.getItem('agrimitra_scans');
    if (savedScans) {
      try {
        setRecentScans(JSON.parse(savedScans));
      } catch (e) {}
    }
  }, [language]);

  const loadWeatherData = async (lat, lon, locName) => {
    const data = await fetchWeather(lat, lon, locName, language);
    setWeatherData(data);
  };

  const handleDetectDeviceLocation = async () => {
    try {
      const position = await Geolocation.getCurrentPosition({ timeout: 6000 });
      if (position && position.coords) {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        const loc = `Lat: ${lat.toFixed(2)}, Lon: ${lon.toFixed(2)}`;
        setCoords({ lat, lon });
        setLocationName(loc);
        loadWeatherData(lat, lon, loc);
        setIsLocationModalOpen(false);
      }
    } catch (err) {
      console.warn('Geolocation denied or timeout. Opening manual location selection.');
      setIsLocationModalOpen(true);
    }
  };

  const handleSaveManualLocation = () => {
    const loc = `${manualDistrict}, ${manualState}`;
    setLocationName(loc);
    loadWeatherData(13.0827, 80.2707, loc);
    setIsLocationModalOpen(false);
  };

  const handleAnalyzeCrop = async (imageDataUrl) => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeCropImage(imageDataUrl, language);
      setIsAnalyzing(false);

      // Save to recent scans history
      const scanItem = {
        id: Date.now(),
        image: imageDataUrl,
        result,
        date: new Date().toLocaleDateString()
      };

      const updatedScans = [scanItem, ...recentScans.slice(0, 4)];
      setRecentScans(updatedScans);
      localStorage.setItem('agrimitra_scans', JSON.stringify(updatedScans));

      onSelectScanResult(result, imageDataUrl);
    } catch (err) {
      setIsAnalyzing(false);
      alert(t('error_network'));
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('good_morning');
    if (hour < 17) return t('good_afternoon');
    return t('good_evening');
  };

  return (
    <div className="min-h-screen bg-[#E4ECE6] text-slate-800 pb-20 select-none">
      
      {/* 1. Header / Greeting Bar */}
      <div className="bg-white border-b border-emerald-200/80 px-6 py-4 sticky top-0 z-40 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">{getGreeting()} 👋</div>
            <div className="font-extrabold text-slate-900 text-lg leading-tight">{t('farmer')}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Switcher Quick Pill */}
          <button
            onClick={() => setIsLangModalOpen(true)}
            className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1.5 transition-colors border border-emerald-200"
          >
            <Globe className="w-4 h-4 text-emerald-600" />
            <span className="uppercase">{language}</span>
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        
        {/* Location Indicator Bar */}
        <div className="flex items-center justify-between mb-2 bg-white border-2 border-emerald-600/30 px-4 py-2.5 rounded-2xl shadow-md">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="truncate">{locationName === 'Chennai, Tamil Nadu' ? t('location_display') : locationName}</span>
          </div>
          <button
            onClick={handleDetectDeviceLocation}
            className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 underline shrink-0"
          >
            {t('change_location')}
          </button>
        </div>

        {/* ========================================================================= */}
        {/* PARALLEL TOP CARDS GRID (Card 1 & Card 2 side-by-side on Mobile & Desktop) */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-6 items-stretch relative z-10">
          {/* Card 1: Weather & Crop Insights */}
          <div className="transition-all duration-300 transform hover:-translate-y-0.5">
            <WeatherCard
              weatherData={weatherData}
            />
          </div>

          {/* Card 2: Check Your Crop Scan */}
          <div className="transition-all duration-300 transform hover:-translate-y-0.5">
            <CropScanCard
              onAnalyzeImage={handleAnalyzeCrop}
              isAnalyzing={isAnalyzing}
            />
          </div>
        </div>

        {/* Recent Scans Carousel (if history exists) */}
        {recentScans.length > 0 && (
          <div className="my-4 px-1 relative z-10">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                <History className="w-4 h-4 text-emerald-600" />
                <span>{t('recent_scans')}</span>
              </h3>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {recentScans.map((scan) => (
                <button
                  key={scan.id}
                  onClick={() => onSelectScanResult(scan.result, scan.image)}
                  className="bg-white p-2.5 rounded-2xl border-2 border-emerald-600/30 shadow-md shrink-0 w-36 text-left hover:border-emerald-500 transition-all group"
                >
                  <img
                    src={scan.image}
                    alt="Scan thumbnail"
                    className="w-full h-20 object-cover rounded-xl mb-2"
                  />
                  <div className="text-xs font-bold text-slate-900 truncate">{scan.result.condition}</div>
                  <div className="text-[10px] font-semibold text-emerald-700 mt-0.5">{scan.result.confidence}% Match</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* BOTTOM FEATURED CARD: Ask AI Farming Assistant (Full Width Rectangle)     */}
        {/* ========================================================================= */}
        <div className="w-full relative z-10 transition-all duration-300 transform hover:-translate-y-0.5">
          <div className="bg-white border-2 border-emerald-600/40 rounded-2xl p-5 sm:p-7 text-slate-800 relative overflow-hidden shadow-xl shadow-emerald-950/10">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 border border-emerald-300/80 flex items-center justify-center text-emerald-700 shrink-0 shadow-sm">
                  <Bot className="w-8 h-8" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-[11px] mb-1">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>{t('ai_smart_assistant')}</span>
                  </div>
                  <h3 className="font-black text-xl text-slate-900 leading-tight">{t('ask_assistant_title')}</h3>
                  <p className="text-sm text-slate-600 mt-0.5 font-medium leading-relaxed">{t('ask_assistant_sub')}</p>
                </div>
              </div>
            </div>

            {/* Quick Suggestion Chips inside the expanded card */}
            <div className="my-4 grid grid-cols-2 md:grid-cols-4 gap-2">
              <button
                onClick={() => onOpenChat(t('chip_fertilizer_prompt'))}
                className="p-2.5 rounded-xl bg-emerald-50/80 hover:bg-emerald-100 text-emerald-900 text-xs font-bold border border-emerald-200/80 text-left transition-colors flex items-center gap-1.5"
              >
                <span>{t('chip_fertilizer')}</span>
              </button>
              <button
                onClick={() => onOpenChat(t('chip_disease_prompt'))}
                className="p-2.5 rounded-xl bg-emerald-50/80 hover:bg-emerald-100 text-emerald-900 text-xs font-bold border border-emerald-200/80 text-left transition-colors flex items-center gap-1.5"
              >
                <span>{t('chip_disease')}</span>
              </button>
              <button
                onClick={() => onOpenChat(t('chip_irrigation_prompt'))}
                className="p-2.5 rounded-xl bg-emerald-50/80 hover:bg-emerald-100 text-emerald-900 text-xs font-bold border border-emerald-200/80 text-left transition-colors flex items-center gap-1.5"
              >
                <span>{t('chip_irrigation')}</span>
              </button>
              <button
                onClick={() => onOpenChat(t('chip_weather_prompt'))}
                className="p-2.5 rounded-xl bg-emerald-50/80 hover:bg-emerald-100 text-emerald-900 text-xs font-bold border border-emerald-200/80 text-left transition-colors flex items-center gap-1.5"
              >
                <span>{t('chip_weather')}</span>
              </button>
            </div>

            <button
              onClick={() => onOpenChat(null)}
              className="w-full mt-2 py-4 px-5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-base rounded-2xl shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2.5 transition-all"
            >
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
              <span>{t('start_chat_button')}</span>
              <ChevronRight className="w-5 h-5 ml-auto" />
            </button>
          </div>
        </div>

      </div>

      {/* LANGUAGE SELECTOR MODAL */}
      {isLangModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-lg">{t('choose_language')}</h3>
              <button
                onClick={() => setIsLangModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => {
                    changeLanguage(lang.code);
                    setIsLangModalOpen(false);
                  }}
                  className={`w-full p-3 rounded-xl text-left border flex items-center justify-between transition-all ${
                    language === lang.code
                      ? 'bg-emerald-50 border-emerald-600 font-bold text-emerald-900'
                      : 'border-slate-100 hover:bg-slate-50 text-slate-700 font-medium'
                  }`}
                >
                  <span>{lang.native} ({lang.name})</span>
                  {language === lang.code && <Check className="w-4 h-4 text-emerald-600" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MANUAL LOCATION SELECTOR MODAL */}
      {isLocationModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-lg">{t('select_location')}</h3>
              <button
                onClick={() => setIsLocationModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">{t('state')}</label>
                <select
                  value={manualState}
                  onChange={(e) => setManualState(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium outline-none focus:border-emerald-600"
                >
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Kerala">Kerala</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Bihar">Bihar</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">{t('district')}</label>
                <input
                  type="text"
                  value={manualDistrict}
                  onChange={(e) => setManualDistrict(e.target.value)}
                  placeholder="Enter district or city name..."
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium outline-none focus:border-emerald-600"
                />
              </div>

              <button
                onClick={handleSaveManualLocation}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md shadow-emerald-600/20"
              >
                {t('save_location')}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
