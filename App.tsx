import React, { useState, useCallback, useEffect } from 'react';
import { SensorData, ControlSettings, ChatMessage, PlantProfile, UserLocation, AuthDetails, NotificationPreferences } from './types';
import { useHydroponicsData } from './hooks/useHydroponicsData';
import SensorDashboard from './components/SensorDashboard';
import ControlPanel from './components/ControlPanel';
import Chatbot from './components/Chatbot';
import { getAiGuidance, getBlendedProfile } from './services/geminiService';
import LoginView from './components/LoginView';
import { LogoutIcon } from './components/icons/Icons';

const Header = ({ onLogout, isConnected }: { onLogout: () => void; isConnected: boolean }) => (
  <header className="bg-white shadow-sm sticky top-0 z-10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
          <path d="M17.721 3.854A.75.75 0 0017 3H3a.75.75 0 00-.721.854l1.406 8.435a.75.75 0 00.721.661h1.545a.75.75 0 000-1.5H5.06l-1.054-6.326h11.988l-1.054 6.326h-.895a.75.75 0 000 1.5h1.545a.75.75 0 00.721-.661L17.721 3.854z" />
          <path fillRule="evenodd" d="M3.75 13a.75.75 0 000 1.5h12.5a.75.75 0 000-1.5H3.75zM8 15.5a.75.75 0 01.75-.75h2.5a.75.75 0 010 1.5H8.75a.75.75 0 01-.75-.75z" clipRule="evenodd" />
        </svg>
        <h1 className="text-2xl font-bold text-slate-800">AURIKAA Hydroponics</h1>
      </div>
       <div className="flex items-center space-x-4">
        <div className={`flex items-center space-x-2 text-sm font-semibold transition-colors ${isConnected ? 'text-emerald-600' : 'text-amber-600'}`}>
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></div>
            <span>{isConnected ? 'STM32 Connected' : 'Connecting...'}</span>
        </div>
         <button 
          onClick={onLogout}
          className="flex items-center space-x-2 text-sm text-slate-500 hover:text-red-600 transition-colors"
          aria-label="Logout"
         >
           <LogoutIcon />
           <span>Logout</span>
         </button>
       </div>
    </div>
  </header>
);

const initialNotificationPreferences: NotificationPreferences = {
  lowWater: true,
  abnormalTemp: true,
  abnormalTDS: false,
};

