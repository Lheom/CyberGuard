import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { AuditLog, UserRole } from '../types/index';

export interface AuditLogPayload {
  action: AuditLog['action'];
  targetEntity: string;
  targetEntityType: AuditLog['targetEntityType'];
  previousState?: Record<string, any> | null;
  newState?: Record<string, any> | null;
  performedBy?: {
    uid: string;
    email: string;
    role: UserRole;
    displayName: string;
  };
}

/**
 * Client-side utility to write isolated, immutable audit logs to Firestore.
 * Always sets the standard Firestore server timestamp on creation.
 */
export async function createAuditLog(payload: AuditLogPayload): Promise<void> {
  try {
    const user = auth.currentUser;
    
    // Fallback performedBy from authenticated context if not supplied
    const performedBy = payload.performedBy || {
      uid: user?.uid || 'system',
      email: user?.email || 'system@cyberguard.gov.bd',
      role: 'citizen' as UserRole, // fallback
      displayName: user?.displayName || 'Citizen/System'
    };

    const docData = {
      action: payload.action,
      performedBy,
      targetEntity: payload.targetEntity,
      targetEntityType: payload.targetEntityType,
      previousState: payload.previousState || null,
      newState: payload.newState || null,
      timestamp: serverTimestamp()
    };

    await addDoc(collection(db, 'auditLogs'), docData);
    console.log(`[AuditClient] Audit log registered successfully for action: ${payload.action}`);
  } catch (err) {
    console.error('[AuditClient] Failed to register audit log:', err);
  }
}
