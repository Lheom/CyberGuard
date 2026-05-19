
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
  
  try {
    const response = await fetch('/api/classify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ description }),
    });

    if (!response.ok) {
      throw new Error('Failed to classify');
    }

    return await response.json();
  } catch (error) {
    console.error("Gemini classification failed:", error);
    return { alternativeTypes: [], confidence: 0 };
  }
}
