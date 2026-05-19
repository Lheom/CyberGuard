import { FirebaseError } from 'firebase/app';

export function handleFirestoreError(error: any, context: string): never {
  const fbError = error as FirebaseError;
  const errorDetails = {
    code: fbError.code,
    message: fbError.message,
    context,
    timestamp: new Date().toISOString(),
    path: (error as any).path || 'unknown'
  };

  console.error(`[Firestore Error] ${context}:`, JSON.stringify(errorDetails, null, 2));
  
  // Re-throw to be caught by UI or global handlers
  throw error;
}
