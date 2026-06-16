import React, { useState, useEffect } from 'react';
import { 
  Bell, Search, Briefcase, LayoutDashboard, Shield, Clock, Users, Activity, 
  LogOut, ChevronRight, ShieldAlert, FileText, MessageSquare, CheckCircle2, 
  AlertCircle, Download, Share2, TrendingUp, Award, Eye, Plus, Send, 
  MoreVertical, Check, Filter, Zap, Info, FileSearch, ExternalLink, Lock, Unlock, Hash, ShieldCheck, Quote, ChevronDown, User, Globe, Settings, X, Sparkles
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { collection, onSnapshot, query, where, orderBy, doc, updateDoc, arrayUnion, addDoc, serverTimestamp, getDoc, getDocs } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line, Cell, AreaChart, Area
} from 'recharts';
import { toast } from 'sonner';
import { computeSHA256 } from '../lib/crypto';
import CaseRoutingSystem from '../components/CaseRoutingSystem';
import { createAuditLog } from '../services/audit';

// --- TOAST NOTIFICATION ---
const GlobalToast = ({ message, onClear }: { message: string; onClear: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClear, 3000);
    return () => clearTimeout(timer);
  }, [onClear]);
  return (
    <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} className="fixed bottom-6 right-6 z-[100] bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700">
      <CheckCircle2 className="w-5 h-5 text-teal-400" />
      <span className="text-sm font-bold tracking-tight">{message}</span>
    </motion.div>
  );
};

interface InvestigatorDashboardProps {
  initialPage?: string;
}

