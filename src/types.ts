export type UserRole = 'citizen' | 'investigator' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  agency?: string;
  badgeId?: string;
  accessLevel?: number;
  idProofUrl?: string;
  isVerified?: boolean;
  phoneNumber?: string;
  is2FAEnabled?: boolean;
  activeCases?: number;
  closedCases?: number;
  specializations?: string[];
  createdAt: any;
  lastActive: any;
  status?: string;        // "Active" | "Pending" | "Suspended"
  statusReason?: string;
  mfaEnabled?: boolean;
  mfaPhone?: string;
  phone?: string;
  division?: string;
  district?: string;
  nid?: string;
  designation?: string;
  department?: string;
  language?: string;
}

export type CaseStatus = 'pending' | 'assigned' | 'investigating' | 'reviewing' | 'resolved' | 'closed';

export interface Case {
  id: string;      // Formatted tracking ID (e.g., CF-2026-1001) or Firestore ID
  rawId: string;   // Always the Firestore document ID
  caseId: string;  // Explicit formatted tracking ID
  citizenUid: string;
  citizenName: string;
  crimeType: string;
  description: string;
  status: string;
  severity: string;
  assignedAgency?: string;
  assignedInvestigatorUid?: string;
  assignedInvestigatorName?: string;
  evidenceFiles?: any[];
  investigationLog?: {
    timestamp: any;
    actor: string;
    status?: string;
    note?: string;
  }[];
  routingDecision?: {
    confidenceScore: number;
    decisionType: string;
    routedAt: any;
    suggestedAgency: string;
    ruleTriggered?: string;
    processingTimeMs?: number;
  };
  createdAt: any;
  updatedAt: any;
}

export interface Evidence {
  id: string;
  caseId: string;
  uploaderUid: string;
  fileName: string;
  fileType: string;
  fileUrl: string;
  hash: string;
  metadata?: any;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  caseId: string;
  userUid: string;
  action: string;
  details: string;
  timestamp: any;
  signature?: string;
}

export interface Notification {
  id: string;
  userUid: string;
  message: string;
  read: boolean;
  createdAt: string;
}
