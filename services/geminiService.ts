import { GoogleGenAI, Type } from '@google/genai';
import type { GeneratedFile } from '../types';
import { GEMINI_PROMPT } from '../constants';

export const generateCode = async (description: string): Promise<GeneratedFile[]> => {
  if (!process.env.API_KEY) {
    throw new Error('Gemini API key is not configured in environment variables.');
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: GEMINI_PROMPT(description),
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            fileName: {
              type: Type.STRING,
            },
            language: {
              type: Type.STRING,
            },
            code: {
              type: Type.STRING,
            },
          },
          required: ['fileName', 'language', 'code'],
        },
      },
      temperature: 0.2,
    },
  });
  
  const jsonString = response.text.trim();
  try {
    // Gemini can sometimes return the JSON wrapped in markdown, so we strip it.
    const sanitizedJsonString = jsonString.replace(/^```json\s*/, '').replace(/```$/, '');
    const generatedFiles = JSON.parse(sanitizedJsonString);
    return generatedFiles as GeneratedFile[];
  } catch (e) {
    console.error("Failed to parse Gemini's JSON response:", jsonString);
    throw new Error("Received an invalid format from the AI. Please check the model's output.");
  }
};