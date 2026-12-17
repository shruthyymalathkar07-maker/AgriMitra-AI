import React, { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Sun, CloudRain, Droplets, Wind, Sparkles, Volume2 } from 'lucide-react';
import { speakText } from '../utils/voice';

export default function WeatherCard({ weatherData }) {
  const { language, t } = useLanguage();
  const [activeTab, setActiveTab] = useState('today');

  if (!weatherData) return null;

  const today = weatherData.today || {};
  const yesterday = weatherData.yesterday || {};
  const tomorrow = weatherData.tomorrow || {};

  const getLocalizedCondition = (cond) => {
    if (!cond) return '';
    const lower = cond.toLowerCase();
    if (lower === 'clear sky') return t('clear_sky');
    if (lower === 'partly cloudy') return t('partly_cloudy');
    return cond;
  };

  const speakWeatherForTab = (tab) => {
    let speech = '';
    if (tab === 'today') {
      const rainMsg = (today.rain_probability ?? 0) >= 35 ? t('weather_rain_yes') : t('weather_rain_no');
      speech = `${t('today_tab')}: ${today.temperature}°C, ${getLocalizedCondition(today.condition)}. ${rainMsg} ${t('rain_prob')} ${today.rain_probability}%. ${weatherData.farming_insight || ''}`;
    } else if (tab === 'yesterday') {
      speech = `${t('yest')}: ${yesterday.temperature}°C, ${getLocalizedCondition(yesterday.condition)}. ${yesterday.comparison || ''}`;
    } else if (tab === 'tomorrow') {
      const rainMsg = (tomorrow.rain_probability ?? 0) >= 35 ? t('weather_rain_yes') : t('weather_rain_no');
      speech = `${t('tmrw_tab')}: ${tomorrow.temperature}°C, ${getLocalizedCondition(tomorrow.condition)}. ${rainMsg} ${t('rain_prob')} ${tomorrow.rain_probability}%.`;
    }
    if (speech) speakText(speech, language);
  };

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    speakWeatherForTab(tab);
  };

  return (
    <div className="bg-white border-2 border-emerald-600/30 rounded-2xl p-3 sm:p-4 text-slate-800 relative overflow-hidden shadow-md h-full flex flex-col justify-between">
      
      {/* Weather Header */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-xs shrink-0">
            <Sun className="w-4 h-4 animate-pulse" />
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-slate-900 text-xs sm:text-sm leading-tight truncate">{t('weather_title')}</h3>
            <p className="text-[10px] text-slate-500 font-medium truncate">
              {weatherData.location === 'Chennai, Tamil Nadu' ? t('location_display') : weatherData.location}
            </p>
          </div>
        </div>
        <button
          onClick={() => speakWeatherForTab(activeTab)}
          title={t('listen')}
          className="w-7 h-7 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 hover:bg-emerald-100 shrink-0"
        >
          <Volume2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Tabs: Yest | Today | Tmrw */}
      <div className="flex bg-slate-100/90 p-0.5 rounded-xl mb-2 text-[10px] font-extrabold border border-slate-200/60 gap-0.5">
        <button
          onClick={() => handleSelectTab('yesterday')}
          className={`flex-1 py-1 px-1 rounded-lg transition-all text-center truncate ${
            activeTab === 'yesterday' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>{t('yest')}</span>
        </button>
        <button
          onClick={() => handleSelectTab('today')}
          className={`flex-1 py-1 px-1 rounded-lg transition-all text-center truncate ${
            activeTab === 'today' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>{t('today_tab')}</span>
        </button>
        <button
          onClick={() => handleSelectTab('tomorrow')}
          className={`flex-1 py-1 px-1 rounded-lg transition-all text-center truncate ${
            activeTab === 'tomorrow' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>{t('tmrw_tab')}</span>
        </button>
      </div>

      {/* Weather Tab Content */}
      {activeTab === 'today' && (
        <div className="bg-emerald-50/80 p-2.5 rounded-xl border border-emerald-100 flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-black text-emerald-800 leading-none">{today.temperature}°C</div>
            <div className="text-[10px] font-extrabold text-emerald-900 truncate">{getLocalizedCondition(today.condition)}</div>
          </div>
          <div className="grid grid-cols-1 gap-0.5 pt-1 border-t border-emerald-200/60 text-[9px] sm:text-[10px] text-slate-700 font-medium">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1"><CloudRain className="w-3 h-3 text-blue-500" /> {t('rain_prob')}</span>
              <strong className="text-slate-900">{today.rain_probability}%</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1"><Droplets className="w-3 h-3 text-cyan-600" /> {t('humidity')}</span>
              <strong className="text-slate-900">{today.humidity}%</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1"><Wind className="w-3 h-3 text-slate-500" /> {t('wind')}</span>
              <strong className="text-slate-900">{today.wind_speed_kmh} km/h</strong>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'yesterday' && (
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <div className="text-xl font-black text-slate-900">{yesterday.temperature}°C</div>
          </div>
          <div className="text-[10px] text-slate-600 font-medium">{getLocalizedCondition(yesterday.condition)}</div>
        </div>
      )}

      {activeTab === 'tomorrow' && (
        <div className="bg-blue-50 p-2.5 rounded-xl border border-blue-100 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <div className="text-xl font-black text-blue-900">{tomorrow.temperature}°C</div>
            <div className="flex items-center gap-1 text-[9px] font-bold text-blue-800 bg-blue-100 px-1.5 py-0.5 rounded-full">
              <CloudRain className="w-3 h-3 text-blue-600" />
              <span>{tomorrow.rain_probability}%</span>
            </div>
          </div>
          <div className="text-[10px] text-blue-700 font-medium">{getLocalizedCondition(tomorrow.condition)}</div>
        </div>
      )}

      {/* Farming Guidance (Compact Light Sage Box) */}
      <div className="mt-2 bg-emerald-100/70 border border-emerald-300/80 p-2 rounded-xl text-emerald-950">
        <div className="flex items-center gap-1 mb-0.5 text-[9px] font-extrabold uppercase text-emerald-800 tracking-wide">
          <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
          <span>{t('farming_insight_title')}</span>
        </div>
        <p className="text-[10px] leading-tight font-medium text-emerald-900 line-clamp-2">
          "{weatherData.farming_insight || t('farming_guidance_text')}"
        </p>
      </div>

    </div>
  );
}