const getInitialNotificationState = (): NotificationPreferences => {
    try {
        const item = window.localStorage.getItem('notificationPreferences');
        return item ? JSON.parse(item) : initialNotificationPreferences;
    } catch (error) {
        console.error("Could not parse notification preferences from localStorage", error);
        return initialNotificationPreferences;
    }
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [controlSettings, setControlSettings] = useState<ControlSettings>({
    targetTDS: 1100,
    pumpCycle: { interval: 60, duration: 30 },
    pumpMode: 'INTERVAL',
    pumpSchedule: ['08:00', '12:00', '18:00'],
    manualPump: 'OFF',
    nutrientRatio: { a: 50, b: 50 },
    plantTypes: ['Lettuce'],
  });
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [highlightedControls, setHighlightedControls] = useState<string[]>([]);
  const [notificationPreferences, setNotificationPreferences] = useState<NotificationPreferences>(getInitialNotificationState);


  const { sensorData, isConnected } = useHydroponicsData(controlSettings, isAuthenticated);
  
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { role: 'model', content: "Hello! I'm AURIKAA AI GrowBuddy. How can I help you with your hydroponics system today?" }
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleAuth = (details: AuthDetails) => {
    // In a real app, you would send this to your backend for validation/creation.
    if (details.mode === 'signup') {
      console.log(`Signing up new user: ${details.name} with email ${details.email}`);
    } else {
      console.log(`Signing in user: ${details.email}`);
    }
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  const handleUpdateControls = (newSettings: Partial<ControlSettings>) => {
    setControlSettings(prev => ({ ...prev, ...newSettings }));
  };
  
  const handleUpdateNotificationPreferences = (newPreferences: NotificationPreferences) => {
      setNotificationPreferences(newPreferences);
      try {
          window.localStorage.setItem('notificationPreferences', JSON.stringify(newPreferences));
      } catch (error) {
          console.error("Failed to save notification preferences to localStorage", error);
      }
  };

  const handleCalculateBlend = async (plantTypes: string[]) => {
    if (plantTypes.length === 0) {
      setChatHistory(prev => [...prev, { role: 'model', content: `Please select at least one plant to calculate a profile.` }]);
      return;
    }
    setIsAiLoading(true);
    const plantList = plantTypes.join(', ');
    setChatHistory(prev => [...prev, { role: 'model', content: `Calculating a blended profile for ${plantList}...` }]);
    try {
      const profile: PlantProfile = await getBlendedProfile(plantTypes);
      const newControls: Partial<ControlSettings> = {
        targetTDS: profile.targetTDS,
        nutrientRatio: profile.nutrientRatio,
        plantTypes: plantTypes,
      };
      if (profile.pumpCycle) {
        newControls.pumpCycle = profile.pumpCycle;
        newControls.pumpMode = 'INTERVAL'; // Switch back to interval mode when AI sets a new cycle
      }
      handleUpdateControls(newControls);

      let confirmation = `Success! I've updated the system controls. New Target TDS: ${profile.targetTDS}ppm. Nutrient Mix: ${profile.nutrientRatio.a}/${profile.nutrientRatio.b}.`;
      if (profile.pumpCycle) {
        confirmation += ` Pump Cycle: Every ${profile.pumpCycle.interval} mins for ${profile.pumpCycle.duration} secs.`;
      }
      setChatHistory(prev => [...prev, { role: 'model', content: confirmation }]);

      // Highlight the controls that were changed
      const highlights = ['targetTDS', 'nutrientRatio'];
      if(profile.pumpCycle) highlights.push('pumpCycle');
      setHighlightedControls(highlights);
      setTimeout(() => setHighlightedControls([]), 2000); // Highlight for 2 seconds

    } catch (error) {
      console.error("Failed to fetch blended plant profile:", error);
      setChatHistory(prev => [...prev, { role: 'model', content: `Sorry, I couldn't create a blended profile for your selection. Please try again.` }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSendMessage = useCallback(async (message: string) => {
    setIsAiLoading(true);
    const newHistory: ChatMessage[] = [...chatHistory, { role: 'user', content: message }];
    setChatHistory(newHistory);

    try {
      const aiResponse = await getAiGuidance(message, sensorData, controlSettings, userLocation);
      setChatHistory([...newHistory, { role: 'model', content: aiResponse }]);
    } catch (error) {
      console.error("Failed to get AI guidance:", error);
      setChatHistory([...newHistory, { role: 'model', content: "Sorry, I'm having trouble connecting. Please try again." }]);
    } finally {
      setIsAiLoading(false);
    }
  }, [chatHistory, sensorData, controlSettings, userLocation]);

  if (!isAuthenticated) {
    return <LoginView onAuth={handleAuth} />;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <Header onLogout={handleLogout} isConnected={isConnected} />
      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-3">
            <SensorDashboard sensorData={sensorData} />
          </div>
          <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-md space-y-6">
            <ControlPanel 
              settings={controlSettings} 
              onUpdate={handleUpdateControls}
              onCalculateBlend={handleCalculateBlend}
              isAiLoading={isAiLoading}
              location={userLocation}
              onSetLocation={setUserLocation}
              highlightedControls={highlightedControls}
              notificationPreferences={notificationPreferences}
              onUpdateNotificationPreferences={handleUpdateNotificationPreferences}
            />
          </div>
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-md">
            <Chatbot 
              history={chatHistory}
              onSendMessage={handleSendMessage}
              isLoading={isAiLoading}
            />
          </div>
        </div>
      </main>
    </div>
  );
}