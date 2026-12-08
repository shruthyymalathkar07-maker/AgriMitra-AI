import React, { useState, useRef } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { Camera, Image as ImageIcon, RefreshCw, Loader2, Sparkles } from 'lucide-react';
import { Camera as CapCamera, CameraResultType, CameraSource } from '@capacitor/camera';

export default function CropScanCard({ onAnalyzeImage, isAnalyzing }) {
  const { t } = useLanguage();
  const [selectedImage, setSelectedImage] = useState(null);
  const fileInputRef = useRef(null);

  const handleCapacitorCamera = async () => {
    try {
      const photo = await CapCamera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera
      });
      if (photo && photo.base64String) {
        setSelectedImage(`data:image/jpeg;base64,${photo.base64String}`);
      }
    } catch (err) {
      console.warn('Capacitor camera notice (falling back to web file capture):', err);
      if (fileInputRef.current) {
        fileInputRef.current.click();
      }
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeClick = () => {
    if (selectedImage && !isAnalyzing) {
      onAnalyzeImage(selectedImage);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
  };

  return (
    <div className="bg-white border-2 border-emerald-600/30 rounded-2xl p-3 sm:p-4 text-slate-800 relative overflow-hidden shadow-md h-full flex flex-col justify-between">
      
      {/* Hidden File Input Fallback */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {/* Title & Subtitle */}
      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-100 border border-emerald-200/60 flex items-center justify-center text-emerald-700 shadow-xs shrink-0">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h3 className="font-extrabold text-slate-900 text-xs sm:text-sm leading-tight truncate">{t('check_crop_title')}</h3>
          <p className="text-[10px] text-slate-500 font-medium truncate">{t('check_crop_sub')}</p>
        </div>
      </div>

      {/* Image Upload Drop Zone & Action Center */}
      {!selectedImage ? (
        <div className="flex-1 flex flex-col justify-between my-1 gap-1.5">
          {/* Visual Dropzone Area */}
          <div
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
            className="flex-1 border-2 border-dashed border-emerald-300/80 hover:border-emerald-500 bg-emerald-50/50 hover:bg-emerald-50/80 rounded-xl p-2 flex flex-col items-center justify-center text-center cursor-pointer transition-all group min-h-[75px]"
          >
            <div className="w-7 h-7 rounded-lg bg-white border border-emerald-200 flex items-center justify-center text-emerald-600 mb-1 group-hover:scale-110 transition-transform shadow-xs">
              <Camera className="w-4 h-4" />
            </div>
            <div className="text-[10px] font-bold text-slate-800 leading-tight">{t('take_photo_or_upload_leaf')}</div>
            <div className="text-[9px] font-semibold text-emerald-700 mt-0.5">{t('instant_ai_disease_detection')}</div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
            <button
              onClick={handleCapacitorCamera}
              className="flex items-center justify-center p-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold transition-all shadow-xs text-[10px] sm:text-xs gap-1"
            >
              <Camera className="w-3.5 h-3.5 text-white shrink-0" />
              <span className="truncate">{t('capture_image')}</span>
            </button>

            <button
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              className="flex items-center justify-center p-2 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-800 border border-slate-200/80 font-bold transition-all text-[10px] sm:text-xs gap-1"
            >
              <ImageIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span className="truncate">{t('upload_image')}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 animate-fadeIn">
          {/* Leaf Image Preview Frame */}
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border-2 border-emerald-500 shadow-inner bg-slate-900">
            <img
              src={selectedImage}
              alt="Crop preview"
              className="w-full h-full object-cover"
            />
            {isAnalyzing && (
              <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center text-white p-4 text-center">
                <Loader2 className="w-10 h-10 text-emerald-400 animate-spin mb-3" />
                <div className="font-bold text-base text-emerald-300">{t('analyzing_crop')}</div>
                <div className="text-xs text-slate-300 mt-1">{t('analyzing_sub')}</div>
              </div>
            )}
          </div>

          {/* Action Buttons: Analyze vs Retake */}
          {!isAnalyzing && (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleReset}
                className="py-3 px-4 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t('retake')}</span>
              </button>

              <button
                onClick={handleAnalyzeClick}
                className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all"
              >
                <span>{t('analyze_image')}</span>
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
