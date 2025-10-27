

export interface SensorData {
  temperature: number;
  tds: number;
  waterLevel: number;
  pumpStatus: 'ON' | 'OFF';
}

export interface PumpCycle {
  interval: number; // minutes
  duration: number; // seconds
}

export interface ControlSettings {
  targetTDS: number;
  pumpCycle: PumpCycle;
  pumpMode: 'INTERVAL' | 'SCHEDULED';
  pumpSchedule: string[]; // e.g., ['08:00', '12:00', '18:00']
  manualPump: 'ON' | 'OFF';
  nutrientRatio: {
    a: number;
    b: number;
  };
  plantTypes: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface PlantProfile {
  targetTDS: number;
  temperature: {
    min: number;
    max: number;
  };
  nutrientRatio: {
    a: number;
    b: number;
  };
  pumpCycle?: PumpCycle;
}

export interface UserLocation {
    latitude: number;
    longitude: number;
}

export interface AuthDetails {
  mode: 'signin' | 'signup';
  email: string;
  pass: string;
  name?: string;
}

export interface NotificationPreferences {
    lowWater: boolean;
    abnormalTemp: boolean;
    abnormalTDS: boolean;
}