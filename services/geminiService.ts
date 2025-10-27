import { GoogleGenAI, Type } from "@google/genai";
import { SensorData, PlantProfile, ControlSettings, UserLocation } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export async function getAiGuidance(
    message: string, 
    sensorData: SensorData, 
    controlSettings: ControlSettings, 
    location: UserLocation | null
): Promise<string> {
  const model = 'gemini-2.5-flash';

  let locationInfo = "User location is not provided.";
  if (location) {
      locationInfo = `The user is located at latitude ${location.latitude} and longitude ${location.longitude}. Use this to infer the local climate and provide location-specific advice, especially for questions about which plants to grow.`
  }
  
  let pumpInfo = '';
  if (controlSettings.manualPump === 'ON') {
      pumpInfo = 'Pump is in Manual ON mode.'
  } else if (controlSettings.pumpMode === 'SCHEDULED') {
      pumpInfo = `Pump Mode: Scheduled. It runs for ${controlSettings.pumpCycle.duration} seconds at these times: ${controlSettings.pumpSchedule.join(', ')}.`
  } else {
      pumpInfo = `Pump Mode: Interval. It runs every ${controlSettings.pumpCycle.interval} minutes for ${controlSettings.pumpCycle.duration} seconds.`
  }

  const systemInstruction = `You are AURIKAA AI GrowBuddy, an expert hydroponics assistant integrated into a smart control app. 
    Your goal is to provide personalized, concise, and helpful advice based on the system's real-time data and settings. Be friendly and encouraging.

    The system automatically doses nutrients A and B based on the user-defined ratio to maintain the target TDS.
    
    ${locationInfo}

    Here is the current system status:
    - Plants being grown: ${controlSettings.plantTypes.join(', ')}
    - Target TDS: ${controlSettings.targetTDS} ppm
    - Nutrient Mix Ratio: ${controlSettings.nutrientRatio.a}% A / ${controlSettings.nutrientRatio.b}% B
    - Pump Status (from sensors): ${sensorData.pumpStatus}
    - ${pumpInfo}
    
    Current sensor readings:
    - Temperature: ${sensorData.temperature}°C
    - TDS: ${sensorData.tds} ppm
    - Water Level: ${sensorData.waterLevel}%`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: message,
      config: {
        systemInstruction: systemInstruction,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error generating content from Gemini:", error);
    throw new Error("Failed to communicate with AI service.");
  }
}

export async function getBlendedProfile(plantNames: string[]): Promise<PlantProfile> {
  const model = 'gemini-2.5-flash';

  const prompt = `Calculate a blended, optimal hydroponic growing profile suitable for growing all of the following plants together: ${plantNames.join(', ')}. 
  Provide a safe, averaged target TDS, a balanced nutrient mix ratio (A:B), an optimal pump cycle (interval in minutes, duration in seconds), and a temperature range (min/max) that accommodates all listed plants. Respond in a valid JSON format only.`;
  
  const plantProfileSchema = {
    type: Type.OBJECT,
    properties: {
      targetTDS: { type: Type.INTEGER, description: "A balanced target Total Dissolved Solids in ppm for all plants." },
      temperature: {
        type: Type.OBJECT,
        properties: {
          min: { type: Type.NUMBER, description: "Minimum safe temperature in Celsius." },
          max: { type: Type.NUMBER, description: "Maximum safe temperature in Celsius." },
        },
        required: ["min", "max"],
      },
      nutrientRatio: {
        type: Type.OBJECT,
        properties: {
          a: { type: Type.INTEGER, description: "Part A of nutrient mix ratio." },
          b: { type: Type.INTEGER, description: "Part B of nutrient mix ratio." },
        },
        required: ["a", "b"],
      },
      pumpCycle: {
        type: Type.OBJECT,
        properties: {
          interval: { type: Type.INTEGER, description: "Optimal interval in minutes between pump runs." },
          duration: { type: Type.INTEGER, description: "Optimal duration in seconds for each pump run." },
        },
        required: ["interval", "duration"],
      }
    },
    required: ["targetTDS", "temperature", "nutrientRatio", "pumpCycle"],
  };

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: plantProfileSchema,
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as PlantProfile;

  } catch (error) {
    console.error("Error fetching blended plant profile from Gemini:", error);
    throw new Error("Failed to fetch blended plant profile.");
  }
}