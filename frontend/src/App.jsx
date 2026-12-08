import React, { useState } from 'react';
import { LanguageProvider } from './i18n/LanguageContext';
import OnboardingScreen from './screens/OnboardingScreen';
import HomeScreen from './screens/HomeScreen';
import DiseaseResultScreen from './screens/DiseaseResultScreen';
import ChatScreen from './screens/ChatScreen';

function AppContent() {
  // Always default to onboarding (Screen 1) on initial load so the visual story is presented
  const [currentScreen, setCurrentScreen] = useState('onboarding');

  const [activeResult, setActiveResult] = useState(null);
  const [activeImage, setActiveImage] = useState(null);
  const [chatContext, setChatContext] = useState(null);

  const handleCompleteOnboarding = () => {
    localStorage.setItem('agrimitra_onboarded', 'true');
    setCurrentScreen('home');
  };

  const handleSelectScanResult = (result, imagePreview) => {
    setActiveResult(result);
    setActiveImage(imagePreview);
    setCurrentScreen('result');
  };

  const handleOpenChat = (contextData = null) => {
    setChatContext(contextData);
    setCurrentScreen('chat');
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Centered Responsive Container with Smooth Native Vertical Scroll */}
      <div className="w-full max-w-md md:max-w-lg mx-auto min-h-screen bg-[#F8FAF8] relative flex flex-col">
        <div className="flex-1 flex flex-col w-full min-h-screen">
          {currentScreen === 'onboarding' && (
            <OnboardingScreen onCompleteOnboarding={handleCompleteOnboarding} />
          )}

          {currentScreen === 'home' && (
            <HomeScreen
              onSelectScanResult={handleSelectScanResult}
              onOpenChat={handleOpenChat}
            />
          )}

          {currentScreen === 'result' && (
            <DiseaseResultScreen
              resultData={activeResult}
              imagePreview={activeImage}
              onBack={() => setCurrentScreen('home')}
              onOpenChatWithContext={handleOpenChat}
            />
          )}

          {currentScreen === 'chat' && (
            <ChatScreen
              onBack={() => setCurrentScreen('home')}
              initialContext={chatContext}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
