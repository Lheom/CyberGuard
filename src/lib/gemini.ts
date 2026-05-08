import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  console.error('Missing VITE_GEMINI_API_KEY environment variable.');
}

const genAI = new GoogleGenerativeAI(apiKey ?? '');

export const geminiFlash = genAI.getGenerativeModel({ 
  model: 'gemini-2.5-flash',
});

export const geminiFlashLite = genAI.getGenerativeModel({ 
  model: 'gemini-2.5-flash-lite-preview-06-17',
});
