import { useState, useEffect, useRef } from 'react';
import { SensorData, ControlSettings } from '../types';

// This hook manages a SIMULATED data connection for real-time data.
// It mimics a WebSocket connection to allow for UI development without a live backend.
export function useHydroponicsData(controlSettings: ControlSettings, enabled: boolean) {
  const [sensorData, setSensorData] = useState<SensorData>({
    temperature: 23.5,
    tds: 1100,
    waterLevel: 85,
    pumpStatus: 'OFF',
  });
  const [isConnected, setIsConnected] = useState(false);
  const dataIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    // If the hook is disabled (e.g., user is logged out), disconnect and clean up.
    if (!enabled) {
      setIsConnected(false);
      if (dataIntervalRef.current) {
        clearInterval(dataIntervalRef.current);
        dataIntervalRef.current = null;
      }
      return;
    }

    // Simulate the connection delay.
    const connectTimeout = setTimeout(() => {
      console.log('Mock WebSocket connection established.');
      setIsConnected(true);
    }, 1500);

    // Start generating simulated data once 'connected'.
    dataIntervalRef.current = window.setInterval(() => {
      setSensorData(prevData => {
        // Simulate temperature fluctuating around a baseline.
        const newTemp = parseFloat((prevData.temperature + (Math.random() - 0.5) * 0.2).toFixed(1));

        // Simulate TDS drifting towards the target setting.
        const drift = (controlSettings.targetTDS - prevData.tds) * 0.1;
        const randomFluctuation = (Math.random() - 0.5) * 10;
        const newTds = Math.round(prevData.tds + drift + randomFluctuation);
        
        // Simulate a slow drop in water level.
        const newWaterLevel = Math.max(0, parseFloat((prevData.waterLevel - Math.random() * 0.1).toFixed(1)));

        return {
          ...prevData,
          temperature: newTemp,
          tds: newTds,
          waterLevel: newWaterLevel,
        };
      });
    }, 2000); // Update data every 2 seconds.

    // Cleanup function to run when the component unmounts or 'enabled' changes.
    return () => {
      clearTimeout(connectTimeout);
      if (dataIntervalRef.current) {
        console.log("Cleaning up mock data interval.");
        clearInterval(dataIntervalRef.current);
        dataIntervalRef.current = null;
      }
    };
  }, [enabled]); // This effect only runs when the 'enabled' status changes.

  // This effect simulates the app sending control settings to the hardware.
  // It makes the UI instantly responsive to user actions.
  useEffect(() => {
    if (!enabled) return;

    console.log("Simulating send of new control settings:", controlSettings);

    // The most direct feedback is the pump status. We update it immediately.
    setSensorData(prevData => ({
      ...prevData,
      pumpStatus: controlSettings.manualPump,
    }));

  }, [controlSettings, enabled]);

  return { sensorData, isConnected };
}
