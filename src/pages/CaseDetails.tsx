import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db, storage } from '../firebase';
import { doc, getDoc, collection, query, onSnapshot, orderBy, updateDoc, addDoc, increment, where, serverTimestamp, arrayUnion } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Case, Evidence, AuditLog, CaseStatus } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  Shield, 
  FileUp, 
  History as HistoryIcon, 
  Info, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  User as UserIcon, 
  MessageSquare, 
  Send 
} from 'lucide-react';
import { toast } from 'sonner';
import { computeSHA256 } from '../lib/crypto';
import { LiquidGlassCard } from '@/components/ui/liquid-glass';

interface PrivateNote {
  id: string;
  authorUid: string;
  authorName: string;
  content: string;
  createdAt: string;
}

const CaseDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { profile, isAdmin, isInvestigator } = useAuth();
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [privateNotes, setPrivateNotes] = useState<PrivateNote[]>([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id || !profile) return;

    const caseRef = doc(db, 'cases', id);
    const unsubscribeCase = onSnapshot(caseRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        // Check if investigator is verified
        if (isInvestigator && !profile.isVerified && data.citizenUid !== profile.uid) {
          toast.error("Investigator verification required to view this case.");
          navigate('/dashboard');
          return;
        }
        setCaseData({ id: doc.id, ...data } as Case);
      } else {
        toast.error("Case not found");
        navigate('/dashboard');
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `cases/${id}`);
      setLoading(false);
    });

    const evidenceQuery = query(collection(db, `cases/${id}/evidence`), orderBy('createdAt', 'desc'));
    const unsubscribeEvidence = onSnapshot(evidenceQuery, (snapshot) => {
      setEvidence(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Evidence)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `cases/${id}/evidence`);
    });

    // Audit logs from root collection
    const auditQuery = query(
      collection(db, 'auditLogs'), 
      where('caseRawId', '==', id),
      orderBy('timestamp', 'desc')
    );
    const unsubscribeAudit = onSnapshot(auditQuery, (snapshot) => {
      setAuditLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));
    }, (error) => {
      console.warn("Audit logs fetch failed:", error);
    });

    // Fetch private notes for investigators and admins
    let unsubscribeNotes = () => {};
    if (isAdmin || isInvestigator) {
      const notesQuery = query(collection(db, `cases/${id}/privateNotes`), orderBy('createdAt', 'desc'));
      unsubscribeNotes = onSnapshot(notesQuery, (snapshot) => {
        setPrivateNotes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PrivateNote)));
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, `cases/${id}/privateNotes`);
      });
    }

    return () => {
      unsubscribeCase();
      unsubscribeEvidence();
      unsubscribeAudit();
      unsubscribeNotes();
    };
  }, [id, profile, navigate, isAdmin, isInvestigator]);

  const handleStatusUpdate = async (newStatus: string) => {
    if (!caseData || !profile) return;
    try {
      const updateData: any = {
        status: newStatus,
        updatedAt: serverTimestamp(),
        statusHistory: arrayUnion({
          status: newStatus,
          changedBy: profile.uid,
          changedByRole: profile.role,
          reason: `Status changed to ${newStatus}`,
          timestamp: new Date().toISOString()
        })
      };

      // If assigning to self
      if (newStatus === 'Under Investigation' && !caseData.assignedInvestigatorUid) {
        updateData.assignedInvestigatorUid = profile.uid;
        updateData.assignedInvestigatorName = profile.displayName;
      }

      try {
        await updateDoc(doc(db, 'cases', caseData.id), updateData);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `cases/${caseData.id}`);
        return;
      }

      try {
        await addDoc(collection(db, 'auditLogs'), {
          action: 'STATUS_CHANGED',
          performedBy: {
            uid: profile.uid,
            email: profile.email || '',
            role: profile.role,
            displayName: profile.displayName || ''
          },
          targetEntity: caseData.caseId,
          targetEntityType: 'case',
          previousState: { status: caseData.status },
          newState: { status: newStatus },
          timestamp: serverTimestamp(),
        });
      } catch (error) {
         console.warn("Audit log creation failed:", error);
      }

      // Update global stats if case is Closed
      if (newStatus === 'Closed' && caseData.status !== 'Closed') {
        try {
          await updateDoc(doc(db, 'metadata', 'stats'), {
            resolvedCases: increment(1)
          });
        } catch (error) {
          console.error("Error updating global stats:", error);
        }
      }

      // NOTIFICATIONS 
      try {
        const { createNotification } = await import('../lib/notifications');
        const citizenUid = caseData.citizenUid;
        
        if (citizenUid) {
          await createNotification(citizenUid, {
            type: 'case_update',
            title: 'Case Status Updated',
            message: `Your case status has been updated to: ${newStatus}`,
            caseId: caseData.id
          });
        }

        if (newStatus === 'Under Investigation' && profile.uid) {
          await createNotification(profile.uid, {
            type: 'case_assigned',
            title: 'Case Assigned',
            message: `Case ${caseData.id} has been assigned to you.`,
            caseId: caseData.id
          });
        }
      } catch (err) {
        console.error("Notification error:", err);
      }

      toast.success(`Status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status.");
    }
  };

  const handleAddPrivateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || !caseData || !profile) return;

    setIsAddingNote(true);
    try {
      await updateDoc(doc(db, 'cases', caseData.id), {
        investigationLog: arrayUnion({
          note: newNote.trim(),
          investigatorUid: profile.uid,
          investigatorName: profile.displayName,
          timestamp: serverTimestamp()
        })
      });

      try {
        await addDoc(collection(db, 'auditLogs'), {
          caseId: caseData.caseId,
          caseRawId: caseData.id,
          actor: profile.displayName || profile.uid,
          actorUid: profile.uid,
          action: 'ADD_NOTE',
          details: `Investigator added a private note.`,
          timestamp: serverTimestamp(),
        });
      } catch (error) {
        console.warn("Audit log creation failed:", error);
      }

      setNewNote('');
      toast.success("Private note added");
    } catch (error) {
      console.error("Error adding note:", error);
      toast.error("Failed to add note.");
    } finally {
      setIsAddingNote(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !caseData || !profile) return;

    setIsUploading(true);
    try {
      // 1. Compute physical SHA-256 hash client-side before storage upload
      let calculatedHash = '';
      try {
        calculatedHash = await computeSHA256(file);
      } catch (hashErr) {
        console.error('Failed to compute hash client-side', hashErr);
        calculatedHash = `FALLBACK:${Date.now()}`;
      }

      const storageRef = ref(storage, `evidence/${caseData.caseId}/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);

      const newEvidence = {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        downloadURL: url,
        storagePath: storageRef.fullPath,
        hash: calculatedHash,
        sha256Hash: calculatedHash,
        integrityStatus: 'Pending',
        hashStatus: 'pending',
        uploadedAt: new Date().toISOString(),
        uploaderUid: profile.uid
      };

      // Update case document array
      await updateDoc(doc(db, 'cases', caseData.id), {
        evidenceFiles: arrayUnion(newEvidence)
      });

      // Write to Cases/{id}/evidence subcollection
      try {
        await addDoc(collection(db, `cases/${caseData.id}/evidence`), {
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          storageUrl: url,
          uploadedBy: profile.uid,
          uploadedAt: serverTimestamp(),
          sha256Hash: calculatedHash,
          hashStatus: 'pending',
          hashVerifiedAt: null,
          aiSummary: ''
        });
      } catch (evSubErr) {
        console.error("Failed to write to evidence subcollection:", evSubErr);
      }

      try {
        await addDoc(collection(db, 'auditLogs'), {
          caseId: caseData.caseId,
          caseRawId: caseData.id,
          actor: profile.displayName || profile.uid,
          actorUid: profile.uid,
          action: 'EVIDENCE_UPLOADED',
          details: `File: ${file.name} (Hash: ${calculatedHash})`,
          timestamp: serverTimestamp(),
        });
      } catch (error) {
         console.warn("Audit log creation failed:", error);
      }

      toast.success("Evidence uploaded successfully");
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Failed to upload evidence.");
    } finally {
      setIsUploading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Submitted': return <Badge variant="outline" className="bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1 shadow-sm">Submitted</Badge>;
      case 'Routed': return <Badge variant="outline" className="bg-blue-100 text-blue-700 border border-blue-200 px-3 py-1 shadow-sm">Routed</Badge>;
      case 'Under Investigation': return <Badge variant="outline" className="bg-yellow-100 text-yellow-700 border border-yellow-200 px-3 py-1 shadow-sm">Under Investigation</Badge>;
      case 'Evidence Requested': return <Badge variant="outline" className="bg-orange-100 text-orange-700 border border-orange-200 px-3 py-1 shadow-sm">Evidence Requested</Badge>;
      case 'Pending Closure': return <Badge variant="outline" className="bg-purple-100 text-purple-700 border border-purple-200 px-3 py-1 shadow-sm">Pending Closure</Badge>;
      case 'Closed': return <Badge variant="outline" className="bg-green-100 text-green-700 border border-green-200 px-3 py-1 shadow-sm">Closed</Badge>;
      case 'Archived': return <Badge variant="outline" className="bg-gray-200 text-gray-600 border border-gray-300 px-3 py-1 shadow-sm">Archived</Badge>;
      default: return <Badge variant="outline" className="bg-slate-500 text-white border-none px-3 py-1 shadow-sm">{status}</Badge>;
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  if (!caseData) return null;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/dashboard')}>
            <HistoryIcon className="w-4 h-4 rotate-180" />
          </Button>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight">{caseData.crimeType}</h1>
            <Badge variant="outline" className="font-mono">{caseData.caseId}</Badge>
          </div>
          <p className="text-muted-foreground">
            Reported on {caseData.createdAt?.seconds ? new Date(caseData.createdAt.seconds * 1000).toLocaleDateString() : new Date(caseData.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {(isAdmin || isInvestigator) && (
            <div className="flex gap-2">
              {caseData.status === 'Routed' && (
                <AlertDialog>
                  <AlertDialogTrigger>
                    <Button>
                      <UserIcon className="w-4 h-4 mr-2" />
                      Assign to Me
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Assign Case to Yourself?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to be assigned to this case? This will mark you as the lead investigator.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleStatusUpdate('Under Investigation')}>
                        Confirm Assignment
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
              {caseData.status === 'Under Investigation' && (
                <div className="flex gap-2">
                  <Button onClick={() => handleStatusUpdate('Evidence Requested')} className="font-bold">Request Evidence</Button>
                  <Button onClick={() => handleStatusUpdate('Pending Closure')} className="bg-purple-600 hover:bg-purple-700 text-white font-bold">Request Closure</Button>
                </div>
              )}
              {caseData.status === 'Evidence Requested' && (
                <Button onClick={() => handleStatusUpdate('Under Investigation')} className="font-bold">Resume Investigation</Button>
              )}
              {caseData.status === 'Pending Closure' && isAdmin && (
                <div className="flex gap-2">
                  <Button onClick={() => handleStatusUpdate('Closed')} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold">Approve Closure (Close Case)</Button>
                  <Button onClick={() => handleStatusUpdate('Under Investigation')} variant="destructive" className="font-bold">Reject & Resume</Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <LiquidGlassCard className="p-6 border-white/10 bg-black/40">
            <div className="flex items-center gap-2 mb-6">
              <Info className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold text-white">Case Details</h2>
            </div>
            <div className="space-y-4">
              <div>
                <Label className="text-white/50">Crime Type</Label>
                <p className="font-medium text-white">{caseData.crimeType}</p>
              </div>
              <div>
                <Label className="text-white/50">Severity</Label>
                <div className="mt-1">
                  <Badge variant="outline" className={cn(
                    "border-none",
                    caseData.severity === 'High' ? "bg-rose-500/20 text-rose-500" :
                    caseData.severity === 'Medium' ? "bg-amber-500/20 text-amber-500" :
                    "bg-emerald-500/20 text-emerald-500"
                  )}>
                    {caseData.severity}
                  </Badge>
                </div>
              </div>
              <div>
                <Label className="text-white/50">Description</Label>
                <p className="leading-relaxed text-white/80 whitespace-pre-wrap">{caseData.description}</p>
              </div>
              
              {caseData.assignedAgency && (
                <div>
                  <Label className="text-white/50">Assigned Agency</Label>
                  <p className="font-medium text-white">{caseData.assignedAgency}</p>
                </div>
              )}

              <Separator className="bg-white/10" />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-white/50">Current Status</Label>
                  <div className="mt-1">
                    {getStatusBadge(caseData.status)}
                  </div>
                </div>
                <div>
                  <Label className="text-white/50">Last Updated</Label>
                  <p className="mt-1 text-white/80">
                    {caseData.updatedAt?.seconds ? new Date(caseData.updatedAt.seconds * 1000).toLocaleString() : new Date(caseData.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </LiquidGlassCard>

          {(isAdmin || isInvestigator) && (
            <LiquidGlassCard className="p-6 border-white/10 bg-black/40">
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-1">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold text-white">Private Investigator Notes</h2>
                </div>
                <p className="text-sm text-white/50">Confidential notes visible only to authorized personnel.</p>
              </div>
              <div className="space-y-6">
                <form onSubmit={handleAddPrivateNote} className="flex gap-2">
                  <Input 
                    placeholder="Add a private note..." 
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    disabled={isAddingNote}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30"
                  />
                  <Button type="submit" size="icon" disabled={isAddingNote || !newNote.trim()}>
                    <Send className="w-4 h-4" />
                  </Button>
                </form>

                <div className="space-y-4">
                  {!caseData.investigationLog || caseData.investigationLog.length === 0 ? (
                    <p className="text-center py-4 text-sm text-white/30 italic">No notes yet.</p>
                  ) : (
                    caseData.investigationLog.map((note: any, idx: number) => (
                      <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-xs font-bold text-primary">{note.investigatorName}</span>
                          <span className="text-[10px] text-white/40">
                             {note.timestamp?.seconds ? new Date(note.timestamp.seconds * 1000).toLocaleString() : note.timestamp ? new Date(note.timestamp).toLocaleString() : 'Just now'}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-white/80">{note.note}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </LiquidGlassCard>
          )}

          <LiquidGlassCard className="p-6 border-white/10 bg-black/40">
            <div className="flex flex-row items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold text-white">Digital Evidence</h2>
              </div>
              {(isAdmin || isInvestigator) && (
                <div className="relative">
                  <Input 
                    type="file" 
                    className="hidden" 
                    id="evidence-upload" 
                    onChange={handleFileUpload}
                    disabled={isUploading}
                  />
                  <label 
                    htmlFor="evidence-upload" 
                    className={cn(
                      buttonVariants({ variant: "secondary", size: "sm" }), 
                      "cursor-pointer gap-2 bg-white/10 hover:bg-white/20 text-white border-white/10",
                      isUploading && "opacity-50 pointer-events-none"
                    )}
                  >
                    <FileUp className="w-4 h-4" />
                    {isUploading ? "Uploading..." : "Upload Evidence"}
                  </label>
                </div>
              )}
            </div>
            <div>
              {!caseData.evidenceFiles || caseData.evidenceFiles.length === 0 ? (
                <div className="text-center py-10 text-white/30">
                  No evidence uploaded yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {caseData.evidenceFiles.map((e: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-white/5">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/20">
                          <FileUp className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-white">{e.fileName}</p>
                          <p className="text-xs text-white/40 font-mono">
                            {e.hash} • {e.integrityStatus}
                          </p>
                        </div>
                      </div>
                      <a 
                        href={e.downloadURL} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "text-white/70 hover:text-white hover:bg-white/10")}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </LiquidGlassCard>
        </div>

        <div className="space-y-8">
          <LiquidGlassCard className="h-[600px] p-6 border-white/10 bg-black/40">
            <div className="flex flex-col h-full">
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-1">
                  <HistoryIcon className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-bold text-white">Audit Trail</h2>
                </div>
                <p className="text-sm text-white/50">Immutable record of all case activities.</p>
              </div>
              <div className="flex-1 overflow-hidden">
                <ScrollArea className="h-full pr-4">
                  <div className="space-y-6 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px before:bg-white/10">
                    {auditLogs.map((log) => (
                      <div key={log.id} className="relative pl-8">
                        <div className="absolute left-0 top-1 w-4 h-4 rounded-full bg-black border-2 border-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]" />
                        <div className="flex flex-col gap-1">
                          <p className="font-bold text-sm text-white">{log.action}</p>
                          <p className="text-xs text-white/60">{log.details}</p>
                          <p className="text-[10px] text-white/40">
                            {log.timestamp?.seconds ? new Date(log.timestamp.seconds * 1000).toLocaleString() : log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Just now'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </LiquidGlassCard>
        </div>
      </div>
    </div>
  );
};

export default CaseDetails;
