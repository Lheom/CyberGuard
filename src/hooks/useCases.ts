// REQUIRED FIRESTORE INDEX:
// Collection: cases
// Fields: assignedInvestigatorUid (Ascending), createdAt (Descending)
// Create at: Firebase Console → Firestore → Indexes → Add Index
// If the query fails with a Firestore index error in the console, 
// the console error will contain a direct link to create it automatically.

import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, where, QueryConstraint } from 'firebase/firestore';
import { db } from '../firebase';
import { Case } from '../types';

export function useCases(showUnassignedOnly: boolean) {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];

    if (showUnassignedOnly) {
      // In Firestore, null and missing are different. 
      // Based on Dashboard.tsx implementation, unassigned cases didn't have assignedInvestigatorUid set or were null.
      // The prompt says: where('assignedInvestigatorUid', '==', null)
      constraints.push(where('assignedInvestigatorUid', '==', null));
    }

    const q = query(collection(db, 'cases'), ...constraints);

    const unsub = onSnapshot(q,
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Case[];
        setCases(data);
        setLoading(false);
      },
      (err) => {
        console.error('Cases fetch error:', err);
        // Special handling for missing index error
        if (err.message.includes('index')) {
          setError('A Firestore index is required for this view. Check the console for the creation link.');
        } else {
          setError('Failed to load cases. Please refresh.');
        }
        setLoading(false);
      }
    );

    return () => unsub();
  }, [showUnassignedOnly]);

  return { cases, loading, error };
}
