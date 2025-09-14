import { GoogleGenAI, Type } from '@google/genai';
import type { GeneratedFile } from '../types';
import { GEMINI_PROMPT } from '../constants';

export const generateCode = async (description: string, apiKey: string): Promise<GeneratedFile[]> => {
  if (!apiKey) {
    throw new Error('Gemini API key is not provided.');
  }
  const ai = new GoogleGenAI({ apiKey });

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
    const generatedFiles = JSON.parse(jsonString);
    return generatedFiles as GeneratedFile[];
  } catch (e) {
    console.error("Failed to parse Gemini's JSON response:", jsonString);
    throw new Error("Received an invalid format from the AI. Please try again.");
  }
};
