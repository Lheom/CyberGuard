import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const analyzeCase = async (description: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following cybercrime description and suggest:
1. Likely crime category (e.g., Financial Fraud, Identity Theft, Cyber Harassment, etc.)
2. Immediate steps for the victim to take.
3. Potential evidence to collect.

Description: ${description}`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Analysis unavailable at this time.";
  }
};
