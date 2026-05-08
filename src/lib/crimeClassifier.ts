import { geminiFlash } from './gemini';

export interface ClassificationResult {
  primaryType?: string;
  confidence?: number;
  alternativeTypes?: string[];
  severity?: 'High' | 'Medium' | 'Low';
  reasoning?: string;
  isMinorVictimLikely?: boolean;
  urgencyFlag?: boolean;
}

export async function classifyCrimeDescription(description: string): Promise<ClassificationResult> {
  if (description.trim().length < 30) return { alternativeTypes: [], confidence: 0 };
  
  const prompt = `You are an expert in Bangladesh cybercrime law and digital forensics. 
Analyse this incident description and classify it.

Description: "${description}"

Respond ONLY with a valid JSON object in this exact format, no other text:
{
  "primaryType": "one of: Financial Fraud | Harassment/Threats | Identity Theft | Hacking | CSAM | SIM Swap | Mobile Banking Fraud | Other",
  "confidence": number between 0 and 100,
  "alternativeTypes": ["up to 2 other possible types from the same list"],
  "severity": "High | Medium | Low",
  "reasoning": "one sentence explaining why, in plain English",
  "isMinorVictimLikely": boolean,
  "urgencyFlag": boolean
}`;

  try {
    const result = await geminiFlash.generateContent(prompt);
    const text = result.response.text().trim();
    const clean = text.replace(/\`\`\`json|\`\`\`/g, '').trim();
    return JSON.parse(clean) as ClassificationResult;
  } catch (error) {
    console.error("Gemini classification failed:", error);
    return { alternativeTypes: [], confidence: 0 };
  }
}
