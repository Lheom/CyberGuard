export type UserRole = 'citizen' | 'investigator' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  agency?: string;
  idProofUrl?: string;
  isVerified?: boolean;
  phoneNumber?: string;
  is2FAEnabled?: boolean;
  createdAt: string;
}

export type CaseStatus = 'pending' | 'assigned' | 'investigating' | 'reviewing' | 'resolved' | 'closed';

export interface Case {
  id: string;
  trackingId: string;
  reporterUid: string;
  title: string;
  description: string;
  category: string;
  status: CaseStatus;
  assignedInvestigatorUid?: string;
  evidenceUrls?: string[];
  createdAt: string;
  updatedAt: string;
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
  timestamp: string;
  signature?: string;
}

export interface Notification {
  id: string;
  userUid: string;
  message: string;
  read: boolean;
  createdAt: string;
}
