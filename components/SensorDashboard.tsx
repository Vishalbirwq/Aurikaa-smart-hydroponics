
import React from 'react';
import { SensorData } from '../types';
import SensorCard from './SensorCard';
import { TemperatureIcon, TdsIcon, WaterLevelIcon, PumpIcon } from './icons/Icons';

interface SensorDashboardProps {
  sensorData: SensorData;
}

const SensorDashboard: React.FC<SensorDashboardProps> = ({ sensorData }) => {
  const getWaterLevelColor = (level: number) => {
    if (level < 20) return 'red';
    if (level < 50) return 'yellow';
    return 'blue';
  };
  
  const getTdsColor = (tds: number) => {
    if (tds < 800 || tds > 1500) return 'yellow';
    return 'green';
  };

  const getTempColor = (temp: number) => {
    if (temp < 18 || temp > 28) return 'yellow';
    return 'green';
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <SensorCard 
        icon={<TemperatureIcon />} 
        label="Temperature" 
        value={`${sensorData.temperature}`} 
        unit="°C"
        color={getTempColor(sensorData.temperature)}
      />
      <SensorCard 
        icon={<TdsIcon />} 
        label="TDS" 
        value={`${sensorData.tds}`} 
        unit="ppm"
        color={getTdsColor(sensorData.tds)}
      />
      <SensorCard 
        icon={<WaterLevelIcon />} 
        label="Water Level" 
        value={`${sensorData.waterLevel}`} 
        unit="%"
        color={getWaterLevelColor(sensorData.waterLevel)}
      />
      <SensorCard 
        icon={<PumpIcon />} 
        label="Pump Status" 
        value={sensorData.pumpStatus}
        color={sensorData.pumpStatus === 'ON' ? 'green' : 'slate'}
      />
    </div>
  );
};

export default SensorDashboard;
