import React, { useState, useEffect, useRef } from 'react';
import { ControlSettings, UserLocation, NotificationPreferences } from '../types';
import { LocationIcon, ClockIcon, SearchIcon } from './icons/Icons';
import ToggleSwitch from './ToggleSwitch';

interface ControlPanelProps {
  settings: ControlSettings;
  onUpdate: (newSettings: Partial<ControlSettings>) => void;
  onCalculateBlend: (plantTypes: string[]) => void;
  isAiLoading: boolean;
  location: UserLocation | null;
  onSetLocation: (location: UserLocation) => void;
  highlightedControls?: string[];
  notificationPreferences: NotificationPreferences;
  onUpdateNotificationPreferences: (newPreferences: NotificationPreferences) => void;
}

const plantOptions = ["Lettuce", "Tomato", "Spinach", "Basil", "Strawberry", "Kale", "Peppers", "Cucumber", "Mint", "Chives"];

const ControlPanel: React.FC<ControlPanelProps> = ({ 
    settings, 
    onUpdate, 
    onCalculateBlend, 
    isAiLoading, 
    location, 
    onSetLocation, 
    highlightedControls = [],
    notificationPreferences,
    onUpdateNotificationPreferences
}) => {
  const [localSettings, setLocalSettings] = useState(settings);
  const [selectedPlants, setSelectedPlants] = useState<string[]>(settings.plantTypes);
  const [locationMessage, setLocationMessage] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const timeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocalSettings(settings);
    setSelectedPlants(settings.plantTypes);
  }, [settings]);
  
  const getHighlightClass = (controlName: string) => {
    return highlightedControls.includes(controlName) ? 'bg-emerald-50 rounded-lg' : '';
  };

  const handleManualPumpToggle = () => {
    onUpdate({ manualPump: settings.manualPump === 'ON' ? 'OFF' : 'ON' });
  };
  
  const handlePlantSelectionChange = (plant: string) => {
    setSelectedPlants(prev => 
      prev.includes(plant) ? prev.filter(p => p !== plant) : [...prev, plant]
    );
  };

  const handleCalculateClick = () => {
    onCalculateBlend(selectedPlants);
  };
  
  const handleLocationClick = () => {
    setLocationMessage('Fetching location...');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          onSetLocation({ latitude, longitude });
          setLocationMessage(`Location captured!`);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLocationMessage('Could not get location. Please enable permissions.');
        }
      );
    } else {
      setLocationMessage('Geolocation is not supported by your browser.');
    }
  };
  
  const handleAddTime = () => {
    const newTime = timeInputRef.current?.value;
    if (newTime && !settings.pumpSchedule.includes(newTime)) {
        const newSchedule = [...settings.pumpSchedule, newTime].sort();
        onUpdate({ pumpSchedule: newSchedule });
    }
  };

  const handleRemoveTime = (timeToRemove: string) => {
    const newSchedule = settings.pumpSchedule.filter(t => t !== timeToRemove);
    onUpdate({ pumpSchedule: newSchedule });
  };
  
  const handleNotificationToggle = (key: keyof NotificationPreferences) => {
      onUpdateNotificationPreferences({
          ...notificationPreferences,
          [key]: !notificationPreferences[key]
      });
  };

  const filteredPlants = plantOptions.filter(plant =>
    plant.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">System Controls</h2>
      
      {/* Location Services */}
      <div>
        <label className="block text-sm font-medium text-slate-600 mb-1">Location Services</label>
        <button 
          onClick={handleLocationClick}
          className="w-full flex items-center justify-center space-x-2 py-2 px-4 rounded-md font-semibold transition-colors bg-sky-100 text-sky-700 hover:bg-sky-200"
        >
          <LocationIcon />
          <span>Add My Location</span>
        </button>
        <p className="text-xs text-slate-400 mt-1">
          {location ? `Lat: ${location.latitude.toFixed(2)}, Lon: ${location.longitude.toFixed(2)}` : locationMessage || 'Provide location for better plant recommendations.'}
        </p>
      </div>

      {/* Plant Profile Selector */}
      <div className="pt-4 border-t border-slate-200">
        <label className="block text-sm font-medium text-slate-600 mb-2">Plant Profiles</label>
        <div className="relative mb-3">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <SearchIcon />
            </span>
            <input
                type="text"
                placeholder="Search plants..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
        </div>
        <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto pr-2">
            {filteredPlants.length > 0 ? (
                filteredPlants.map(plant => (
                <label key={plant} className="flex items-center space-x-2 text-sm">
                    <input 
                    type="checkbox" 
                    checked={selectedPlants.includes(plant)}
                    onChange={() => handlePlantSelectionChange(plant)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>{plant}</span>
                </label>
                ))
            ) : (
                <p className="col-span-2 text-sm text-slate-500 text-center">No plants found.</p>
            )}
        </div>
        <button
            onClick={handleCalculateClick}
            disabled={isAiLoading || selectedPlants.length === 0}
            className="w-full mt-3 py-2 px-4 rounded-md font-semibold transition-colors bg-emerald-500 text-white hover:bg-emerald-600 disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
            <span>Calculate Optimal Mix</span>
            {isAiLoading && <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>}
        </button>
      </div>

      {/* Manual Pump Control */}
      <div className="pt-4 border-t border-slate-200">
        <label className="block text-sm font-medium text-slate-600 mb-2">Manual Pump Control</label>
        <button 
          onClick={handleManualPumpToggle}
          className={`w-full py-2 px-4 rounded-md font-semibold transition-colors ${
            settings.manualPump === 'ON' 
            ? 'bg-emerald-500 text-white hover:bg-emerald-600' 
            : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
          }`}
        >
          {settings.manualPump === 'ON' ? 'Pump is ON (Click to turn OFF)' : 'Pump is OFF (Click to turn ON)'}
        </button>
      </div>
      
       {/* Notification Preferences */}
      <div className="pt-4 border-t border-slate-200 space-y-3">
        <label className="block text-sm font-medium text-slate-600">Notification Preferences</label>
        <ToggleSwitch 
            label="Low Water Level"
            enabled={notificationPreferences.lowWater}
            onChange={() => handleNotificationToggle('lowWater')}
        />
        <ToggleSwitch 
            label="Abnormal Temperature"
            enabled={notificationPreferences.abnormalTemp}
            onChange={() => handleNotificationToggle('abnormalTemp')}
        />
        <ToggleSwitch 
            label="Abnormal TDS"
            enabled={notificationPreferences.abnormalTDS}
            onChange={() => handleNotificationToggle('abnormalTDS')}
        />
      </div>


      {/* Target TDS */}
      <div className={`transition-all duration-300 p-2 -m-2 pt-4 border-t border-slate-200 ${getHighlightClass('targetTDS')}`}>
        <label htmlFor="target-tds" className="block text-sm font-medium text-slate-600">Target TDS: <span className="font-bold text-emerald-600">{localSettings.targetTDS} ppm</span></label>
        <input
          id="target-tds"
          type="range"
          min="500"
          max="2000"
          step="50"
          value={localSettings.targetTDS}
          onChange={(e) => setLocalSettings(prev => ({ ...prev, targetTDS: Number(e.target.value) }))}
          onMouseUp={(e) => onUpdate({ targetTDS: Number((e.target as HTMLInputElement).value) })}
          onTouchEnd={(e) => onUpdate({ targetTDS: Number((e.target as HTMLInputElement).value) })}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
        />
      </div>

      {/* Nutrient Mix Ratio */}
      <div className={`transition-all duration-300 p-2 -m-2 ${getHighlightClass('nutrientRatio')}`}>
        <label htmlFor="nutrient-ratio" className="block text-sm font-medium text-slate-600">
          Nutrient Mix: <span className="font-bold text-emerald-600">{localSettings.nutrientRatio.a}% A / {localSettings.nutrientRatio.b}% B</span>
        </label>
        <input
          id="nutrient-ratio"
          type="range"
          min="0"
          max="100"
          step="1"
          value={localSettings.nutrientRatio.a}
          onChange={(e) => {
            const a = Number(e.target.value);
            setLocalSettings(prev => ({ ...prev, nutrientRatio: { a, b: 100 - a } }));
          }}
          onMouseUp={(e) => {
            const a = Number((e.target as HTMLInputElement).value);
            onUpdate({ nutrientRatio: { a, b: 100 - a } });
          }}
          onTouchEnd={(e) => {
            const a = Number((e.target as HTMLInputElement).value);
            onUpdate({ nutrientRatio: { a, b: 100 - a } });
          }}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
        />
      </div>

      {/* Pump Cycle */}
      <div className={`space-y-4 pt-4 border-t border-slate-200 transition-all duration-300 p-2 -m-2 ${getHighlightClass('pumpCycle')}`}>
         <p className="text-sm font-medium text-slate-600">Pump Cycle (Auto Mode)</p>
         
         {/* Mode Toggle */}
         <div className="flex items-center justify-center p-1 bg-slate-200 rounded-lg">
            <button 
                onClick={() => onUpdate({ pumpMode: 'INTERVAL' })} 
                disabled={settings.manualPump === 'ON'}
                className={`w-1/2 py-1 text-sm font-semibold rounded-md transition-colors ${settings.pumpMode === 'INTERVAL' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:bg-slate-300'}`}
            >Interval</button>
            <button 
                onClick={() => onUpdate({ pumpMode: 'SCHEDULED' })} 
                disabled={settings.manualPump === 'ON'}
                className={`w-1/2 py-1 text-sm font-semibold rounded-md transition-colors ${settings.pumpMode === 'SCHEDULED' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:bg-slate-300'}`}
            >Schedule</button>
         </div>

        {/* Dynamic Controls based on Mode */}
        {settings.pumpMode === 'INTERVAL' && (
             <div>
              <label htmlFor="pump-interval" className="block text-xs text-slate-500">Run every: <span className="font-bold text-emerald-600">{localSettings.pumpCycle.interval} min</span></label>
              <input
                id="pump-interval"
                type="range" min="1" max="120" step="1"
                value={localSettings.pumpCycle.interval}
                onChange={(e) => setLocalSettings(prev => ({ ...prev, pumpCycle: {...prev.pumpCycle, interval: Number(e.target.value)} }))}
                onMouseUp={(e) => onUpdate({ pumpCycle: { ...localSettings.pumpCycle, interval: Number((e.target as HTMLInputElement).value) } })}
                onTouchEnd={(e) => onUpdate({ pumpCycle: { ...localSettings.pumpCycle, interval: Number((e.target as HTMLInputElement).value) } })}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                disabled={settings.manualPump === 'ON'}
              />
            </div>
        )}
        
        {settings.pumpMode === 'SCHEDULED' && (
            <div className='space-y-2'>
                {settings.pumpSchedule.length > 0 ? (
                     <div className='grid grid-cols-3 gap-2'>
                        {settings.pumpSchedule.map(time => (
                            <div key={time} className="flex items-center justify-between bg-slate-100 rounded-md px-2 py-1 text-sm">
                                <span className='font-mono text-slate-600'>{time}</span>
                                <button onClick={() => handleRemoveTime(time)} className='text-slate-400 hover:text-red-500'>&times;</button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className='text-xs text-center text-slate-400 py-2'>No scheduled times. Add one below.</p>
                )}
               
                <div className='flex items-center space-x-2'>
                    <input type="time" ref={timeInputRef} className='w-full text-sm border-slate-300 rounded-md focus:ring-emerald-500 focus:border-emerald-500' disabled={settings.manualPump === 'ON'}/>
                    <button onClick={handleAddTime} className='px-3 py-2 bg-emerald-500 text-white rounded-md hover:bg-emerald-600 text-sm font-semibold' disabled={settings.manualPump === 'ON'}>Add</button>
                </div>
            </div>
        )}

        <div>
          <label htmlFor="pump-duration" className="block text-xs text-slate-500">Run for: <span className="font-bold text-emerald-600">{localSettings.pumpCycle.duration} sec</span></label>
          <input
            id="pump-duration"
            type="range" min="5" max="120" step="5"
            value={localSettings.pumpCycle.duration}
            onChange={(e) => setLocalSettings(prev => ({ ...prev, pumpCycle: {...prev.pumpCycle, duration: Number(e.target.value)} }))}
            onMouseUp={(e) => onUpdate({ pumpCycle: { ...localSettings.pumpCycle, duration: Number((e.target as HTMLInputElement).value) } })}
            onTouchEnd={(e) => onUpdate({ pumpCycle: { ...localSettings.pumpCycle, duration: Number((e.target as HTMLInputElement).value) } })}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            disabled={settings.manualPump === 'ON'}
          />
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;