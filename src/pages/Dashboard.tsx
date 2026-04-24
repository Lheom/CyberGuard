import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db, storage } from '../firebase';
import { collection, query, where, onSnapshot, orderBy, addDoc, serverTimestamp, updateDoc, doc, increment, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Case, CaseStatus, UserProfile } from '../types';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, FileText, Clock, CheckCircle2, AlertCircle, ShieldAlert, User as UserIcon, Calendar, Info, BookOpen, ArrowRight, ShieldCheck, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { analyzeCase } from '../services/gemini';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { LiquidGlassCard } from '@/components/ui/liquid-glass';
import { cn } from '@/lib/utils';

import SidebarMenu from '../components/SidebarMenu';

const Dashboard: React.FC = () => {
  const { profile, isAdmin, isInvestigator, isCitizen } = useAuth();
  const [cases, setCases] = useState<Case[]>([]);
  const [totalCaseCount, setTotalCaseCount] = useState(0);
  const [globalResolvedCount, setGlobalResolvedCount] = useState(0);
  const [investigators, setInvestigators] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [investigatorFilter, setInvestigatorFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  // New Case Form State
  const [newCase, setNewCase] = useState({
    title: '',
    description: '',
    type: 'Financial Fraud',
  });
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);
  const [evidenceLink, setEvidenceLink] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;

    // Fetch total case count from metadata/stats for "General Dashboard" view
    const statsRef = doc(db, 'metadata', 'stats');
    const unsubscribeStats = onSnapshot(statsRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setTotalCaseCount(data.totalCases || 0);
        setGlobalResolvedCount(data.resolvedCases || 0);
      }
    }, (error) => {
      console.warn("Could not fetch global stats:", error);
    });

    // Fetch investigators for filtering
    if (isAdmin || isInvestigator) {
      const invQuery = query(collection(db, 'users'), where('role', '==', 'investigator'));
      onSnapshot(invQuery, (snapshot) => {
        setInvestigators(snapshot.docs.map(doc => doc.data() as UserProfile));
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'users');
      });
    }

    let q;
    if (isAdmin || isInvestigator) {
      q = query(collection(db, 'cases'), orderBy('createdAt', 'desc'));
    } else {
      q = query(collection(db, 'cases'), where('reporterUid', '==', profile.uid), orderBy('createdAt', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const casesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Case));
      setCases(casesData);
      setLoading(false);
    }, (error) => {
      // If permission denied, it might be because investigator is not verified
      if (error.code === 'permission-denied' && isInvestigator && !profile.isVerified) {
        setCases([]);
      } else {
        handleFirestoreError(error, OperationType.LIST, 'cases');
      }
      setLoading(false);
    });

    return () => {
      unsubscribeStats();
      unsubscribe();
    };
  }, [profile, isAdmin, isInvestigator]);

  const filteredCases = cases.filter(c => {
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'pending' && c.status === 'pending') ||
                         (statusFilter === 'active' && c.status !== 'closed' && c.status !== 'pending') ||
                         (statusFilter === 'closed' && c.status === 'closed') ||
                         (c.status === statusFilter);
    
    const matchesInvestigator = investigatorFilter === 'all' || c.assignedInvestigatorUid === investigatorFilter;
    
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         c.trackingId.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesInvestigator && matchesSearch;
  });

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setIsUploading(true);

    try {
      const trackingId = `DF-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
      
      let finalEvidenceUrls: string[] = [];
      if (evidenceLink) {
        finalEvidenceUrls.push(evidenceLink);
      }

      // Upload files
      for (const file of evidenceFiles) {
        if (file.size > 50 * 1024 * 1024) {
          toast.error(`File ${file.name} is too large. Max size is 50MB.`);
          continue;
        }
        
        const fileRef = ref(storage, `evidence/${profile.uid}/${trackingId}/${file.name}`);
        try {
          await uploadBytes(fileRef, file);
          const url = await getDownloadURL(fileRef);
          finalEvidenceUrls.push(url);
        } catch (uploadError) {
          console.error("File upload failed:", uploadError);
          toast.error(`Failed to upload ${file.name}`);
        }
      }

      const caseData = {
        title: newCase.title,
        description: newCase.description,
        category: newCase.type,
        reporterUid: profile.uid,
        status: 'pending' as CaseStatus,
        trackingId,
        evidenceUrls: finalEvidenceUrls,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      let docRef;
      try {
        docRef = await addDoc(collection(db, 'cases'), caseData);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'cases');
        setIsUploading(false);
        return;
      }
      
      // Add initial audit log
      try {
        await addDoc(collection(db, `cases/${docRef.id}/auditLogs`), {
          caseId: docRef.id,
          userUid: profile.uid,
          action: 'Case Created',
          details: `Case reported by citizen. Tracking ID: ${trackingId}`,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `cases/${docRef.id}/auditLogs`);
        setIsUploading(false);
        return;
      }

      // Update global stats
      try {
        await updateDoc(doc(db, 'metadata', 'stats'), {
          totalCases: increment(1)
        });
      } catch (error) {
        // If document doesn't exist, create it
        try {
          await setDoc(doc(db, 'metadata', 'stats'), { totalCases: 1, resolvedCases: 0 }, { merge: true });
        } catch (e) {
          console.error("Error updating global stats:", e);
        }
      }

      toast.success(`Case reported successfully! Tracking ID: ${trackingId}`);
      setIsNewCaseModalOpen(false);
      setNewCase({ title: '', description: '', type: 'Financial Fraud' });
      setEvidenceFiles([]);
      setEvidenceLink('');
      setAnalysis(null);
    } catch (error) {
      console.error("Error creating case:", error);
      toast.error("Failed to report case.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!newCase.description) {
      toast.error("Please provide a description first.");
      return;
    }
    setIsAnalyzing(true);
    const result = await analyzeCase(newCase.description);
    setAnalysis(result);
    setIsAnalyzing(false);
  };

  const getStatusBadge = (status: CaseStatus) => {
    switch (status) {
      case 'pending': return <Badge variant="outline" className="bg-yellow-500 text-white border-none px-3 py-1 shadow-sm">Pending</Badge>;
      case 'assigned': return <Badge variant="outline" className="bg-blue-600 text-white border-none px-3 py-1 shadow-sm">Assigned</Badge>;
      case 'investigating': return <Badge variant="outline" className="bg-purple-600 text-white border-none px-3 py-1 shadow-sm">Investigating</Badge>;
      case 'reviewing': return <Badge variant="outline" className="bg-orange-500 text-white border-none px-3 py-1 shadow-sm">Reviewing</Badge>;
      case 'closed': return <Badge variant="outline" className="bg-green-600 text-white border-none px-3 py-1 shadow-sm">Closed</Badge>;
    }
  };

  const getInvestigatorName = (uid?: string) => {
    if (!uid) return 'Unassigned';
    const inv = investigators.find(i => i.uid === uid);
    return inv ? inv.displayName : 'Unknown Investigator';
  };

  const CaseTable = ({ data }: { data: Case[] }) => (
    <LiquidGlassCard className="border-white/5 bg-black/20 overflow-hidden">
      <Table>
        <TableHeader className="bg-white/5">
          <TableRow className="hover:bg-transparent border-white/5">
            <TableHead className="w-[120px] text-white/50 font-medium">Tracking ID</TableHead>
            <TableHead className="text-white/50 font-medium">Case Title</TableHead>
            <TableHead className="text-white/50 font-medium">Status</TableHead>
            <TableHead className="text-white/50 font-medium">Investigator</TableHead>
            <TableHead className="text-right text-white/50 font-medium">Last Updated</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((c) => (
            <TableRow 
              key={c.id} 
              className="cursor-pointer hover:bg-white/5 transition-colors duration-200 border-white/5"
              onClick={() => navigate(`/case/${c.id}`)}
            >
              <TableCell className="font-mono text-xs text-primary font-bold">{c.trackingId}</TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span className="font-medium text-white/90">{c.title}</span>
                  <span className="text-xs text-white/40">{c.category}</span>
                </div>
              </TableCell>
              <TableCell>{getStatusBadge(c.status)}</TableCell>
              <TableCell>
                <div className="flex items-center gap-2 text-sm text-white/60">
                  <UserIcon className="w-3 h-3 text-primary/70" />
                  <span className="truncate max-w-[120px]">
                    {getInvestigatorName(c.assignedInvestigatorUid)}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex flex-col items-end text-white/60">
                  <div className="flex items-center gap-1 text-xs">
                    <Calendar className="w-3 h-3 text-primary/70" />
                    {new Date(c.updatedAt).toLocaleDateString()}
                  </div>
                  <span className="text-[10px] text-white/30">{new Date(c.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </LiquidGlassCard>
  );

  return (
    <TooltipProvider>
      <div className="max-w-7xl mx-auto w-full space-y-10 pb-20">
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-4xl font-bold tracking-tight text-white">Dashboard</h1>
              <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 capitalize px-3 py-0.5">
                {profile?.role || 'Citizen'}
              </Badge>
            </div>
            <p className="text-white/50 text-lg">Welcome back, {profile?.displayName}. Here is your secure overview.</p>
          </div>
          
          <div className="flex items-center gap-3">
            {isCitizen && (
              <Button onClick={() => setIsNewCaseModalOpen(true)} className="h-12 px-6 rounded-xl gap-2 shadow-lg shadow-primary/20">
                <Plus className="w-5 h-5" />
                Report New Case
              </Button>
            )}
            <Button variant="outline" className="h-12 px-6 rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-white" onClick={() => navigate('/awareness')}>
              <BookOpen className="w-5 h-5 mr-2" />
              Awareness Portal
            </Button>
          </div>
        </header>

        {/* Unverified Investigator Warning */}
        {isInvestigator && !profile?.isVerified && (
          <div className="p-6 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-start gap-4">
            <ShieldAlert className="w-6 h-6 text-orange-500 shrink-0" />
            <div>
              <h3 className="text-lg font-bold text-white">Awaiting Admin Verification</h3>
              <p className="text-white/60 text-sm">
                Your investigator account is currently pending verification. You can view the dashboard, but full access to case details and evidence will be restricted until an administrator verifies your ID proof.
              </p>
            </div>
          </div>
        )}

        {/* Admin Management Section */}
        {isAdmin && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Shield className="w-6 h-6 text-primary" />
              Admin Management
            </h2>
            <LiquidGlassCard className="p-6 border-white/5 bg-black/20">
              <h3 className="text-lg font-bold text-white mb-4">Pending Investigator Verifications</h3>
              <div className="space-y-4">
                {investigators.filter(i => !i.isVerified).length === 0 ? (
                  <p className="text-white/30 text-sm italic">No pending verifications.</p>
                ) : (
                  investigators.filter(i => !i.isVerified).map(inv => (
                    <div key={inv.uid} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                          {inv.displayName?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">{inv.displayName}</p>
                          <p className="text-xs text-white/40">{inv.agency} | ID: {inv.idProofUrl}</p>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        onClick={async () => {
                          try {
                            await updateDoc(doc(db, 'users', inv.uid), { isVerified: true });
                            toast.success(`Verified ${inv.displayName}`);
                          } catch (error) {
                            toast.error("Failed to verify investigator");
                          }
                        }}
                      >
                        Verify ID
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </LiquidGlassCard>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <LiquidGlassCard className="p-6 border-white/5 bg-black/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-white/30 uppercase tracking-wider">Global</span>
            </div>
            <div className="text-3xl font-bold text-white">{totalCaseCount}</div>
            <p className="text-sm text-white/40 mt-1">Total cases reported</p>
          </LiquidGlassCard>

          <LiquidGlassCard className="p-6 border-white/5 bg-black/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 rounded-lg bg-yellow-500/10 text-yellow-400">
                <Clock className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-white/30 uppercase tracking-wider">Active</span>
            </div>
            <div className="text-3xl font-bold text-white">{totalCaseCount - globalResolvedCount}</div>
            <p className="text-sm text-white/40 mt-1">System-wide active</p>
          </LiquidGlassCard>

          <LiquidGlassCard className="p-6 border-white/5 bg-black/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 rounded-lg bg-green-500/10 text-green-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-white/30 uppercase tracking-wider">Resolved</span>
            </div>
            <div className="text-3xl font-bold text-white">{globalResolvedCount}</div>
            <p className="text-sm text-white/40 mt-1">System-wide resolved</p>
          </LiquidGlassCard>

          <LiquidGlassCard className="p-6 border-white/5 bg-black/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-white/30 uppercase tracking-wider">Security</span>
            </div>
            <div className="text-3xl font-bold text-white">100%</div>
            <p className="text-sm text-white/40 mt-1">Integrity verified</p>
          </LiquidGlassCard>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Recent Cases</h2>
              <div className="flex items-center gap-2">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                  <Input 
                    placeholder="Search tracking ID..." 
                    className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/20 h-10 rounded-xl"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-20 w-full animate-pulse bg-white/5 rounded-2xl" />
                ))}
              </div>
            ) : filteredCases.length === 0 ? (
              <div className="text-center py-20 border border-white/5 rounded-[2rem] bg-black/20">
                <AlertCircle className="w-12 h-12 text-white/10 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white/70">No cases found</h3>
                <p className="text-white/30">Try adjusting your filters or search query.</p>
              </div>
            ) : (
              <CaseTable data={filteredCases.slice(0, 10)} />
            )}
          </div>

          <div className="space-y-8">
            {/* Citizen Guidance Section */}
            {isCitizen && (
              <LiquidGlassCard className="p-8 border-primary/20 bg-primary/5">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <Info className="w-5 h-5 text-primary" />
                  How it works
                </h3>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 font-bold text-sm">1</div>
                    <div>
                      <h4 className="font-bold text-white text-sm mb-1">Report Incident</h4>
                      <p className="text-white/50 text-xs leading-relaxed">Click 'Report New Case' and provide details. Our AI will help categorize it.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 font-bold text-sm">2</div>
                    <div>
                      <h4 className="font-bold text-white text-sm mb-1">Get Tracking ID</h4>
                      <p className="text-white/50 text-xs leading-relaxed">You'll receive a unique ID to track your case progress in real-time.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0 font-bold text-sm">3</div>
                    <div>
                      <h4 className="font-bold text-white text-sm mb-1">Investigation</h4>
                      <p className="text-white/50 text-xs leading-relaxed">An investigator will be assigned. You can view updates and upload evidence here.</p>
                    </div>
                  </div>
                </div>
                <Button variant="link" className="text-primary p-0 h-auto mt-6 text-sm font-bold group" onClick={() => navigate('/awareness')}>
                  Learn more about threats
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
              </LiquidGlassCard>
            )}

            {/* Trending Awareness */}
            <LiquidGlassCard className="p-8 border-white/5 bg-black/20">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-orange-400" />
                Trending Threats
              </h3>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer" onClick={() => navigate('/awareness')}>
                  <h4 className="font-bold text-white text-sm mb-1">WhatsApp Job Scams</h4>
                  <p className="text-white/40 text-xs">New wave of fraudulent job offers targeting students.</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer" onClick={() => navigate('/awareness')}>
                  <h4 className="font-bold text-white text-sm mb-1">MFS OTP Theft</h4>
                  <p className="text-white/40 text-xs">Protect your bKash/Nagad PIN from social engineering.</p>
                </div>
              </div>
            </LiquidGlassCard>
          </div>
        </div>
      </div>

      {/* New Case Modal */}
      {isNewCaseModalOpen && (
        <div className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-xl flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col bg-card border-white/10 shadow-2xl shadow-black/50">
            <CardHeader className="border-b border-white/5 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-bold text-white">Report New Cybercrime</CardTitle>
                  <CardDescription className="text-white/40">Provide detailed information about the incident for investigation.</CardDescription>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsNewCaseModalOpen(false)} className="text-white/40 hover:text-white">
                  <Plus className="w-6 h-6 rotate-45" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-8 space-y-8">
              <form id="new-case-form" onSubmit={handleCreateCase} className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="title" className="text-white/70 font-bold">Incident Title</Label>
                  <Input 
                    id="title" 
                    placeholder="e.g. Unauthorized Bank Transaction, Social Media Account Hack" 
                    required 
                    className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/20"
                    value={newCase.title}
                    onChange={e => setNewCase({...newCase, title: e.target.value})}
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="type" className="text-white/70 font-bold">Crime Category</Label>
                  <select 
                    id="type" 
                    className="w-full h-12 px-4 rounded-xl border border-white/10 bg-white/5 text-white focus:ring-2 focus:ring-primary/50 outline-none"
                    value={newCase.type}
                    onChange={e => setNewCase({...newCase, type: e.target.value})}
                  >
                    <option className="bg-card">Financial Fraud</option>
                    <option className="bg-card">Identity Theft</option>
                    <option className="bg-card">Cyber Harassment</option>
                    <option className="bg-card">Hacking/Intrusion</option>
                    <option className="bg-card">Social Media Scam</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="description" className="text-white/70 font-bold">Detailed Description</Label>
                  <textarea 
                    id="description" 
                    className="w-full min-h-[180px] p-4 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/20 focus:ring-2 focus:ring-primary/50 outline-none resize-none"
                    placeholder="Please describe the incident in detail. Include dates, platforms involved, and any specific messages or amounts..."
                    required
                    value={newCase.description}
                    onChange={e => setNewCase({...newCase, description: e.target.value})}
                  />
                </div>
                
                <div className="space-y-3 pt-4 border-t border-white/5">
                  <div className="flex items-center gap-2">
                    <Label className="text-white/70 font-bold">Add Your Evidence (Optional)</Label>
                    <Badge variant="outline" className="bg-white/5 text-xs">PDF, Video, Docs, etc.</Badge>
                  </div>
                  
                  <div className="grid gap-4 mt-2">
                    <div className="space-y-2">
                      <Label htmlFor="evidenceFiles" className="text-white/50 text-xs">Upload Files (Max 50MB per file)</Label>
                      <Input 
                        id="evidenceFiles" 
                        type="file" 
                        multiple 
                        ref={fileInputRef}
                        className="h-10 bg-white/5 border-white/10 text-white file:text-white file:border-0 file:bg-white/10 file:rounded-md file:mr-4 file:px-3 file:py-1 hover:file:bg-white/20"
                        onChange={(e) => {
                          if (e.target.files) {
                            setEvidenceFiles(Array.from(e.target.files));
                          }
                        }}
                      />
                      {evidenceFiles.length > 0 && (
                        <p className="text-xs text-primary">{evidenceFiles.length} file(s) selected.</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="evidenceLink" className="text-white/50 text-xs">Google Drive Link or External URL</Label>
                      <Input 
                        id="evidenceLink" 
                        placeholder="https://drive.google.com/..." 
                        className="h-10 bg-white/5 border-white/10 text-white placeholder:text-white/20"
                        value={evidenceLink}
                        onChange={e => setEvidenceLink(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </form>

              {analysis && (
                <div className="p-6 rounded-2xl bg-primary/5 border border-primary/20 animate-in fade-in slide-in-from-top-4 duration-500">
                  <div className="flex items-center gap-2 mb-3 text-primary">
                    <ShieldAlert className="w-5 h-5" />
                    <span className="font-bold">AI Forensic Analysis & Suggestions</span>
                  </div>
                  <div className="text-sm text-white/70 leading-relaxed space-y-2">
                    {analysis.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                  </div>
                </div>
              )}
            </CardContent>
            <div className="p-6 border-t border-white/5 flex flex-col sm:flex-row justify-between gap-4 bg-black/20">
              <Button variant="outline" onClick={() => setIsNewCaseModalOpen(false)} className="h-12 border-white/10 text-white hover:bg-white/5">
                Cancel
              </Button>
              <div className="flex gap-3">
                <Button 
                  variant="secondary" 
                  onClick={handleAnalyze} 
                  disabled={isAnalyzing || !newCase.description}
                  className="h-12 px-6 bg-white/10 hover:bg-white/20 text-white border-white/10"
                >
                  {isAnalyzing ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Analyzing...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Search className="w-4 h-4" />
                      AI Analysis
                    </div>
                  )}
                </Button>
                <Button 
                  type="submit" 
                  form="new-case-form" 
                  disabled={isUploading}
                  className="h-12 px-8 font-bold shadow-lg shadow-primary/20"
                >
                  {isUploading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Uploading & Submitting...
                    </div>
                  ) : (
                    'Submit Forensic Report'
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </TooltipProvider>
  );
};

export default Dashboard;