const InvestigatorDashboard: React.FC<InvestigatorDashboardProps> = ({ initialPage }) => {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState(
    initialPage === 'Profile' ? 'Profile' : 
    initialPage === 'Reports' ? 'Reports' : 'My Cases'
  );
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [cases, setCases] = useState<any[]>([]);
  const navigate = useNavigate();
  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, 'cases'), where('assignedInvestigatorUid', '==', auth.currentUser.uid));
    const unsub = onSnapshot(q, snap => {
      const arr: any[] = [];
      snap.forEach(doc => {
        const data = doc.data();
        arr.push({
          rawId: doc.id,
          id: data.caseId || doc.id,
          type: data.crimeType || 'Unknown',
          complainant: data.citizenName || 'Unknown',
          days: data.createdAt ? Math.floor((Date.now() - data.createdAt.seconds * 1000)/(1000*60*60*24)) : 0,
          priority: data.severity || 'Medium',
          status: data.status || 'Pending',
          description: data.description || 'No description provided.',
          raw: data,
        });
      });
      setCases(arr);
    });
    return () => unsub();
  }, []);

  const showToast = (msg: string) => toast.success(msg);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const menuItems = [
    { id: 'My Cases', icon: LayoutDashboard, badge: cases.filter(c => c.status === 'new').length },
    { id: 'Case Workbench', icon: Briefcase },
    { id: 'Evidence Locker', icon: Shield },
    { id: 'Reports', icon: FileText },
    { id: 'Activity Log', icon: Clock },
    { id: 'Collaboration', icon: Users },
    { id: 'My Performance', icon: Activity },
    { id: 'Profile', icon: User },
  ];

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-800 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[260px] bg-slate-900 flex flex-col flex-shrink-0 z-20 shadow-xl">
        <div 
          onClick={() => setActiveTab('Overview')}
          className="p-6 flex flex-col gap-1 border-b border-slate-800 bg-slate-900 cursor-pointer hover:bg-slate-800 transition-all"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-teal-400" />
            <h1 className="text-white font-black text-xl tracking-tighter">CyberGuard</h1>
          </div>
          <span className="text-[10px] text-teal-400 font-black uppercase tracking-[0.2em] leading-none">Investigator Portal</span>
        </div>
        
        <nav className="flex-1 py-6 space-y-1 overflow-y-auto scrollbar-hide">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (item.id === 'Case Workbench' && !selectedCaseId) setSelectedCaseId(cases[0].id);
              }}
              className={`w-full flex items-center justify-between px-6 py-3.5 text-xs transition-all group ${
                activeTab === item.id 
                ? 'bg-slate-800 text-teal-400 border-r-4 border-teal-500' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`w-4 h-4 transition-transform ${activeTab === item.id ? 'text-teal-400' : ''}`} />
                <span className="font-bold tracking-tight uppercase tracking-widest">{item.id}</span>
              </div>
              {item.badge && activeTab !== item.id && (
                <span className="bg-teal-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">{item.badge}</span>
              )}
            </button>
          ))}
        </nav>
        
        <div className="p-6 border-t border-slate-800 space-y-4">
          <div className="bg-slate-800 p-3 rounded-2xl flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-teal-900 flex items-center justify-center text-teal-500 font-black border border-teal-800">
               {profile?.displayName?.charAt(0) || 'I'}
             </div>
             <div className="overflow-hidden">
                <p className="text-[11px] font-black text-white truncate leading-tight">{profile?.displayName || 'Investigator'}</p>
                <div className="flex items-center gap-2">
                  <p className="text-[9px] font-bold text-teal-500 truncate opacity-60">{profile?.badgeId || 'INV-0000'}</p>
                  <span className="text-[8px] bg-teal-500/20 text-teal-400 px-1.5 py-0.5 rounded font-black">LVL {profile?.accessLevel || 1}</span>
                </div>
             </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-slate-400 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all w-full px-2 py-2">
            <LogOut className="w-3.5 h-3.5 rotate-180" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0 z-10 shadow-sm font-sans">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-teal-600 rounded-xl text-white shadow-lg">
              <Activity className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black text-slate-800 tracking-tighter uppercase tracking-widest">
              Portal
            </h2>
          </div>
          
          <div className="flex items-center gap-6">
            <button className="relative p-2.5 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-2xl transition-all tooltip-trigger" title="Notifications">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-orange-500 rounded-full ring-4 ring-white"></span>
            </button>
            <button onClick={() => navigate('/awareness')} className="p-2 text-slate-400 hover:text-teal-600 transition-colors tooltip-trigger" title="Cyber Awareness">
              <Globe className="w-5 h-5" />
            </button>
            <button className="p-2 text-slate-400 hover:text-teal-600 transition-colors tooltip-trigger" title="Settings">
              <Settings className="w-5 h-5" />
            </button>
            <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-rose-600 transition-colors tooltip-trigger" title="Log Out">
              <LogOut className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-2xl bg-teal-600 flex items-center justify-center text-white font-black shadow-lg shadow-teal-100 ml-2">
              {profile?.displayName?.charAt(0) || 'I'}
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-auto bg-slate-50/50 p-8 scrollbar-hide relative">
          <div className="max-w-[1400px] mx-auto h-full">
             <AnimatePresence mode="wait">
               {activeTab === 'My Cases' && (
                 <motion.div key="mycases" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                   <MyCasesView 
                     cases={cases} 
                     setCases={setCases} 
                     onOpenCase={(id) => { setSelectedCaseId(id); setActiveTab('Case Workbench'); }} 
                     showToast={showToast}
                   />
                 </motion.div>
               )}
               {activeTab === 'Case Workbench' && (
                 <motion.div key="workbench" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
                   <CaseWorkbenchView cases={cases} setCases={setCases} selectedId={selectedCaseId} 
                     setSelectedId={setSelectedCaseId} 
                     showToast={showToast}
                   />
                 </motion.div>
               )}
               {activeTab === 'Evidence Locker' && <EvidenceLockerView showToast={showToast} />}
               {activeTab === 'Reports' && <InvestigatorReportsView />}
               {activeTab === 'Activity Log' && <ActivityLogView />}
               {activeTab === 'Collaboration' && <CollaborationView />}
               {activeTab === 'My Performance' && <PerformanceView />}
               {activeTab === 'Profile' && <InvestigatorProfileView />}
             </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
};

// --- COMPONENTS ---

const MyCasesView = ({ cases, onOpenCase, showToast }: any) => {
  const { profile } = useAuth();
  const columns = [
    { id: 'Under Investigation', label: 'In Progress', color: 'bg-blue-600' },
    { id: 'action_required', label: 'Action Required', color: 'bg-orange-600' },
    { id: 'Internal Review', label: 'Review', color: 'bg-indigo-600' },
    { id: 'Escalated', label: 'Escalated', color: 'bg-red-600' },
    { id: 'Resolved', label: 'Resolved', color: 'bg-emerald-600' },
  ];

  const stats = {
    active: cases.filter((c: any) => c.status !== 'Resolved' && c.status !== 'Closed').length,
    critical: cases.filter((c: any) => c.priority === 'High' && c.status !== 'Resolved').length,
    pending: cases.filter((c: any) => c.status === 'action_required' || c.status === 'Pending Your Response').length,
    resolved: cases.filter((c: any) => c.status === 'Resolved').length,
  };

  const handleDragStart = (e: any, caseId: string) => e.dataTransfer.setData('caseId', caseId);

  const handleDrop = async (e: any, newStatus: string) => {
    e.preventDefault();
    const caseId = e.dataTransfer.getData('caseId');
    const caseObj = cases.find((c: any) => c.id === caseId || c.rawId === caseId);
    if (!caseObj || !caseObj.rawId) {
       showToast(`Case update failed: Reference not found`);
       return;
    }

    try {
      const prevStatus = caseObj.status || 'Unknown';
      await updateDoc(doc(db, 'cases', caseObj.rawId), {
         status: newStatus,
         statusHistory: arrayUnion({
            status: newStatus,
            timestamp: new Date().toISOString(),
            actor: 'Investigator (Kanban)',
            note: 'Status updated via Kanban board'
         }),
         updatedAt: serverTimestamp()
      });

      // Audit Log status change
      await createAuditLog({
        action: 'STATUS_CHANGED',
        targetEntity: caseObj.id || caseId,
        targetEntityType: 'case',
        previousState: { status: prevStatus },
        newState: { status: newStatus },
        performedBy: {
          uid: auth.currentUser?.uid || 'system',
          email: auth.currentUser?.email || '',
          role: 'investigator',
          displayName: profile?.displayName || 'Investigator'
        }
      });

      showToast(`Status updated to ${newStatus}`);
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-12 h-full flex flex-col pb-20">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {[
          { icon: Briefcase, label: 'Active Dossiers', value: stats.active, color: 'text-teal-600', bg: 'bg-teal-50' },
          { icon: ShieldAlert, label: 'Critical Priority', value: stats.critical, color: 'text-rose-500', bg: 'bg-rose-50' },
          { icon: Clock, label: 'Pending Updates', value: stats.pending, color: 'text-orange-500', bg: 'bg-orange-50' },
          { icon: CheckCircle2, label: 'Resolved (All)', value: stats.resolved, color: 'text-emerald-500', bg: 'bg-emerald-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center justify-between group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
             <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</p>
                <h4 className={`text-5xl font-black tracking-tighter ${stat.color}`}>{stat.value}</h4>
             </div>
             <div className={`w-14 h-14 rounded-3xl ${stat.bg} ${stat.color} flex items-center justify-center group-hover:rotate-6 transition-transform shadow-inner`}>
                <stat.icon className="w-6 h-6" />
             </div>
          </div>
        ))}
      </div>

      <div className="flex gap-8 overflow-x-auto pb-8 scrollbar-hide flex-1">
        {columns.map(col => (
          <div 
            key={col.id} 
            className="w-[340px] flex-shrink-0 flex flex-col gap-6"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, col.id)}
          >
            <div className="flex items-center justify-between px-6 py-4 bg-white rounded-3xl border border-slate-200 shadow-sm">
               <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${col.color} animate-pulse`} />
                  <span className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">{col.label}</span>
               </div>
               <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-100">{cases.filter((c:any) => c.status === col.id).length}</span>
            </div>

            <div className="flex-1 space-y-6 min-h-[400px]">
              {cases.filter((c:any) => c.status === col.id).map((item:any) => (
                <div 
                  key={item.rawId}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.id)}
                  className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:border-teal-400 cursor-grab active:cursor-grabbing transition-all group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform">
                     <FileText className="w-16 h-16 text-slate-900" />
                  </div>
                  <div className="flex items-center justify-between mb-6 relative z-10">
                    <span className="text-[10px] font-black text-slate-400 tracking-widest uppercase italic">{item.id}</span>
                    <div className="flex items-center gap-2">
                      <div className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase ${item.priority === 'High' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                        {item.priority}
                      </div>
                    </div>
                  </div>
                  <h5 className="text-lg font-black text-slate-900 leading-tight mb-3 group-hover:text-teal-700 transition-colors uppercase tracking-tight relative z-10">
                    {item.type}
                  </h5>
                  <div className="space-y-4 relative z-10">
                    <div className="flex items-center gap-3">
                       <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                          <Users className="w-3.5 h-3.5" />
                       </div>
                       <p className="text-sm font-bold text-slate-600 truncate italic">by {item.complainant}</p>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">{item.days} days active</p>
                       <button 
                        onClick={() => onOpenCase(item.id)}
                        className="w-10 h-10 bg-teal-50 text-teal-600 rounded-xl hover:bg-teal-600 hover:text-white transition-all flex items-center justify-center shadow-lg shadow-teal-100/20"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {cases.filter((c:any) => c.status === col.id).length === 0 && (
                <div className="h-32 border-2 border-dashed border-slate-200 rounded-[2.5rem] flex items-center justify-center text-[10px] font-black text-slate-300 uppercase tracking-widest italic">
                  Drop cases here
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CaseWorkbenchView = ({ cases, setCases, selectedId, setSelectedId, showToast }: any) => {
  const [activeWorkTab, setActiveWorkTab] = useState('Overview');
  const activeCase = cases.find((c: any) => c.id === (selectedId || cases[0]?.id)) || cases[0];

  const [lightboxEv, setLightboxEv] = useState<any>(null);
  const { profile } = useAuth();
  const [isVerifyingHash, setIsVerifyingHash] = useState<string | null>(null);
  const [tamperedFileError, setTamperedFileError] = useState<{ fileName: string; expectedHash: string; actualHash: string } | null>(null);

  const [loadingBrief, setLoadingBrief] = useState(false);
  const triggerForensicBrief = async () => {
    if (!activeCase.rawId) {
      toast.error("Mock case context, cannot run analysis.");
      return;
    }
    setLoadingBrief(true);
    try {
      const response = await fetch('/api/forensic-brief', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          caseId: activeCase.id,
          title: activeCase.title || 'Case Report',
          description: activeCase.description,
          crimeType: activeCase.crimeType,
          victimProfile: activeCase.raw?.victimProfile || {},
          evidenceCount: activeCase?.raw?.evidenceFiles?.length || 0
        })
      });

      if (!response.ok) {
        throw new Error("Failed to reach forensics brief node.");
      }

      const result = await response.json();
      if (result.error) {
        throw new Error(result.error);
      }

      // Save to Firestore under cases/{id}/aiForensicBrief
      await updateDoc(doc(db, 'cases', activeCase.rawId), {
        aiForensicBrief: result,
        updatedAt: serverTimestamp()
      });

      toast.success("AI Forensic Brief compiled successfully!");
    } catch (err: any) {
      console.error(err);
      toast.error(`Verification error: ${err.message || 'Brief generation failed.'}`);
    } finally {
      setLoadingBrief(false);
    }
  };

  const [narrativeDraft, setNarrativeDraft] = useState('');
  const [loadingNarrative, setLoadingNarrative] = useState(false);
  const [savingNarrative, setSavingNarrative] = useState(false);

  useEffect(() => {
    if (activeCase) {
      setNarrativeDraft(activeCase.raw?.caseNarrativeDraft || '');
    }
  }, [activeCase]);

  const generateNarrative = async () => {
    if (!activeCase.rawId) {
      toast.error("Mock case context, cannot run AI simulation.");
      return;
    }
    setLoadingNarrative(true);
    try {
      const response = await fetch('/api/case-narrative', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          caseId: activeCase.id,
          title: activeCase.title || 'Case Report',
          description: activeCase.description,
          crimeType: activeCase.crimeType,
          victimProfile: activeCase.raw?.victimProfile || {},
          severity: activeCase.severity
        })
      });

      if (!response.ok) {
        throw new Error("Failed compiling narrative text via Gemini.");
      }

      const result = await response.json();
      if (result.error) {
        throw new Error(result.error);
      }

      setNarrativeDraft(result.text || '');
      toast.success("AI Case Narrative generated successfully!");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Verification failed.');
    } finally {
      setLoadingNarrative(false);
    }
  };

  const saveNarrative = async () => {
    if (!activeCase.rawId) {
      toast.error("Mock case context, cannot save draft.");
      return;
    }
    setSavingNarrative(true);
    try {
      await updateDoc(doc(db, 'cases', activeCase.rawId), {
        caseNarrativeDraft: narrativeDraft,
        updatedAt: serverTimestamp()
      });
      toast.success("Draft case narrative secured in Firestore!");
    } catch (err: any) {
      console.error(err);
      toast.error("Cloud storage error.");
    } finally {
      setSavingNarrative(false);
    }
  };

  const verifyAndDownloadFile = async (ev: any, caseDocId: string, caseIdStr: string, indexInArray: number) => {
    setIsVerifyingHash(ev.fileName);
    try {
      showToast(`Initiating cryptographic download integrity check on: ${ev.fileName}`);
      const response = await fetch(ev.downloadURL);
      if (!response.ok) {
        throw new Error(`Failed to fetch file for verification: ${response.statusText}`);
      }
      const arrayBuffer = await response.arrayBuffer();

      const cryptoHash = await crypto.subtle.digest('SHA-256', arrayBuffer);
      const calculatedHash = Array.from(new Uint8Array(cryptoHash))
        .map(b => b.toString(16).padStart(2, '0')).join('');

      const storedHash = (ev.sha256Hash || ev.hash || '').replace(/^SHA256:/i, '').trim().toLowerCase();
      const currentHash = calculatedHash.trim().toLowerCase();

      if (storedHash && currentHash === storedHash) {
        // MATCH
        const caseDocRef = doc(db, 'cases', caseDocId);
        const caseSnap = await getDoc(caseDocRef);
        if (caseSnap.exists()) {
          const cData = caseSnap.data();
          const currentEFiles = cData.evidenceFiles || [];
          const updatedEFiles = currentEFiles.map((item: any) => {
            if (item.downloadURL === ev.downloadURL || item.sha256Hash === ev.sha256Hash) {
              return {
                ...item,
                hashStatus: 'verified',
                integrityStatus: 'Verified',
                hashVerifiedAt: new Date().toISOString()
              };
            }
            return item;
          });
          await updateDoc(caseDocRef, { evidenceFiles: updatedEFiles });
        }

        try {
          const subColRef = collection(db, `cases/${caseDocId}/evidence`);
          const subSnap = await getDocs(query(subColRef, where('sha256Hash', '==', ev.sha256Hash || ev.hash)));
          if (!subSnap.empty) {
            await updateDoc(subSnap.docs[0].ref, {
              hashStatus: 'verified',
              hashVerifiedAt: serverTimestamp()
            });
          }
        } catch (subErr) {
          console.error('Subcollection update failed: ', subErr);
        }

        try {
          await addDoc(collection(db, 'auditLogs'), {
            action: 'EVIDENCE_VERIFIED',
            targetEntity: ev.fileName,
            targetEntityType: 'evidence',
            caseId: caseIdStr,
            caseRawId: caseDocId,
            performedBy: {
              uid: auth.currentUser?.uid || 'system',
              email: auth.currentUser?.email || '',
              role: 'investigator',
              displayName: profile?.displayName || 'Investigator'
            },
            timestamp: serverTimestamp(),
            details: `Evidence ${ev.fileName} integrity verified successfully. SHA-256: ${calculatedHash}`
          });
        } catch (audErr) {
          console.error("Failed to write verification auditLog", audErr);
        }

        toast.success(`✓ Integrity Verified! File matched stored hash.`);

        const blob = new Blob([arrayBuffer], { type: ev.fileType || 'application/octet-stream' });
        const downloadLink = document.createElement('a');
        downloadLink.href = URL.createObjectURL(blob);
        downloadLink.download = ev.fileName;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      } else {
        // MISMATCH! TAMPERED!
        const caseDocRef = doc(db, 'cases', caseDocId);
        const caseSnap = await getDoc(caseDocRef);
        if (caseSnap.exists()) {
          const cData = caseSnap.data();
          const currentEFiles = cData.evidenceFiles || [];
          const updatedEFiles = currentEFiles.map((item: any) => {
            if (item.downloadURL === ev.downloadURL || item.sha256Hash === ev.sha256Hash) {
              return {
                ...item,
                hashStatus: 'tampered',
                integrityStatus: 'Tampered'
              };
            }
            return item;
          });
          await updateDoc(caseDocRef, { evidenceFiles: updatedEFiles });
        }

        try {
          const subColRef = collection(db, `cases/${caseDocId}/evidence`);
          const subSnap = await getDocs(query(subColRef, where('sha256Hash', '==', ev.sha256Hash || ev.hash)));
          if (!subSnap.empty) {
            await updateDoc(subSnap.docs[0].ref, {
              hashStatus: 'tampered'
            });
          }
        } catch (subErr) {
          console.error('Subcollection Tamper update failed: ', subErr);
        }

        try {
          await addDoc(collection(db, 'auditLogs'), {
            action: 'HASH_TAMPER_DETECTED',
            targetEntity: ev.fileName,
            targetEntityType: 'evidence',
            caseId: caseIdStr,
            caseRawId: caseDocId,
            performedBy: {
              uid: auth.currentUser?.uid || 'system',
              email: auth.currentUser?.email || '',
              role: 'investigator',
              displayName: profile?.displayName || 'Investigator'
            },
            timestamp: serverTimestamp(),
            details: `CRITICAL TAMPER WARNING: Evidence ${ev.fileName} hash mismatch! Computed: ${calculatedHash}, Expected: ${storedHash}`
          });
        } catch (audErr) {
          console.error("Failed to write critical tamper auditLog", audErr);
        }

        try {
          const adminUsersSnap = await getDocs(query(collection(db, 'users'), where('role', '==', 'admin')));
          if (!adminUsersSnap.empty) {
            const { createNotification } = await import('../lib/notifications');
            for (const adminDoc of adminUsersSnap.docs) {
              await createNotification(adminDoc.id, {
                type: 'tamper_alert',
                title: 'Evidence Tampering Detected',
                message: `CRITICAL ALERT: Tampering detected on case ${caseIdStr} for evidence ${ev.fileName}!`,
                caseId: caseIdStr
              });
            }
          }
        } catch (notifErr) {
          console.error("Failed to dispatch tamper alert notifications", notifErr);
        }

        setTamperedFileError({
          fileName: ev.fileName,
          expectedHash: storedHash,
          actualHash: calculatedHash
        });
      }
    } catch (err: any) {
      console.error(err);
      toast.error(`Verification error: ${err.message || 'Request failed. Possible CORS domain restriction.'}`);
    } finally {
      setIsVerifyingHash(null);
    }
  };

  if (!activeCase) {
    return (
      <div className="flex h-full items-center justify-center bg-white rounded-[3rem] border border-slate-100 shadow-sm p-10">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <Briefcase className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">No Cases Assigned</h3>
          <p className="text-slate-500 font-medium">You do not have any cases in your work queue.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-10 h-full overflow-hidden pb-12 relative">
      <AnimatePresence>
        {lightboxEv && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-8">
            <button onClick={() => setLightboxEv(null)} className="absolute top-8 right-8 text-white/50 hover:text-white p-2 bg-white/10 rounded-full transition-colors z-50">
              <X className="w-6 h-6" />
            </button>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="max-w-5xl w-full max-h-full flex flex-col items-center">
               <img src={lightboxEv.downloadURL} alt={lightboxEv.fileName} className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl" />
               <div className="mt-6 text-center text-white">
                 <p className="font-bold text-lg mb-1">{lightboxEv.fileName}</p>
                 <p className="text-white/50 text-sm font-mono">{lightboxEv.id || lightboxEv.storagePath}</p>
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {tamperedFileError && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border-2 border-rose-600 rounded-[2.5rem] p-8 max-w-xl w-full shadow-2xl relative font-sans text-white overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-600 animate-pulse" />
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-rose-600/20 text-rose-500 rounded-2xl animate-bounce">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-black uppercase text-rose-500 tracking-wider">CRITICAL TAMPER WARNING</h3>
                  <p className="text-xs font-bold text-slate-400 text-left">DiForeCaMS National Legal Enforcement Platform</p>
                </div>
              </div>

              <div className="space-y-4 text-slate-300 text-left">
                <p className="text-sm leading-relaxed">
                  The evidence file <strong className="text-white">"{tamperedFileError.fileName}"</strong> has failed cryptographic signature integrity check! Its hash does not match the original digital fingerprint recorded during creation.
                </p>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 font-mono text-[10px]">
                  <div>
                    <span className="text-slate-500 font-bold block">EXPECTED ORIGIN HASH (STORED):</span>
                    <span className="text-emerald-400 break-all block">{tamperedFileError.expectedHash}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-bold block">CURRENT CALCULATED HASH (FETCHED):</span>
                    <span className="text-rose-400 break-all block">{tamperedFileError.actualHash}</span>
                  </div>
                </div>

                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex gap-3 text-xs text-rose-400">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 animate-pulse" />
                  <p>
                    All further access is <strong>BLOCKED</strong> to preserve chain of custody. A critical alert has been logged under audit code <strong>HASH_TAMPER_DETECTED</strong> and sent to National Administrations.
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setTamperedFileError(null)}
                className="mt-8 w-full h-12 bg-rose-600 text-white font-black uppercase tracking-widest text-[11px] rounded-xl hover:bg-rose-700 transition-all flex items-center justify-center gap-2 font-sans"
              >
                Acknowledge and Block File
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="w-[340px] bg-white rounded-[3rem] shadow-sm border border-slate-100 flex flex-col overflow-hidden flex-shrink-0">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
           <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] italic">Work Queue</h3>
           <span className="text-[10px] font-black text-slate-400 bg-white px-2.5 py-1 rounded-xl border border-slate-100 shadow-sm">{cases.length} Total</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide">
           {cases.map((c: any) => (
              <button 
                key={c.rawId} 
                onClick={() => setSelectedId(c.id)}
                className={`w-full p-6 rounded-[2.5rem] text-left transition-all group relative overflow-hidden ${
                  activeCase.id === c.id 
                  ? 'bg-teal-600 text-white shadow-2xl shadow-teal-100' 
                  : 'hover:bg-teal-50 text-slate-600'
                }`}
              >
                <div className="flex items-center justify-between mb-2 uppercase tracking-widest">
                   <span className={`text-[9px] font-black ${activeCase.id === c.id ? 'text-teal-200' : 'text-slate-400'}`}>{c.id}</span>
                   <div className={`w-2 h-2 rounded-full ${c.priority === 'High' ? 'bg-rose-400' : 'bg-emerald-400'}`} />
                </div>
                <h6 className={`text-[15px] font-black tracking-tight mb-4 leading-tight uppercase ${activeCase.id === c.id ? 'text-white' : 'text-slate-800'}`}>{c.type}</h6>
                <div className="flex items-center justify-between uppercase border-t border-white/10 pt-4">
                   <span className={`text-[10px] font-black flex items-center gap-1.5 ${activeCase.id === c.id ? 'text-teal-200' : 'text-slate-400'}`}>
                     <User className="w-3 h-3" />
                     {c.complainant.split(' ')[0]}
                   </span>
                   <div className={`px-2.5 py-1 rounded-xl text-[9px] font-black border ${activeCase.id === c.id ? 'bg-white/10 border-white/20' : 'bg-white border-slate-100 shadow-sm'}`}>{c.days} Days</div>
                </div>
              </button>
           ))}
        </div>
      </div>

      <div className="flex-1 bg-white rounded-[3rem] shadow-sm border border-slate-100 flex flex-col overflow-hidden relative">
        <div className="p-10 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-8">
           <div className="flex items-center gap-8">
              <div className="w-20 h-20 bg-teal-50 rounded-[2rem] flex items-center justify-center text-teal-600 shadow-inner group-hover:scale-110 transition-transform">
                 <Shield className="w-10 h-10" />
              </div>
              <div className="space-y-1">
                 <div className="flex items-center gap-4 uppercase tracking-tighter">
                    <h3 className="text-4xl font-black text-slate-900 leading-none">{activeCase.id}</h3>
                    <span className={`px-4 py-1.5 text-[10px] font-black rounded-full ring-8 ${
                      activeCase.priority === 'High' ? 'bg-rose-50 text-rose-600 ring-rose-50/50' : 'bg-emerald-50 text-emerald-600 ring-emerald-50/50'
                    }`}>{activeCase.priority} PRIORITY</span>
                 </div>
                 <p className="text-base text-slate-400 font-bold italic tracking-wide">{activeCase.type}</p>
              </div>
           </div>
           <div className="flex items-center gap-4">
              <div className="relative">
                <select 
                   value={activeCase.status}
                    onChange={async (e) => {
                      if (!activeCase.rawId) {
                         toast.error('Mock case cannot be updated.');
                         return;
                      }
                      try {
                        const newStatus = e.target.value;
                        const prevStatus = activeCase.status || 'Under Investigation';
                        await updateDoc(doc(db, 'cases', activeCase.rawId), {
                           status: newStatus,
                           statusHistory: arrayUnion({
                              status: newStatus,
                              timestamp: new Date().toISOString(),
                              actor: 'Investigator',
                              note: 'Status updated by investigator'
                           })
                        });

                        // Audit Log status change
                        await createAuditLog({
                          action: 'STATUS_CHANGED',
                          targetEntity: activeCase.id,
                          targetEntityType: 'case',
                          previousState: { status: prevStatus },
                          newState: { status: newStatus },
                          performedBy: {
                            uid: auth.currentUser?.uid || 'system',
                            email: auth.currentUser?.email || '',
                            role: 'investigator',
                            displayName: profile?.displayName || 'Investigator'
                          }
                        });
                        
                        const { createNotification } = await import('../lib/notifications');
                        const citizenUid = activeCase.raw?.citizenUid;
                        
                        if (citizenUid) {
                          if (newStatus === 'action_required' || newStatus === 'Pending Your Response') {
                            await createNotification(citizenUid, {
                              type: 'action_required',
                              title: 'Action Required',
                              message: 'Your case officer needs additional information from you.',
                              caseId: activeCase.id
                            });
                          } else {
                            await createNotification(citizenUid, {
                              type: 'case_update',
                              title: 'Case Status Update',
                              message: `Your case status has been updated: ${newStatus}`,
                              caseId: activeCase.id
                            });
                          }
                        }
                        
                        toast.success(`Status updated to ${newStatus}`);
                      } catch (err) {
                         toast.error('Failed to update status');
                      }
                   }}
                   className="appearance-none text-[10px] font-black text-teal-700 bg-teal-50 border border-teal-100 rounded-2xl pl-6 pr-10 h-12 cursor-pointer outline-none uppercase tracking-widest shadow-sm hover:bg-teal-100 transition-all">
                  <option value="Under Investigation">Under Investigation</option>
                  <option value="Evidence Requested">Evidence Requested</option>
                  <option value="Pending Closure">Pending Closure</option>
                  <option value="action_required">Evidence Pending</option>
                  <option value="Internal Review">Internal Review</option>
                  <option value="Escalated">Escalated Auth</option>
                  <option value="Resolved">Resolved</option>
                  <option value={activeCase.status} className="hidden">{activeCase.status}</option>
                </select>
                <ChevronDown className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-teal-500" />
              </div>
              <button className="w-12 h-12 bg-slate-900 text-white rounded-2xl hover:bg-black transition-all flex items-center justify-center shadow-xl shadow-slate-200">
                 <Share2 className="w-5 h-5" />
              </button>
        </div>
        </div>

        <div className="flex px-10 border-b border-slate-50 bg-white/50 overflow-x-auto scrollbar-hide">
           {['Overview', 'Routing & Assignment', 'Evidence', 'Notes', 'Timeline', 'Report'].map(btn => (
              <button 
                key={btn}
                onClick={() => setActiveWorkTab(btn)}
                className={`relative px-10 py-6 text-xs font-black uppercase tracking-[0.2em] transition-all group shrink-0 ${
                  activeWorkTab === btn ? 'text-teal-600' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {btn}
                {activeWorkTab === btn && <motion.div layoutId="work-tab" className="absolute bottom-0 left-10 right-10 h-2 bg-teal-600 rounded-t-3xl shadow-lg shadow-teal-100" />}
              </button>
           ))}
        </div>

        <div className="flex-1 overflow-y-auto p-12 scrollbar-hide">
           <AnimatePresence mode="wait">
              {activeWorkTab === 'Overview' && (
                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="space-y-12">
                   <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                      <div className="space-y-8">
                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                            <Info className="w-4 h-4 text-teal-500" /> Case Narrative
                         </h4>
                         <div className="p-10 bg-slate-50/50 border border-slate-100 rounded-[3rem] shadow-inner text-lg leading-relaxed text-slate-800 font-medium italic relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-5">
                              <Quote className="w-24 h-24" />
                            </div>
                            <span className="relative z-10">"{activeCase.description}"</span>
                         </div>
                      </div>
                      <div className="space-y-8">
                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                            <Zap className="w-4 h-4 text-orange-500" /> Forensics Insight
                         </h4>
                         <div className="grid grid-cols-1 gap-4">
                           {[
                             { label: 'Detection Pattern', value: 'VEC_HEURISTIC_22', desc: 'Behavioral match with confirmed fraud campaigns' },
                             { label: 'Origin Heuristics', value: 'REGIONAL_DHAKA', desc: 'Network topology suggests source within city limits' },
                             { label: 'Verification Level', value: 'FULL_AUTH_L3', desc: 'Secure chain of custody verified by AI node' },
                           ].map((item, i) => (
                             <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-100 flex flex-col gap-2 shadow-sm hover:shadow-lg transition-all border-l-4 border-l-teal-500 group">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-black text-slate-400 uppercase italic tracking-widest">{item.label}</span>
                                  <span className="text-xs font-black text-teal-700 uppercase">{item.value}</span>
                                </div>
                                <p className="text-[11px] font-bold text-slate-500 italic opacity-80 group-hover:opacity-100 transition-opacity leading-snug">{item.desc}</p>
                             </div>
                           ))}
                         </div>
                      </div>
                   </div>
                    {/* AI Forensic Brief Panel */}
                    {activeCase.raw?.aiForensicBrief ? (
                      <div className="bg-white p-10 border border-slate-100 rounded-[3rem] shadow-sm space-y-8 animate-fadeIn mt-12">
                         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                               <Sparkles className="w-5 h-5 text-teal-600 animate-pulse" />
                               <h4 className="text-[11px] font-black tracking-widest text-[#0D9488] uppercase">CYBER INTELLIGENCE AI FORENSIC BRIEF</h4>
                            </div>
                            <button 
                               onClick={triggerForensicBrief} 
                               disabled={loadingBrief}
                               className="px-6 py-2.5 bg-slate-50 border border-slate-200 hover:border-teal-500 hover:text-teal-600 text-2xs font-extrabold uppercase tracking-wider rounded-xl transition-all cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                              {loadingBrief ? 'Re-analyzing...' : 'Refresh Brief'}
                            </button>
                         </div>

                         <div className="text-2xs font-black text-[#0D9488] uppercase tracking-widest bg-teal-50 border border-teal-100 rounded-lg px-4 py-2 inline-block">
                            ✦ AI-generated forensics insight — verify independently before official use
                         </div>

                         {/* 3 Main Highlights */}
                         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="p-6 bg-slate-50/50 border border-slate-100 rounded-[2rem] shadow-inner">
                               <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest leading-none block">CRIMINAL RISK LEVEL</span>
                               <p className="text-xl font-extrabold text-slate-800 uppercase mt-2">{activeCase.raw.aiForensicBrief.riskLevel || 'High'}</p>
                            </div>
                            <div className="p-6 bg-slate-50/50 border border-slate-100 rounded-[2rem] shadow-inner">
                               <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest leading-none block">DIFFICULTY COMPLEXITY</span>
                               <p className="text-xl font-extrabold text-slate-800 uppercase mt-2">{activeCase.raw.aiForensicBrief.estimatedComplexity || 'Medium'}</p>
                            </div>
                            <div className="p-6 bg-slate-50/50 border border-slate-100 rounded-[2rem] shadow-inner">
                               <span className="text-[9px] font-black text-teal-600 uppercase tracking-widest leading-none block">SUGGESTED INVESTIGATOR SPECIALTY</span>
                               <p className="text-sm font-extrabold text-slate-800 mt-2">{activeCase.raw.aiForensicBrief.suggestedSpecialization || 'Cyber-Forensics'}</p>
                            </div>
                         </div>

                         <div className="space-y-3 pt-2">
                            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">EXECUTIVE SUMMARY REPORT</h5>
                            <p className="text-sm font-medium text-slate-700 leading-relaxed font-sans">{activeCase.raw.aiForensicBrief.executiveSummary}</p>
                         </div>

                         <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
                            <div className="space-y-4">
                               <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">KEY FORENSIC FINDINGS</h5>
                               <ul className="space-y-2.5 text-xs font-semibold text-slate-600 list-disc list-inside">
                                 {activeCase.raw.aiForensicBrief.keyFindings?.map((item: string, idx: number) => (
                                   <li key={idx} className="leading-relaxed">{item}</li>
                                 ))}
                               </ul>
                            </div>
                            <div className="space-y-4">
                               <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">RECOMMENDED INVESTIGATION PLAN</h5>
                               <ul className="space-y-2.5 text-xs font-semibold text-teal-700 list-disc list-inside">
                                 {activeCase.raw.aiForensicBrief.recommendedActions?.map((item: string, idx: number) => (
                                   <li key={idx} className="leading-relaxed">{item}</li>
                                 ))}
                               </ul>
                            </div>
                         </div>

                         <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
                            <div className="space-y-4">
                               <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">IDENTIFIED EVIDENCE GAPS</h5>
                               <ul className="space-y-2.5 text-xs font-semibold text-rose-600 list-disc list-inside">
                                 {activeCase.raw.aiForensicBrief.evidenceGaps?.map((item: string, idx: number) => (
                                   <li key={idx} className="leading-relaxed">{item}</li>
                                 ))}
                               </ul>
                            </div>
                            <div className="space-y-4">
                               <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">BANGLADESH PENAL & CYBER LAW COMPLIANCE</h5>
                               <p className="text-xs font-semibold text-slate-600 leading-relaxed font-sans bg-slate-50/50 p-4 border border-slate-100 rounded-2xl">{activeCase.raw.aiForensicBrief.legalConsiderations}</p>
                            </div>
                         </div>
                      </div>
                    ) : (
                      <div className="bg-white p-12 border border-slate-200 border-dashed rounded-[3rem] text-center space-y-6 mt-12 animate-fadeIn">
                         <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center text-teal-600 mx-auto">
                            <Sparkles className="w-8 h-8 animate-pulse" />
                         </div>
                         <div className="space-y-2">
                            <h4 className="text-md font-black text-slate-800 uppercase tracking-tight">AI FORENSIC RECONNAISSANCE BRIEF</h4>
                            <p className="text-xs font-medium text-slate-400 max-w-sm mx-auto">Leverage modern AI language learning heuristics to compile a forensic investigation overview, key findings, recommended actions, and evidence gap analyses.</p>
                         </div>
                         <button 
                            onClick={triggerForensicBrief}
                            disabled={loadingBrief}
                            className="px-8 py-3 bg-slate-900 border border-slate-950 text-white rounded-2xl hover:bg-teal-600 text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-lg cursor-pointer disabled:opacity-50 inline-flex items-center gap-3"
                         >
                           <Sparkles className="w-4 h-4 text-teal-400" />
                           {loadingBrief ? 'Initializing AI Node Analysis...' : 'Generate New Forensics AI Brief'}
                         </button>
                      </div>
                    )}
                </motion.div>
              )}

              {activeWorkTab === 'Routing & Assignment' && (
                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="h-full">
                  <CaseRoutingSystem role="investigator" caseId={activeCase.id} />
                </motion.div>
              )}

              {activeWorkTab === 'Evidence' && (
                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {activeCase.raw?.evidenceFiles && activeCase.raw.evidenceFiles.length > 0 ? (
                        activeCase.raw.evidenceFiles.map((ev: any, i: number) => (
                          <div key={i} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm relative group hover:border-teal-200 transition-all">
                             <div className="flex items-center gap-6 mb-6">
                                <div className="w-14 h-14 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-400">
                                   <FileSearch className={`w-7 h-7 ${(ev.fileType || '').startsWith('image') ? 'text-blue-500' : 'text-orange-500'}`} />
                                </div>
                                <div>
                                   <h6 className="text-sm font-black text-slate-800 mb-1 line-clamp-1">{ev.fileName}</h6>
                                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                     {ev.fileSize ? (ev.fileSize / 1024 / 1024).toFixed(2) + ' MB' : 'Unknown'} • {ev.fileType || 'File'}
                                   </p>
                                </div>
                             </div>
                             <div className="bg-slate-50/50 p-5 rounded-2xl space-y-3 text-[10px] font-mono select-all">
                                <div className="flex items-center justify-between font-sans">
                                   <span className="font-black text-slate-400 uppercase tracking-widest italic">SHA-256 HASH</span>
                                   {(() => {
                                     const status = (ev.hashStatus || ev.integrityStatus || '').toLowerCase();
                                     if (status === 'verified') {
                                       return <span className="px-2 py-0.5 rounded-full font-black bg-emerald-100 text-emerald-700">Verified ✓</span>;
                                     } else if (status === 'tampered') {
                                       return <span className="px-2 py-0.5 rounded-full font-black bg-rose-100 text-rose-700 animate-pulse">Tampered ⚠</span>;
                                     } else {
                                       return <span className="px-2 py-0.5 rounded-full font-black bg-slate-100 text-slate-600">Pending</span>;
                                     }
                                   })()}
                                </div>
                                <p className="text-slate-500 break-all bg-white border border-slate-100 p-2 rounded-lg">{ev.hash || 'hash_pending...'}</p>
                             </div>
                             <button 
                               onClick={async () => {
                                 if ((ev.hashStatus || ev.integrityStatus || '').toLowerCase() === 'tampered') {
                                   toast.error("CRITICAL ENFORCEMENT: Access is BLOCKED. This evidence file has been flagged as TAMPERED!");
                                   return;
                                 }
                                 if ((ev.fileType || '').startsWith('image')) {
                                   await verifyAndDownloadFile(ev, activeCase.rawId, activeCase.id, i);
                                 } else {
                                   await verifyAndDownloadFile(ev, activeCase.rawId, activeCase.id, i);
                                 }

                                 showToast(`Access logged: ${ev.fileName}`);
                                 
                                 // Log access
                                 try {
                                   const newEvs = [...activeCase.raw.evidenceFiles];
                                   const currentAccessLog = newEvs[i].accessLog || [];
                                   newEvs[i] = {
                                     ...newEvs[i],
                                     accessLog: [...currentAccessLog, {
                                       accessor: auth.currentUser?.uid || 'Unknown',
                                       timestamp: new Date().toISOString()
                                     }]
                                   };
                                   await updateDoc(doc(db, 'cases', activeCase.rawId), { evidenceFiles: newEvs });
                                 } catch (err) {
                                   console.error('Failed to log access', err);
                                 }
                               }} 
                               className="mt-6 w-full h-11 bg-teal-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-teal-700 transition-all flex items-center justify-center gap-2"
                             >
                                 <Eye className="w-4 h-4" /> View
                             </button>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-full py-12 text-center text-slate-400 font-bold text-sm">
                          No evidence files found.
                        </div>
                      )}
                   </div>
                </motion.div>
              )}

              {activeWorkTab === 'Timeline' && (
                <div className="max-w-md mx-auto py-10 relative">
                   <div className="absolute left-6 top-10 bottom-10 w-0.5 bg-slate-100" />
                   <div className="space-y-12 relative">
                      {(activeCase.raw?.statusHistory || []).map((s: any, i: number) => {
                        const dateObj = s.timestamp?.seconds ? new Date(s.timestamp.seconds * 1000) : s.timestamp ? new Date(s.timestamp) : new Date();
                        const formattedTime = dateObj.toLocaleString('en-US', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
                        return (
                          <div key={i} className="flex gap-10 items-start opacity-100">
                             <div className="relative z-10 w-4 h-4 rounded-full mt-1.5 ring-8 ring-white bg-teal-500 animate-pulse" />
                             <div className="flex-1 uppercase">
                                <h5 className="text-[13px] font-black text-slate-800 mb-1">{s.status}</h5>
                                <p className="text-xs text-slate-500 normal-case mb-1 font-medium">{s.note || s.reason || ''}</p>
                                <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 tracking-widest">
                                   <span>{formattedTime}</span>
                                   <span className="w-1 h-1 bg-slate-300 rounded-full" />
                                   <span>{s.actor || 'System'}</span>
                                </div>
                             </div>
                          </div>
                        );
                      })}
                      {(!activeCase.raw?.statusHistory || activeCase.raw.statusHistory.length === 0) && (
                        <div className="py-12 text-center text-slate-400 font-bold text-sm">
                          No status history transitions recorded.
                        </div>
                      )}
                   </div>
                </div>
              )}

              {activeWorkTab === 'Notes' && (
                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col h-full space-y-6">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                     <FileText className="w-4 h-4 text-teal-500" /> Internal Investigation Notes
                  </h4>
                  
                  {activeCase.raw?.investigationLog && activeCase.raw.investigationLog.length > 0 && (
                    <div className="space-y-3 mb-4 max-h-[300px] overflow-y-auto pr-2">
                       {activeCase.raw.investigationLog.map((log: any, idx: number) => (
                         <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                           <p className="text-sm font-medium text-slate-800 whitespace-pre-wrap">{log.note}</p>
                           <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-400">
                             <span>{log.timestamp?.seconds ? new Date(log.timestamp.seconds * 1000).toLocaleString() : 'Just now'}</span>
                             <span>•</span>
                             <span>{log.investigatorUid === auth.currentUser?.uid ? 'You' : log.investigatorUid}</span>
                           </div>
                         </div>
                       ))}
                    </div>
                  )}

                  <div className="flex-1 min-h-[150px]">
                    <textarea 
                      id="internal-notes-textarea"
                      className="w-full h-full p-8 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm md:text-base leading-relaxed text-slate-800 font-medium outline-none focus:ring-4 focus:ring-teal-100 transition-all resize-none shadow-inner"
                      placeholder="Add a new investigation note..."
                    />
                  </div>
                  <div className="flex justify-end gap-4 shrink-0">
                    <button 
                      onClick={async () => {
                         const textarea = document.getElementById('internal-notes-textarea') as HTMLTextAreaElement;
                         const val = textarea.value.trim();
                         if (!val) return;
                         if (!activeCase.rawId) return toast.error('Mock case, cannot save.');
                         try {
                           await updateDoc(doc(db, 'cases', activeCase.rawId), { 
                             investigationLog: arrayUnion({
                               note: val,
                               timestamp: serverTimestamp(),
                               investigatorUid: auth.currentUser?.uid || 'Unknown'
                             }) 
                           });
                           textarea.value = '';
                           await createAuditLog({
                             action: 'NOTE_ADDED',
                             targetEntity: activeCase.id,
                             targetEntityType: 'case',
                             newState: { noteCount: (activeCase.raw?.investigationLog?.length || 0) + 1 },
                             performedBy: {
                               uid: auth.currentUser?.uid || 'unknown',
                               email: auth.currentUser?.email || '',
                               role: 'investigator',
                               displayName: profile?.displayName || 'Investigator'
                             }
                           });
                           toast.success('Investigation note added.');
                         } catch (e) {
                           toast.error('Failed to save notes');
                         }
                      }}
                      className="px-8 py-4 bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                    >
                      Add Note
                    </button>
                  </div>
                </motion.div>
              )}

              {activeWorkTab === 'Report' && (
                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-12">
                  {/* Case Narrative Workspace */}
                  <div className="bg-white p-10 border border-slate-100 rounded-[3rem] text-left space-y-6 max-w-4xl mx-auto shadow-sm w-full animate-fadeIn">
                     <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                        <div className="flex items-center gap-3">
                           <Sparkles className="w-5 h-5 text-teal-600 animate-pulse" />
                           <h4 className="text-[11px] font-black tracking-widest text-[#0D9488] uppercase">INVESTIGATION CASE NARRATIVE LABORATORY</h4>
                        </div>
                        <button 
                           onClick={generateNarrative} 
                           disabled={loadingNarrative}
                           className="px-6 py-2.5 bg-slate-900 border border-slate-950 text-white hover:bg-teal-600 text-2xs font-extrabold uppercase tracking-widest rounded-xl transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                          {loadingNarrative ? 'Synthesizing...' : 'Draft AI Narrative'}
                        </button>
                     </div>

                     <p className="text-xs font-semibold text-slate-500 leading-relaxed italic">
                        Compile a professional narrative outlining incident chronologies, suspected vectors, investigative activities, and forensic findings. This text can be edited below and saved into the official permanent case report.
                     </p>

                     <textarea 
                        value={narrativeDraft}
                        onChange={e => setNarrativeDraft(e.target.value)}
                        placeholder="Write or generate a professional 150-word case summary..."
                        className="w-full h-44 p-6 bg-slate-55 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-teal-500/20 text-xs font-medium leading-relaxed font-sans placeholder-slate-400"
                     />

                     <div className="flex justify-between items-center bg-slate-50 p-4 border border-slate-100 rounded-2xl">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Word count: {narrativeDraft.trim().split(/\s+/).filter(Boolean).length} / 150 (suggested)</span>
                        <button 
                           onClick={saveNarrative}
                           disabled={savingNarrative || !narrativeDraft.trim()}
                           className="px-8 py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
                        >
                          {savingNarrative ? 'Saving Narrative...' : 'Save Draft Narrative'}
                        </button>
                     </div>
                  </div>

                  <div className="border-t border-slate-100 max-w-4xl mx-auto my-12 pt-12 text-center flex flex-col items-center justify-center space-y-8">
                     {activeCase.status === 'Pending Closure' ? (
                       <>
                         <div className="w-24 h-24 bg-teal-50 rounded-full flex items-center justify-center text-teal-600 mb-4 animate-bounce-slow mx-auto">
                           <CheckCircle2 className="w-12 h-12" />
                         </div>
                         <div>
                           <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tighter mb-2">Final Case Report</h3>
                           <p className="text-sm font-medium text-slate-500 max-w-md mx-auto italic">Generates a cryptographically signed PDF containing all case evidence, timeline events, and internal notes.</p>
                         </div>
                         <button 
                           onClick={async () => {
                              toast.success('Queuing report for compilation...');
                              if (!activeCase.rawId) return toast.error('Mock case, cannot generate report.');
                              try {
                                await addDoc(collection(db, 'pendingReports'), {
                                  caseId: activeCase.rawId,
                                  investigatorUid: auth.currentUser?.uid || 'Unknown',
                                  timestamp: serverTimestamp(),
                                  status: 'queued'
                                });

                                // Trigger the server compilation immediately
                                await fetch('/api/generateCaseReport', {
                                  method: 'POST',
                                  headers: {
                                    'Content-Type': 'application/json'
                                  },
                                  body: JSON.stringify({
                                    caseId: activeCase.rawId,
                                    requestedBy: auth.currentUser?.uid || 'Unknown'
                                  })
                                });

                                toast.success('Report generation requested successfully.');
                              } catch (e) {
                                toast.error('Failed to request report.');
                              }
                           }}
                           className="px-10 py-5 bg-teal-600 text-white rounded-2xl shadow-xl shadow-teal-200 flex items-center gap-4 text-sm font-black uppercase tracking-widest hover:bg-teal-700 hover:scale-[1.02] transition-all cursor-pointer"
                         >
                           <Download className="w-5 h-5" /> Compile & Download Report
                         </button>
                       </>
                     ) : (
                       <div className="max-w-md mx-auto space-y-4">
                         <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 mx-auto">
                           <AlertCircle className="w-10 h-10" />
                         </div>
                         <h3 className="text-xl font-bold text-slate-800 uppercase">Pending Closure Required</h3>
                         <p className="text-sm font-medium text-slate-400 leading-relaxed italic">
                           This case is currently under status: <strong className="text-slate-800 font-extrabold">{activeCase.status}</strong>. 
                           Official Closure Reports can only be compiled once the case status has been set to <strong className="text-teal-600 font-extrabold">Pending Closure</strong>.
                         </p>
                       </div>
                     )}
                  </div>
                </motion.div>
              )}
           </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

const EvidenceLockerView = ({ showToast }: any) => (
  <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 min-h-screen">
     <div className="flex items-center justify-between pb-8 border-b border-slate-100 mb-8">
        <div>
           <h3 className="text-2xl font-black text-slate-800 tracking-tighter uppercase tracking-widest italic">Evidence Repository</h3>
           <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Cross-case authorized searching (L4 Access)</p>
        </div>
        <div className="relative">
           <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
           <input type="text" placeholder="Filter by hash, ID or victim name..." className="pl-12 pr-6 h-12 bg-slate-50 border border-slate-100 rounded-2xl text-xs w-[400px] focus:ring-2 focus:ring-teal-100 outline-none" />
        </div>
     </div>
     <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-medium italic">
           <thead className="bg-slate-50 text-slate-400 font-black uppercase tracking-widest">
              <tr>
                 <th className="px-6 py-5 rounded-tl-3xl">E-ID</th>
                 <th className="px-6 py-5">Origin Case</th>
                 <th className="px-6 py-5">Hash</th>
                 <th className="px-6 py-5">Integrity</th>
                 <th className="px-6 py-5 text-right rounded-tr-3xl">Log Access</th>
              </tr>
           </thead>
           <tbody className="divide-y divide-slate-50 text-slate-700">
              {['EV-012', 'EV-013', 'EV-014', 'EV-018', 'EV-020'].map((id, i) => (
                 <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-5 font-black text-teal-600 select-all tracking-widest">{id}</td>
                    <td className="px-6 py-5 font-bold uppercase tracking-tighter text-slate-800">CF-2026-0891</td>
                    <td className="px-6 py-5"><div className="flex items-center gap-2 font-mono uppercase text-[10px]">VERIFIED_SHA_SIG_{i}42</div></td>
                    <td className="px-6 py-5"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full font-black uppercase tracking-tighter">Verified</span></td>
                    <td className="px-6 py-5 text-right">
                       <button onClick={() => showToast(`Global access logged: ${id}`)} className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-teal-50 hover:text-teal-600 transition-all">
                          <Eye className="w-4 h-4" />
                       </button>
                    </td>
                 </tr>
              ))}
           </tbody>
        </table>
     </div>
  </div>
);

const ActivityLogView = () => (
  <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100">
     <h3 className="text-xl font-black text-slate-800 mb-8 uppercase italic tracking-widest">Personal System Audit Trail</h3>
     <div className="space-y-4">
        {[
          { icon: Eye, action: 'Evidence Access', target: 'EV-012', time: '10:45 AM', status: 'Success' },
          { icon: CheckCircle2, action: 'Status Update', target: 'CF-0834', time: '09:12 AM', status: 'Success' },
          { icon: Lock, action: 'Portal Login', target: 'WEBAUTH_S_01', time: '09:05 AM', status: 'Success' },
        ].map((L, i) => (
           <div key={i} className="flex items-center justify-between p-6 bg-slate-50 border border-slate-100 rounded-[2rem] hover:border-teal-200 transition-all uppercase italic">
              <div className="flex items-center gap-6">
                 <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-slate-400">
                    <L.icon className="w-5 h-5 font-black" />
                 </div>
                 <div>
                    <h5 className="text-[12px] font-black text-slate-800 tracking-tight">{L.action}</h5>
                    <p className="text-[9px] font-bold text-slate-400 tracking-widest mt-1">Target: {L.target}</p>
                 </div>
              </div>
              <div className="text-right">
                 <p className="text-[11px] font-black text-slate-600">{L.time}</p>
                 <span className="text-[9px] font-bold uppercase text-teal-600 tracking-tighter">{L.status}</span>
              </div>
           </div>
        ))}
     </div>
  </div>
);

const CollaborationView = () => {
  const [showCollabModal, setShowCollabModal] = useState(false);

  return (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-[600px]">
     <div className="lg:col-span-2 space-y-8 relative">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
           <h3 className="text-xl font-black text-slate-800 tracking-tighter uppercase italic tracking-widest">Shared Investigations</h3>
           <button onClick={() => setShowCollabModal(true)} className="px-6 py-3 bg-teal-600 text-white rounded-2xl shadow-xl hover:bg-teal-700 transition-all text-xs font-black uppercase tracking-widest">
              Request Collaboration
           </button>
        </div>
        
        <AnimatePresence>
          {showCollabModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowCollabModal(false)} />
              <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full">
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter mb-4">Request Handoff / Collab</h3>
                <div className="space-y-4 mb-8">
                   <div>
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Case ID</label>
                     <input type="text" placeholder="e.g. CF-2026-0891" className="w-full h-12 px-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500 font-bold" />
                   </div>
                   <div>
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Target Investigator UID or Agency</label>
                     <select className="w-full h-12 px-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500 font-bold">
                       <option>CID — Cyber Police Centre</option>
                       <option>DMP — Cyber Crime Division</option>
                       <option>PCSWC — Cyber Support for Women & Children</option>
                       <option>BTRC — Computer Incident Response Team</option>
                       <option>CTTC — Counter Terrorism and Transnational Crime</option>
                       <option>INV-0045 (Sultana)</option>
                     </select>
                   </div>
                   <div>
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 block">Message / Justification</label>
                     <textarea className="w-full p-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500 font-medium resize-none min-h-[100px]" placeholder="Explain why collaboration is needed..."></textarea>
                   </div>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setShowCollabModal(false)} className="flex-1 py-4 font-black uppercase tracking-widest text-[#0F4C3A] bg-teal-50 rounded-2xl hover:bg-teal-100 transition-all text-xs">Cancel</button>
                  <button 
                    onClick={() => {
                       toast.success('Collaboration request sent securely.');
                       setShowCollabModal(false);
                    }} 
                    className="flex-1 py-4 font-black uppercase tracking-widest text-white bg-[#0F4C3A] rounded-2xl shadow-xl shadow-[#0F4C3A]/20 hover:bg-black transition-all text-xs"
                  >
                    Send Request
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           {[
             { id: 'CF-2026-0652', from: 'Inv. Sultana (DMP)', type: 'Log Defacement Trace', status: 'Collaborator' },
             { id: 'CF-2026-0711', from: 'Inv. Kabir (PCSWC)', type: 'IP Mapping Botnet', status: 'View Only' },
           ].map((c, i) => (
              <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6 group hover:border-teal-300 transition-all">
                 <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-black text-slate-300 tracking-widest uppercase">{c.id}</span>
                    <span className="px-2 py-0.5 bg-teal-50 text-teal-600 text-[9px] font-black rounded-lg uppercase tracking-widest">{c.status}</span>
                 </div>
                 <h4 className="text-base font-black text-slate-800 leading-tight italic uppercase tracking-tighter group-hover:text-teal-700 transition-colors">"{c.type}"</h4>
                 <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest italic">Lead: {c.from}</p>
                 <button onClick={() => toast.success('Joining discussion...')} className="w-full h-12 bg-teal-600 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-teal-100 hover:bg-teal-700 active:scale-95 transition-all">Join Discussion</button>
              </div>
           ))}
        </div>
     </div>
     <div className="bg-[#0F4C3A] rounded-[3rem] shadow-2xl flex flex-col overflow-hidden border border-white/5 relative">
        <div className="p-8 border-b border-white/5 bg-black/20 flex items-center justify-between">
           <h3 className="text-[11px] font-black text-white uppercase tracking-[0.3em] flex items-center gap-3 italic">
             <MessageSquare className="w-4 h-4 text-teal-400 animate-pulse" /> Secure Comms
           </h3>
           <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
        </div>
        <div className="flex-1 p-8 space-y-8 overflow-y-auto scrollbar-hide italic uppercase text-[11px]">
           <div className="flex flex-col items-start gap-2">
              <div className="max-w-[85%] bg-white/5 p-4 rounded-3xl rounded-tl-none border border-white/10 text-teal-50">
                 Pattern discovered in CF-0891 logs matches VPC header data in DHAKA_NW_01. Please compare SHA signatures.
              </div>
              <span className="text-[9px] font-black text-white/20 ml-1">Inv. Sultana • 10:20 AM</span>
           </div>
           <div className="flex flex-col items-end gap-2 text-right">
              <div className="max-w-[85%] bg-teal-600 p-4 rounded-3xl rounded-tr-none text-white shadow-xl">
                 Acknowledged. Uploading hash manifest to the shared locker now. Compare with EV-013.
              </div>
              <span className="text-[9px] font-black text-white/20 mr-1">You • 10:25 AM</span>
           </div>
        </div>
        <div className="p-6 bg-black/40 flex gap-3 border-t border-white/5">
           <input type="text" placeholder="Write message..." className="flex-1 h-12 bg-white/5 border border-white/10 rounded-2xl text-xs text-white px-5 outline-none focus:ring-1 focus:ring-teal-500/50 italic uppercase tracking-widest placeholder:text-white/20" />
           <button onClick={() => toast.success('Message encrypted & sent')} className="w-12 h-12 bg-teal-600 text-white rounded-2xl flex items-center justify-center shadow-lg hover:bg-teal-500 transition-all">
             <Send className="w-5 h-5 font-black" />
           </button>
        </div>
     </div>
  </div>
  );
};

const PerformanceView = () => (
  <div className="space-y-10 pb-20 animate-in fade-in duration-700 scrollbar-hide">
     <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {[
          { label: 'Efficiency', value: '94%', icon: TrendingUp, color: 'text-teal-600', bg: 'bg-teal-50' },
          { label: 'On-Time Fix', value: '87%', icon: Clock, color: 'text-blue-500', bg: 'bg-blue-50' },
          { label: 'Integrity', value: '100%', icon: Shield, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { label: 'Awards', value: '4', icon: Award, color: 'text-purple-500', bg: 'bg-purple-50' },
        ].map((stat, i) => (
           <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center group hover:bg-slate-900 transition-all hover:scale-105 duration-300">
              <div className={`w-14 h-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center mb-6 group-hover:rotate-6 transition-transform`}>
                 <stat.icon className="w-6 h-6" />
              </div>
              <h3 className="text-4xl font-black text-slate-800 mb-1 group-hover:text-white transition-colors">{stat.value}</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{stat.label}</p>
           </div>
        ))}
     </div>

     <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[400px]">
        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col">
           <h4 className="text-sm font-black text-slate-800 mb-8 uppercase tracking-[0.2em] italic">Output Statistics (INV-0042)</h4>
           <div className="flex-1 w-full">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={[
                   { month: 'Jan', val: 5 }, { month: 'Feb', val: 7 }, { month: 'Mar', val: 4 }, { month: 'Apr', val: 9 }, { month: 'May', val: 12 }, { month: 'Jun', val: 8 },
                 ]}>
                    <defs>
                      <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0D9488" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#0D9488" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }} />
                    <RechartsTooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                    <Area type="monotone" dataKey="val" stroke="#0D9488" strokeWidth={4} fillOpacity={1} fill="url(#colorVal)" />
                 </AreaChart>
              </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-[#0F4C3A] p-10 rounded-[3rem] shadow-2xl relative overflow-hidden flex flex-col justify-center text-center">
           <div className="relative z-10 flex flex-col items-center">
              <Award className="w-12 h-12 text-teal-400 mb-6" />
              <h5 className="text-[10px] font-black text-teal-500 uppercase tracking-widest mb-4">Official Commendation</h5>
              <p className="text-xl font-bold text-white mb-8 italic italic">
                "Exemplary analysis of SHA-256 signatures for case CF-0891. Precision led directly to identification."
              </p>
              <div className="h-px w-20 bg-teal-500/30 mb-8" />
              <p className="text-xs font-black text-teal-400 uppercase tracking-widest leading-none">CID Supervision Hub</p>

           </div>
        </div>
     </div>
  </div>
);

const InvestigatorProfileView = () => {
  const { profile } = useAuth();

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12 animate-fade-in text-slate-800">
      <div className="flex items-center justify-between border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-2xl font-black text-slate-950 tracking-tight">
            Official Investigator Profile
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Display specialization scopes and legal verification properties.
          </p>
        </div>

        {profile?.mfaEnabled ? (
          <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3.5 py-2 rounded-full text-xs font-black uppercase tracking-wider border border-emerald-200 shadow-sm">
            <ShieldCheck className="w-4 h-4" /> MFA Enabled ✓
          </span>
         ) : (
          <span className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 px-3.5 py-2 rounded-full text-xs font-black uppercase tracking-wider border border-red-200 animate-pulse">
            <ShieldAlert className="w-4 h-4" /> MFA Enrolment Required
          </span>
         )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Card: Badge and Agency block */}
        <div className="bg-slate-900 text-white p-6 rounded-[2rem] border border-slate-800 space-y-6 md:col-span-1 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-teal-400 font-black uppercase tracking-widest leading-none">Security Officer</span>
              <span className="text-[10px] bg-teal-500/10 border border-teal-500/20 text-teal-300 font-extrabold px-2 py-0.5 rounded uppercase">{profile?.status || 'Active'}</span>
            </div>
            <div className="h-px bg-slate-800 w-full" />
            <div className="space-y-1">
              <span className="text-[9px] text-white/40 uppercase font-black tracking-widest leading-none">Badge Identity</span>
              <p className="text-2xl font-black text-white tracking-widest">{profile?.badgeId || 'INV-0892'}</p>
            </div>
            <div className="space-y-1 block">
              <span className="text-[9px] text-white/40 uppercase font-black tracking-widest leading-none font-bold">Assigned Agency</span>
              <p className="text-[11px] font-extrabold text-teal-400 leading-relaxed uppercase pr-2 mt-1 whitespace-normal break-words">{profile?.agency || 'PCSWC — Cyber Support for Women & Children'}</p>
            </div>
          </div>
          
          <div className="p-4 bg-white/5 border border-white/5 rounded-2xl text-[10px] text-white/50 leading-relaxed mt-4">
            * Badge ID and Agency designations are strict legal attributes and can only be altered by a Core administrator.
          </div>
        </div>

        {/* Right Card: Officer Details */}
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm md:col-span-2 space-y-6">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest border-b border-slate-50 pb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-slate-400" /> Executive Metadata
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 col-span-1">
            <div className="space-y-0.5">
              <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Full Display Name</span>
              <p className="text-sm font-bold text-slate-800">{profile?.displayName || 'N/A'}</p>
            </div>
            <div className="space-y-0.5">
              <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Official Email ID</span>
              <p className="text-sm font-mono text-slate-600">{profile?.email || 'N/A'}</p>
            </div>
            <div className="space-y-0.5">
              <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Contact Number</span>
              <p className="text-sm font-bold font-mono text-slate-800">{profile?.phone || profile?.mfaPhone || 'N/A'}</p>
            </div>
            <div className="space-y-0.5">
              <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Designation/Rank</span>
              <p className="text-sm font-bold text-slate-800">{profile?.designation || 'Inspector'}</p>
            </div>
            <div className="space-y-0.5 sm:col-span-2">
              <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Executive Department</span>
              <p className="text-sm font-bold text-slate-800">{profile?.department || 'Digital Forensics Division'}</p>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-50">
            <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest block">Core Specializations Scope</span>
            <div className="flex flex-wrap gap-2">
              {profile?.specializations && profile.specializations.length > 0 ? (
                profile.specializations.map((spec: any, i: number) => (
                  <span key={i} className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-100 text-teal-800 text-[10px] font-bold px-3 py-1">
                    {spec}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic font-semibold">No specialized scopes designated yet.</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const InvestigatorReportsView = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, 'pendingReports'));
    const unsub = onSnapshot(q, (snap) => {
      const arr: any[] = [];
      snap.forEach(docSnap => {
        const d = docSnap.data();
        if (d.requestedBy === auth.currentUser?.uid || d.investigatorUid === auth.currentUser?.uid) {
          arr.push({
            id: docSnap.id,
            ...d
          });
        }
      });
      arr.sort((a, b) => {
        const t1 = a.requestedAt?.seconds || a.timestamp?.seconds || 0;
        const t2 = b.requestedAt?.seconds || b.timestamp?.seconds || 0;
        return t2 - t1;
      });
      setReports(arr);
      setLoading(false);
    }, (err) => {
      console.error("Failed to sync reports list:", err);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-700 border border-emerald-100">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            COMPLETED
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-blue-50 text-blue-700 border border-blue-100 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
            PROCESSING
          </span>
        );
      case 'queued':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-600 border border-slate-200">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            QUEUED
          </span>
        );
      case 'failed':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-rose-50 text-rose-700 border border-rose-100">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            FAILED
          </span>
        );
    }
  };

  return (
    <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 min-h-screen">
      <div className="flex items-center justify-between pb-8 border-b border-slate-100 mb-8">
        <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tighter uppercase tracking-widest italic">Case Compilation Reports</h3>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Authorized Investigator Digital Signatures Archive</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 bg-slate-50 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-20 text-center space-y-4">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400">
            <FileText className="w-8 h-8" />
          </div>
          <p className="text-sm font-bold text-slate-500 italic">No formal PDF closure reports compiled yet.</p>
          <p className="text-xs text-slate-400 max-w-xs">You can initiate a final audit report compilation from the "Report" workbench tab once a case file status reaches Pending Closure.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-medium italic">
            <thead className="bg-slate-50 text-slate-400 font-black uppercase tracking-widest">
              <tr>
                <th className="px-6 py-5 rounded-tl-3xl">Report Reference ID</th>
                <th className="px-6 py-5">Origin Case ID</th>
                <th className="px-6 py-5">Compilation Timestamp</th>
                <th className="px-6 py-5">Verification Status</th>
                <th className="px-6 py-5 rounded-tr-3xl text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              {reports.map((report) => (
                <tr key={report.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-5 font-mono text-xs font-bold text-slate-700">{report.id}</td>
                  <td className="px-6 py-5 font-bold text-teal-600">{report.caseId || 'N/A'}</td>
                  <td className="px-6 py-5 text-slate-500 font-bold">
                    {report.requestedAt ? new Date(report.requestedAt.seconds * 1000).toLocaleString() : 'Just now'}
                  </td>
                  <td className="px-6 py-5">{getStatusBadge(report.status)}</td>
                  <td className="px-6 py-5 text-right">
                    {report.status === 'completed' && report.generatedPdfUrl ? (
                      <a 
                        href={report.generatedPdfUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-black bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition"
                      >
                        <Download className="w-3.5 h-3.5" /> Download Report
                      </a>
                    ) : report.status === 'failed' ? (
                      <span className="text-2xs text-rose-500 font-bold uppercase truncate max-w-[200px] inline-block" title={report.failureReason}>
                        Error: {report.failureReason || 'FATAL_COMPILE_ERROR'}
                      </span>
                    ) : (
                      <span className="text-2xs text-slate-400 font-bold uppercase tracking-widest leading-none">
                        Compiling in background...
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default InvestigatorDashboard;
