import { GoogleGenAI, Type } from "@google/genai";
import { GameCardData, LevelConfig } from "../types";
import { FALLBACK_LEVEL_CARDS } from "../constants";

export const generateLevelData = async (levelConfig: LevelConfig): Promise<GameCardData[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("No API Key found. Using fallback level.");
    return FALLBACK_LEVEL_CARDS; // Fallback for demo if no key
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Create a level for a 'Reigns' style swipe game.
    Theme: "${levelConfig.theme}".
    Level Name: "${levelConfig.name}".
    Number of cards: ${levelConfig.cardCount}.
    Language: Russian.
    
    The last card MUST be a Boss.
    
    Structure logic:
    - 'left' choice usually is risky or spends resource.
    - 'right' choice usually is safe or greedy.
    - Vary the effects.
    - Effects should be integers. Negative means loss, positive means gain.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              imageKeyword: { type: Type.STRING, description: "A short english keyword for an image search (e.g. 'forest', 'wolf')" },
              isBoss: { type: Type.BOOLEAN },
              left: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  effect: {
                    type: Type.OBJECT,
                    properties: {
                      hp: { type: Type.INTEGER },
                      gold: { type: Type.INTEGER },
                      xp: { type: Type.INTEGER }
                    }
                  }
                },
                required: ["text", "effect"]
              },
              right: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  effect: {
                    type: Type.OBJECT,
                    properties: {
                      hp: { type: Type.INTEGER },
                      gold: { type: Type.INTEGER },
                      xp: { type: Type.INTEGER }
                    }
                  }
                },
                required: ["text", "effect"]
              }
            },
            required: ["id", "title", "description", "imageKeyword", "left", "right"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    const data = JSON.parse(text) as GameCardData[];
    return data;
  } catch (error) {
    console.error("Gemini generation failed:", error);
    return FALLBACK_LEVEL_CARDS;
  }
};