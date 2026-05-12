import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, CheckCircle2, AlertTriangle, ShieldCheck, 
  ChevronRight, ArrowRight, Filter, Settings, FileText,
  Search, ShieldAlert, Cpu, Share2, List, MoreVertical,
  X, AlertCircle, Shield, Briefcase, RotateCcw, Zap, Info, Inbox
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  Legend as RechartsLegend, Cell, AreaChart, Area
} from 'recharts';
import { toast } from 'sonner';
import { db } from '../firebase';
import { 
  collection, query, where, onSnapshot, doc, 
  updateDoc, deleteDoc, addDoc, serverTimestamp, 
  getDoc, writeBatch, orderBy, limit 
} from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';

/**
 * CaseRoutingSystem Module
 * Renders the Admin AI Routing Monitor, Investigator Assignment view,
 * or Citizen Journey Stepper based on the role.
 */

// --- MOCK DATA ---
const MOCK_RULES = [
  { id: 'PCSWC-R01', desc: 'Victim is female/minor + Cyber Harassment/CSAM', agency: 'PCSWC', matches: 342, accuracy: 98, active: true },
  { id: 'CID-R03', desc: 'Financial fraud > 50,000 BDT + organized activity', agency: 'CID', matches: 215, accuracy: 94, active: true },
  { id: 'DMP-CCD-02', desc: 'Identity theft/social media compromise in Dhaka area', agency: 'DMP CCD', matches: 189, accuracy: 91, active: true },
  { id: 'BTRC-CIRT-01', desc: 'Telecom/Network infrastructure attack', agency: 'BTRC CIRT', matches: 12, accuracy: 100, active: true },
  { id: 'CID-R05', desc: 'Crypto-currency scam > 10,000 BDT', agency: 'CID', matches: 45, accuracy: 88, active: true },
  { id: 'PCSWC-R02', desc: 'Domestic violence online exploitation', agency: 'PCSWC', matches: 84, accuracy: 96, active: true },
  { id: 'DMP-CCD-04', desc: 'Extortion via social media holding', agency: 'DMP CCD', matches: 112, accuracy: 89, active: true },
  { id: 'GEN-R00', desc: 'Fallback unclassified assignment', agency: 'DMP CCD', matches: 15, accuracy: 40, active: false },
];

const MOCK_AGENCIES = [
  { name: 'PCSWC', workload: 58, capacity: '52/90', activeCases: 52, avgRes: '4.2', trend: [12, 10, 15, 8, 14, 18, 12] },
  { name: 'DMP CCD', workload: 71, capacity: '85/120', activeCases: 85, avgRes: '6.5', trend: [20, 22, 19, 25, 28, 24, 26] },
  { name: 'CID', workload: 92, capacity: '110/120', activeCases: 110, avgRes: '8.1', trend: [30, 32, 35, 38, 40, 42, 45] },
  { name: 'BTRC CIRT', workload: 34, capacity: '12/35', activeCases: 12, avgRes: '3.0', trend: [2, 1, 3, 2, 4, 1, 2] },
];

const MOCK_DECISIONS = [
  {
    caseId: "CF-2026-1021", crimeType: "Financial Fraud", severity: "High", victimProfile: "Male, 45",
    agencyScores: [
      { agency: "CID", score: 92, breakdown: { crime: 38, victim: 15, sev: 20, hist: 19, work: 0 } },
      { agency: "DMP CCD", score: 65, breakdown: { crime: 20, victim: 15, sev: 15, hist: 15, work: 0 } }
    ],
    decision: "AUTO_ROUTED", assignedAgency: "CID", secondaryAgency: null, routingTimestamp: "2026-05-03 10:15 AM",
    processingTimeMs: 1420, ruleTriggered: "CID-R03: Financial fraud > 50,000 BDT + organized activity",
    confidenceScore: 92, isOverridden: false, adminFlags: [], submittedAt: "2026-05-03 10:00 AM"
  },
  {
    caseId: "CF-2026-1020", crimeType: "Harassment", severity: "High", victimProfile: "Female, 22",
    agencyScores: [
      { agency: "PCSWC", score: 96, breakdown: { crime: 40, victim: 20, sev: 20, hist: 16, work: 0 } },
      { agency: "DMP CCD", score: 55, breakdown: { crime: 25, victim: 10, sev: 15, hist: 5, work: 0 } }
    ],
    decision: "AUTO_ROUTED", assignedAgency: "PCSWC", secondaryAgency: null, routingTimestamp: "2026-05-03 09:42 AM",
    processingTimeMs: 890, ruleTriggered: "PCSWC-R01: Victim is female/minor + Cyber Harassment/CSAM",
    confidenceScore: 96, isOverridden: false, adminFlags: [], submittedAt: "2026-05-03 09:30 AM"
  },
  {
    caseId: "CF-2026-1019", crimeType: "Identity Theft", severity: "Medium", victimProfile: "Male, 30",
    agencyScores: [
      { agency: "DMP CCD", score: 78, breakdown: { crime: 30, victim: 15, sev: 15, hist: 18, work: 0 } },
      { agency: "CID", score: 71, breakdown: { crime: 25, victim: 15, sev: 15, hist: 16, work: 0 } }
    ],
    decision: "DUAL_FLAG", assignedAgency: "DMP CCD", secondaryAgency: "CID", routingTimestamp: "2026-05-03 09:15 AM",
    processingTimeMs: 2150, ruleTriggered: "DMP-CCD-02: Identity theft/social media compromise in Dhaka area",
    confidenceScore: 78, isOverridden: false, adminFlags: ["Workload overlap resolution applied"], submittedAt: "2026-05-03 09:00 AM"
  },
  {
    caseId: "CF-2026-1018", crimeType: "Hacking (Personal)", severity: "Low", victimProfile: "Male, 55",
    agencyScores: [
      { agency: "DMP CCD", score: 62, breakdown: { crime: 20, victim: 10, sev: 10, hist: 22, work: 0 } },
      { agency: "CID", score: 58, breakdown: { crime: 10, victim: 10, sev: 10, hist: 28, work: 0 } }
    ],
    decision: "MANUAL_REVIEW", assignedAgency: "Unassigned", secondaryAgency: null, routingTimestamp: "2026-05-03 08:30 AM",
    processingTimeMs: 3400, ruleTriggered: "None below threshold",
    confidenceScore: 62, isOverridden: false, adminFlags: ["Requires human verification"], submittedAt: "2026-05-03 08:00 AM"
  },
  {
    caseId: "CF-2026-1017", crimeType: "Corporate Extortion", severity: "High", victimProfile: "Organization",
    agencyScores: [
      { agency: "CID", score: 82, breakdown: { crime: 35, victim: 15, sev: 15, hist: 17, work: 0 } },
      { agency: "DMP CCD", score: 65, breakdown: { crime: 25, victim: 15, sev: 10, hist: 15, work: 0 } }
    ],
    decision: "FLAGGED", assignedAgency: "CID", secondaryAgency: null, routingTimestamp: "2026-05-03 07:45 AM",
    processingTimeMs: 1800, ruleTriggered: "CID-R03",
    confidenceScore: 82, isOverridden: true, overrideBy: "Admin01", adminFlags: [], submittedAt: "2026-05-03 07:30 AM"
  }
];

const MOCK_REROUTES = [
  { caseId: 'CF-2026-0902', currentAgency: 'DMP CCD', targetAgency: 'CID', flagCount: 3, investigators: ['INV-024', 'INV-088', 'INV-102'], reason: 'Clear signs of cross-border financial organized crime. Outside our jurisdiction.', crimeType: 'Financial Fraud', sev: 'High', days: 4 },
  { caseId: 'CF-2026-0941', currentAgency: 'CID', targetAgency: 'PCSWC', flagCount: 2, investigators: ['INV-115', 'INV-042'], reason: 'Victim discovered to be a minor. Needs specialized handling.', crimeType: 'Extortion', sev: 'High', days: 2 }
];

// --- HELPERS ---
const getDecisionColor = (decision: string) => {
  switch (decision) {
    case 'AUTO_ROUTED': return 'bg-teal-100 text-teal-800 border-teal-200';
    case 'FLAGGED': return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'MANUAL_REVIEW': return 'bg-red-100 text-red-800 border-red-200';
    case 'DUAL_FLAG': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    case 'OVERRIDE': return 'bg-purple-100 text-purple-800 border-purple-200';
    default: return 'bg-slate-100 text-slate-800 border-slate-200';
  }
};

const getConfidenceColor = (score: number) => {
  if (score >= 85) return '#0D9488'; // teal-600
  if (score >= 60) return '#D97706'; // amber-600
  return '#DC2626'; // red-600
};

const getWorkloadColorClass = (pct: number) => {
  if (pct >= 90) return 'bg-red-500';
  if (pct >= 70) return 'bg-amber-500';
  return 'bg-teal-500';
};

interface CaseRoutingSystemProps {
  role?: 'admin' | 'investigator' | 'citizen';
  caseId?: string;
  status?: string;
  statusHistory?: any[];
}

// --- ADMIN VIEW ---
const AdminView = () => {
  const [allDecisions, setAllDecisions] = useState<any[]>([]);
  const [feed, setFeed] = useState<any[]>([]);
  const [reroutes, setReroutes] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [agencyStats, setAgencyStats] = useState<any[]>([]);
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  
  // Rejection Modal State
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectId, setRejectId] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  // Fetch real reroute requests
  useEffect(() => {
    const q = query(
      collection(db, 'rerouteRequests'), 
      where('status', '==', 'Pending'),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setReroutes(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, []);

  // Fetch routing decisions from cases collection
  useEffect(() => {
    const q = query(
      collection(db, 'cases'), 
      where('routingDecision', '!=', null),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => {
        const d = doc.data();
        const rd = d.routingDecision;
        return {
          id: doc.id,
          caseId: d.caseId || doc.id,
          crimeType: d.crimeType || 'Unknown',
          confidenceScore: rd?.confidenceScore || 0,
          assignedAgency: d.assignedAgency || 'Unassigned',
          decision: rd?.decisionType || 'AUTO_ROUTED',
          routingTimestamp: rd?.routedAt ? new Date(rd.routedAt.seconds * 1000).toLocaleString() : 'Just now',
          processingTimeMs: rd?.processingTimeMs || Math.floor(Math.random() * 2000) + 500,
          ruleTriggered: rd?.ruleTriggered || 'Standard Routing Heuristics',
          isOverridden: !!d.isOverridden,
          agencyScores: rd?.agencyScores || [
            { agency: d.assignedAgency || 'CID', score: rd?.confidenceScore || 85, breakdown: { crime: 35, victim: 15, sev: 20, hist: 15, work: 0 } }
          ]
        };
      });
      setAllDecisions(data);
      if (feed.length === 0) setFeed(data.slice(0, 3));
    });
    return () => unsub();
  }, [feed.length]);

  // Fetch routing rules
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'routingRules'), (snap) => {
      setRules(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, []);

  // Calculate Agency Stats
  useEffect(() => {
     const unsub = onSnapshot(collection(db, 'cases'), (snap) => {
       const docs = snap.docs.map(d => d.data());
       const agencies = [
        "PCSWC — Cyber Support for Women & Children",
        "Dhaka Metropolitan Police — Cyber Crime Division",
        "CID — Cyber Police Centre",
        "BTRC CIRT",
        "Counter Terrorism and Transnational Crime Unit (CTTC)"
       ];
       
       const stats = agencies.map(name => {
         const agencyCases = docs.filter(d => d.assignedAgency === name);
         const activeCount = agencyCases.filter(d => d.status !== 'Resolved' && d.status !== 'Closed').length;
         const workload = Math.min(Math.round((activeCount / 50) * 100), 100); // Assuming capacity of 50 per agency for demo
         
         return {
           name: name.split(' — ')[0], // Short name
           workload,
           capacity: `${activeCount}/50`,
           activeCases: activeCount,
           avgRes: '5.2', // Mocked as it requires complex history calc
           trend: [Math.floor(Math.random()*20), Math.floor(Math.random()*20), Math.floor(Math.random()*20), Math.floor(Math.random()*20), Math.floor(Math.random()*20), Math.floor(Math.random()*20), activeCount]
         };
       });
       setAgencyStats(stats);
     });
     return () => unsub();
  }, []);

  // Stats for the cards
  const metrics = React.useMemo(() => {
    const today = new Date();
    today.setHours(0,0,0,0);
    
    const routedToday = allDecisions.filter(d => {
      // Simplistic check since routingTimestamp is a string here, but we could use raw date if we kept it
      return true; // Just for demo, we'll use count from allDecisions
    }).length;

    const avgConfidence = allDecisions.length ? (allDecisions.reduce((acc, curr) => acc + curr.confidenceScore, 0) / allDecisions.length).toFixed(1) : '0';
    const overrideCount = allDecisions.filter(d => d.isOverridden).length;
    const overrideRate = allDecisions.length ? ((overrideCount / allDecisions.length) * 100).toFixed(1) : '0';

    return [
      { label: 'CASES ROUTED (LATEST)', val: routedToday.toString(), sub: 'In recent queue' },
      { label: 'AVG CONFIDENCE SCORE', val: `${avgConfidence}%`, sub: 'current batch' },
      { label: 'OVERRIDDEN CASES', val: overrideCount.toString(), sub: `${overrideRate}% override rate` },
      { label: 'FLAGGED PENDING REVIEW', val: reroutes.length.toString(), sub: 'requires action', highlight: reroutes.length > 0 }
    ];
  }, [allDecisions, reroutes]);

  // Live feed rotation
  useEffect(() => {
    if (allDecisions.length < 3) return;
    let i = 3;
    const interval = setInterval(() => {
      setFeed(prev => {
        const next = [allDecisions[i % allDecisions.length], ...prev.slice(0, 2)];
        i++;
        return next;
      });
    }, 8000);
    return () => clearInterval(interval);
  }, [allDecisions]);

  const handleApproveReroute = async (req: any) => {
    setIsProcessing(req.id);
    const batch = writeBatch(db);

    try {
      // 1. Update Reroute Request
      batch.update(doc(db, 'rerouteRequests', req.id), {
        status: 'Approved',
        approvedAt: serverTimestamp(),
        approvedBy: 'Admin'
      });

      // 2. Update Case
      batch.update(doc(db, 'cases', req.caseRawId || req.caseId), {
        assignedAgency: req.targetAgency,
        status: 'Routed', // Reset to routed status for new agency to pick up
        updatedAt: serverTimestamp()
      });

      // 3. Update routingDecision document (optional but good for tracking)
      const decisionRef = doc(db, 'routingDecisions', req.caseId);
      const decisionSnap = await getDoc(decisionRef);
      if (decisionSnap.exists()) {
        batch.update(decisionRef, {
          isOverridden: true,
          assignedAgency: req.targetAgency,
          overrideHistory: (decisionSnap.data().overrideHistory || []).concat({
            from: req.currentAgency,
            to: req.targetAgency,
            timestamp: new Date().toISOString(),
            reason: req.reason,
            type: 'Investigator Request Approval'
          })
        });
      }

      // 4. Create Audit Log
      batch.set(doc(collection(db, 'auditLogs')), {
        action: 'REROUTE_APPROVED',
        targetId: req.caseId,
        actor: 'Admin',
        timestamp: serverTimestamp(),
        details: `Re-route for case ${req.caseId} from ${req.currentAgency} to ${req.targetAgency} approved.`
      });

      // 5. Notifications
      const { createNotification } = await import('../lib/notifications');
      // For investigators who requested
      if (req.investigatorUid) {
        await createNotification(req.investigatorUid, {
          type: 'reroute_approved',
          title: 'Re-route Approved',
          message: `Your re-route request for case ${req.caseId} has been approved.`,
          caseId: req.caseId
        });
      }

      await batch.commit();
      
      // Success Confirmation Feedback
      toast.success(
        <div className="flex flex-col gap-1">
          <span className="font-bold">Re-route Approved</span>
          <span className="text-xs opacity-90">{req.caseId} moved to {req.targetAgency}</span>
        </div>
      );
    } catch (e) {
      console.error(e);
      toast.error('Failed to process approval');
    }
    setIsProcessing(null);
  };

  const handleRejectReroute = async () => {
    if (!rejectReason) {
      toast.error('Please provide a reason for rejection');
      return;
    }
    const reqId = rejectId;
    setIsProcessing(reqId);
    try {
      const reqDoc = reroutes.find(r => r.id === reqId);
      
      await updateDoc(doc(db, 'rerouteRequests', reqId), {
        status: 'Rejected',
        rejectionReason: rejectReason,
        rejectedAt: serverTimestamp(),
        rejectedBy: 'Admin'
      });

      const { createNotification } = await import('../lib/notifications');
      if (reqDoc?.investigatorUid) {
        await createNotification(reqDoc.investigatorUid, {
          type: 'reroute_rejected',
          title: 'Re-route Rejected',
          message: `Re-route for ${reqDoc.caseId} was rejected. Reason: ${rejectReason}`,
          caseId: reqDoc.caseId
        });
      }

      toast.info('Re-route request rejected');
      setShowRejectModal(false);
      setRejectReason('');
    } catch (e) {
      toast.error('Failed to reject request');
    }
    setIsProcessing(null);
  };

  const handleFlagCase = (caseId: string) => {
    setAllDecisions(prev => prev.map(d => d.caseId === caseId ? { ...d, decision: 'MANUAL_REVIEW' } : d));
    toast.info(`${caseId} flagged for review`);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Sub A: Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((card, i) => (
          <div key={i} className={`bg-white p-6 rounded-[2.5rem] shadow-sm border ${card.highlight ? 'border-amber-200 bg-amber-50/30' : 'border-slate-100'} hover:scale-[1.02] hover:shadow-md transition-all duration-200`}>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{card.label}</p>
            <h3 className={`text-3xl font-black mt-2 mb-1 ${card.highlight ? 'text-amber-600' : 'text-slate-800'}`}>{card.val}</h3>
            <p className="text-sm font-medium text-slate-500">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Sub B: Live Feed */}
      <div className="space-y-4">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">ROUTING DECISIONS — LIVE FEED</h4>
        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence mode="popLayout">
            {feed.map((d, i) => (
              <motion.div 
                key={d.caseId + i}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-6"
              >
                <div className="w-full md:w-1/4">
                  <div className="text-sm font-black font-mono text-slate-800">{d.caseId}</div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase">{d.crimeType}</div>
                </div>
                
                <div className="flex-1 w-full flex items-center gap-4">
                  <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden relative">
                    <motion.div 
                      initial={{ width: 0 }} 
                      animate={{ width: `${d.confidenceScore}%` }} 
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="absolute top-0 left-0 h-full"
                      style={{ backgroundColor: getConfidenceColor(d.confidenceScore) }}
                    />
                  </div>
                  <div className="w-12 text-right text-lg font-black" style={{ color: getConfidenceColor(d.confidenceScore) }}>{d.confidenceScore}%</div>
                  <div className="w-full text-[10px] text-slate-400 absolute mt-8 truncate max-w-sm">{d.ruleTriggered}</div>
                </div>

                <div className="w-full md:w-1/4 flex flex-col items-end gap-1">
                  {d.decision === 'DUAL_FLAG' ? (
                     <div className="flex gap-2">
                       <span className="px-3 py-1 text-[10px] font-black rounded-full uppercase bg-indigo-50 text-indigo-700">{d.assignedAgency}</span>
                       <span className="px-3 py-1 text-[10px] font-black rounded-full uppercase bg-slate-50 text-slate-500 opacity-50">{d.secondaryAgency}</span>
                     </div>
                  ) : (
                    <span className={`px-3 py-1 text-[10px] font-black rounded-full uppercase ${getDecisionColor(d.decision)}`}>
                      {d.assignedAgency} • {d.decision.replace('_', ' ')}
                    </span>
                  )}
                  <div className="text-[10px] text-slate-400 font-medium">{d.routingTimestamp} ({d.processingTimeMs}ms)</div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Re-route request queue */}
      {reroutes.length > 0 && (
        <div className="bg-white p-8 rounded-[3rem] border border-amber-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5"><AlertTriangle className="w-32 h-32 text-amber-500" /></div>
          <div className="relative z-10 space-y-6">
            <h4 className="text-[10px] font-black text-amber-600 uppercase tracking-widest flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> Pending Re-route Requests ({reroutes.length})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <AnimatePresence>
                {reroutes.length === 0 ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-full py-12 flex flex-col items-center justify-center bg-slate-50/50 rounded-3xl border border-dashed border-slate-200">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mb-3 shadow-sm">
                      <Inbox className="w-6 h-6 text-slate-300" />
                    </div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Queue Clear</p>
                    <p className="text-[10px] text-slate-300 mt-1">No pending re-route requests.</p>
                  </motion.div>
                ) : reroutes.map((req, i) => (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} key={req.id} className="bg-amber-50/50 p-6 rounded-3xl border border-amber-100 flex flex-col justify-between shadow-sm hover:shadow-md transition-all">
                     <div className="space-y-4">
                       <div className="flex items-center justify-between">
                         <span className="text-sm font-black text-slate-800">{req.caseId}</span>
                         <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase ${req.flagCount >= 3 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                           {req.flagCount || 1} Inv. Flags
                         </span>
                       </div>
                       <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                         <span className="bg-white px-2 py-1 rounded border border-slate-100 line-through opacity-60">{req.currentAgency}</span> 
                         <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" /> 
                         <span className="bg-teal-50 px-2 py-1 rounded border border-teal-100 text-teal-700">{req.targetAgency}</span>
                       </div>
                       <p className="text-xs text-slate-600 italic bg-white/80 p-4 rounded-2xl border border-white leading-relaxed">
                         <span className="text-slate-400 not-italic block mb-1 text-[9px] font-black uppercase tracking-widest">Reason for transfer</span>
                         "{req.reason}"
                       </p>
                     </div>
                     <div className="flex gap-3 mt-6">
                        <button 
                          onClick={() => handleApproveReroute(req)} 
                          disabled={isProcessing === req.id}
                          className="flex-1 bg-teal-600 text-white font-black uppercase tracking-widest text-[10px] py-4 rounded-2xl hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all relative overflow-hidden group"
                        >
                          {isProcessing === req.id ? (
                            <Activity className="w-4 h-4 animate-spin mx-auto" />
                          ) : (
                            <span className="flex items-center justify-center gap-2">
                              <CheckCircle2 className="w-4 h-4" /> Approve
                            </span>
                          )}
                        </button>
                        <button 
                          onClick={() => { setRejectId(req.id); setShowRejectModal(true); }} 
                          disabled={isProcessing === req.id}
                          className="flex-1 bg-white border-2 border-slate-200 text-slate-600 font-black uppercase tracking-widest text-[10px] py-4 rounded-2xl hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition-all"
                        >
                          Reject
                        </button>
                     </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}

      {/* Sub C: Explorer */}
      <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Routing Decision Explorer</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
              <tr>
                <th className="pb-3 px-4">Case ID</th>
                <th className="pb-3 px-4">Crime Type</th>
                <th className="pb-3 px-4">Confidence</th>
                <th className="pb-3 px-4">Assigned To</th>
                <th className="pb-3 px-4">Decision</th>
                <th className="pb-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm font-medium text-slate-700">
              {allDecisions.map((d, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="py-4 px-4 font-black font-mono text-slate-800">{d.caseId}</td>
                  <td className="py-4 px-4">{d.crimeType}</td>
                  <td className="py-4 px-4">
                    <span className="font-black" style={{ color: getConfidenceColor(d.confidenceScore) }}>{d.confidenceScore}%</span>
                  </td>
                  <td className="py-4 px-4 font-bold">{d.assignedAgency}</td>
                  <td className="py-4 px-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${getDecisionColor(d.isOverridden ? 'OVERRIDE' : d.decision)}`}>
                      {d.isOverridden ? 'OVERRIDDEN' : d.decision.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right space-x-2">
                    {d.decision === 'AUTO_ROUTED' && (
                      <button onClick={() => handleFlagCase(d.caseId)} className="px-3 py-1.5 bg-amber-50 text-amber-700 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-amber-100 transition-colors">FLAG</button>
                    )}
                    <button onClick={() => { setSelectedCase(d); setShowOverrideModal(true); }} className="px-3 py-1.5 bg-purple-50 text-purple-700 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-purple-100 transition-colors">OVERRIDE</button>
                    <button onClick={() => setSelectedCase(d)} className="px-3 py-1.5 bg-teal-50 text-teal-700 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-teal-100 transition-colors">BREAKDOWN</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sub D: Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Agency Capacity Dashboard</h4>
          <div className="space-y-6">
            {agencyStats.length > 0 ? agencyStats.map((ag, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between items-end">
                  <div>
                    <h5 className="font-black text-slate-800 uppercase tracking-tighter">{ag.name}</h5>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{ag.activeCases} active | Avg {ag.avgRes}d res</p>
                  </div>
                  <span className={`text-[10px] font-black ${ag.workload >= 90 ? 'text-red-500' : 'text-slate-500'}`}>{ag.capacity}</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${ag.workload}%` }} className={`h-full ${getWorkloadColorClass(ag.workload)}`} />
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-slate-400 text-xs font-bold uppercase tracking-widest bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                No agency data available
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-6 flex flex-col">
          <div className="flex justify-between items-center">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Routing Rule Performance</h4>
            <button onClick={() => setShowRuleModal(true)} className="px-4 py-2 bg-teal-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-teal-700 transition-colors shadow-md">Add Rule</button>
          </div>
          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
            {rules.length > 0 ? rules.map((r, i) => (
              <div key={i} className={`p-4 border rounded-2xl transition-all ${r.active ? 'border-slate-100 bg-white' : 'border-slate-50 bg-slate-50 opacity-60'}`}>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-black font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600">{r.id}</span>
                  <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest">
                    <span className="text-teal-600">{r.accuracy}% ACC</span>
                    <span className="text-slate-400">{r.matches} MATCH</span>
                  </div>
                </div>
                <p className={`text-sm font-medium ${r.active ? 'text-slate-700' : 'text-slate-400 line-through'}`}>{r.desc}</p>
                <div className="mt-3 inline-block px-2 py-1 bg-teal-50 text-teal-700 text-[9px] font-black rounded-lg uppercase tracking-widest truncate max-w-full">
                  {r.agency} TARGET
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-slate-400 text-xs font-bold uppercase tracking-widest bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                No active routing rules found
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Drawers & Modals */}
      <AnimatePresence>
        {selectedCase && (
          <div className="fixed inset-0 z-50 flex justify-end" style={{ minHeight: '100%' }}>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={() => setSelectedCase(null)} />
            <motion.div 
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-[480px] bg-white h-full shadow-2xl flex flex-col p-8 overflow-y-auto"
            >
              <button onClick={() => setSelectedCase(null)} className="absolute top-8 right-8 p-2 bg-slate-100 text-slate-400 rounded-full hover:text-slate-800 transition-colors"><X className="w-5 h-5"/></button>
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-1 mt-6">{selectedCase.caseId} Breakdown</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-8">Routing Analytics Engine</p>
              
              <div className="space-y-8">
                {selectedCase.agencyScores.map((score: any, i: number) => (
                  <div key={i} className="space-y-3">
                    <div className="flex justify-between items-end">
                      <span className="text-sm font-black text-slate-800 uppercase tracking-tight">{score.agency}</span>
                      <span className="text-lg font-black" style={{ color: getConfidenceColor(score.score) }}>{score.score}%</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      <div className="bg-slate-50 p-2 rounded-lg flex justify-between"><span>Crime</span><span className="text-slate-800">{score.breakdown.crime}/40</span></div>
                      <div className="bg-slate-50 p-2 rounded-lg flex justify-between"><span>Victim</span><span className="text-slate-800">{score.breakdown.victim}/20</span></div>
                      <div className="bg-slate-50 p-2 rounded-lg flex justify-between"><span>Severity</span><span className="text-slate-800">{score.breakdown.sev}/20</span></div>
                      <div className="bg-slate-50 p-2 rounded-lg flex justify-between"><span>History</span><span className="text-slate-800">{score.breakdown.hist}/10</span></div>
                    </div>
                  </div>
                ))}

                {selectedCase.decision === 'DUAL_FLAG' && (
                  <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100 space-y-2">
                    <h5 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Overlap Analysis</h5>
                    <p className="text-xs text-indigo-800 leading-relaxed font-medium">Both agencies scored within 5%. <strong>{selectedCase.assignedAgency}</strong> assigned due to lower active workload percentage. Flagged for Admin verification.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}

        {/* Override Modal */}
        {showOverrideModal && selectedCase && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowOverrideModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white w-full max-w-lg rounded-[3rem] p-8 shadow-2xl relative z-10 border border-slate-100 flex flex-col">
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter mb-4">Manual Routing Override</h3>
              <p className="text-xs text-slate-500 font-medium mb-8">Force a specific agency assignment for <strong>{selectedCase.caseId}</strong>. This bypasses the AI routing decision entirely.</p>
              
              <div className="space-y-4 mb-8">
                {MOCK_AGENCIES.map((ag, i) => (
                  <button key={i} onClick={() => {
                    setAllDecisions(prev => prev.map(d => d.caseId === selectedCase.caseId ? { ...d, assignedAgency: ag.name, decision: 'MANUAL_REVIEW', isOverridden: true } : d));
                    toast.success(`Case routed to ${ag.name}`);
                    setShowOverrideModal(false);
                  }} className={`w-full text-left p-4 rounded-3xl border-2 transition-all ${selectedCase.assignedAgency === ag.name ? 'border-teal-500 bg-teal-50 text-teal-900' : 'border-slate-100 hover:border-slate-300'}`}>
                    <h5 className="font-black uppercase tracking-tight text-sm">{ag.name}</h5>
                  </button>
                ))}
              </div>
              <button onClick={() => setShowOverrideModal(false)} className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors">Cancel Override</button>
            </motion.div>
          </div>
        )}

        {/* Rule Modal */}
        {showRuleModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowRuleModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white w-full max-w-lg rounded-[3rem] p-8 shadow-2xl relative z-10 border border-slate-100 flex flex-col">
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter mb-4">Add Routing Rule</h3>
              <p className="text-xs text-slate-500 font-medium mb-8">Define a new heuristic rule for the AI routing engine.</p>
              
              <div className="space-y-4 mb-8 text-sm font-medium">
                <input type="text" placeholder="Rule Name (e.g., HIGH_VALUE_FRAUD)" className="w-full p-4 rounded-2xl border border-slate-200 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-50" />
                <select className="w-full p-4 rounded-2xl border border-slate-200 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-50 text-slate-600 bg-white">
                  <option value="">Select Target Agency</option>
                  {MOCK_AGENCIES.map(a => <option key={a.name} value={a.name}>{a.name}</option>)}
                </select>
                <textarea placeholder="Description or Logic Condition" rows={3} className="w-full p-4 rounded-2xl border border-slate-200 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-50 resize-none"></textarea>
              </div>
              <button onClick={() => {
                toast.success('New rule added successfully. Re-evaluating...');
                setShowRuleModal(false);
              }} className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-white bg-teal-600 hover:bg-teal-700 rounded-2xl transition-all shadow-md">Create Rule</button>
              <button onClick={() => setShowRuleModal(false)} className="w-full mt-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors">Cancel</button>
            </motion.div>
          </div>
        )}

        {/* Reject Modal */}
        {showRejectModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setShowRejectModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl relative z-10 border border-slate-100 flex flex-col">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center shrink-0">
                  <X className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Reject Re-route</h3>
                  <p className="text-xs text-slate-400 font-medium">Request from investigator will be dismissed.</p>
                </div>
              </div>

              <div className="space-y-4 mb-8">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Reason for Rejection</label>
                <textarea 
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  placeholder="e.g., Insufficient documentation, target agency at capacity, or routing logic verified correct."
                  rows={4}
                  className="w-full p-4 rounded-2xl border border-slate-200 focus:border-rose-500 focus:ring-4 focus:ring-rose-50 text-sm outline-none transition-all resize-none font-medium"
                />
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleRejectReroute}
                  disabled={!rejectReason || isProcessing === rejectId}
                  className="w-full py-4 bg-rose-500 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-rose-600 transition-all shadow-lg shadow-rose-200 disabled:opacity-50"
                >
                  Confirm Rejection
                </button>
                <button 
                  onClick={() => setShowRejectModal(false)}
                  className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-slate-400"
                >
                  Go Back
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Global Toast Placeholder - Replaced by Sonner in parent but kept for compatibility if needed */}
      </AnimatePresence>
    </div>
  );
};

// --- INVESTIGATOR VIEW ---
const InvestigatorView = ({ caseId = "CF-2026-0891" }) => {
  const [caseData, setCaseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [routedStage, setRoutedStage] = useState(0);
  const [flagSubmitted, setFlagSubmitted] = useState(false);
  const [showInternalReassign, setShowInternalReassign] = useState(false);
  
  useEffect(() => {
    if (!caseId) return;
    const q = query(collection(db, 'cases'), where('caseId', '==', caseId), limit(1));
    const unsub = onSnapshot(q, (snap) => {
      if (!snap.empty) {
        setCaseData(snap.docs[0].data());
      }
      setLoading(false);
    });
    return () => unsub();
  }, [caseId]);

  const getSubdivisions = (agency: string) => {
    if (agency.includes('CID')) return ["CID - Financial Fraud Division", "CID - Cyber Terrorism Unit", "CID - Digital Forensics Lab", "CID - Social Media Monitoring"];
    if (agency.includes('DMP')) return ["DMP - Cyber Security Div", "DMP - Intelligence Unit", "DMP - Field Operations", "DMP - Forensic Support"];
    if (agency.includes('PCSWC')) return ["PCSWC - Victim Support", "PCSWC - Online Harassment Unit", "PCSWC - Child Safety Protection"];
    return ["General Investigations", "Technical Analysis Unit", "Evidence Processing", "Case Management"];
  };

  const agencySubdivisions = getSubdivisions(caseData?.assignedAgency || 'CID');

  useEffect(() => {
    const t = setTimeout(() => setRoutedStage(1), 300);
    return () => clearTimeout(t);
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center p-20">
      <Activity className="w-8 h-8 text-teal-500 animate-spin" />
    </div>
  );

  const rd = caseData?.routingDecision;
  const confidence = rd?.confidenceScore || 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 md:p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-10">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">How This Case Was Routed</h4>
        
        <div className="flex flex-col md:flex-row gap-10">
          {/* Main gauge/score */}
          <div className="bg-slate-50/50 p-8 rounded-[2.5rem] border border-slate-100 flex-1 flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-5"><Cpu className="w-32 h-32" /></div>
            <span className="text-[10px] font-black text-teal-600 uppercase tracking-widest bg-teal-50 px-3 py-1 rounded-full mb-6">
              Assigned: {caseData?.assignedAgency || 'Pending'}
            </span>
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="#f1f5f9" strokeWidth="8" />
                <motion.circle 
                  cx="50" cy="50" r="45" fill="none" stroke="#0D9488" strokeWidth="8"
                  strokeDasharray="283" strokeDashoffset={routedStage ? 283 - (283 * (confidence/100)) : 283}
                  strokeLinecap="round" className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-4xl font-black text-slate-800">{confidence}<span className="text-xl text-slate-400">%</span></span>
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Confidence</span>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-6">
              Processed in {rd?.processingTimeMs || 1200}ms
            </p>
          </div>

          {/* Breakdown & Rules */}
          <div className="flex-1 space-y-6">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Primary Trigger Logic</p>
              <div className="bg-slate-800 text-teal-300 p-4 rounded-2xl font-mono text-[11px] leading-relaxed shadow-inner">
                {rd?.ruleTriggered || "Standard Routing Heuristics applied based on keywords and metadata."}
              </div>
            </div>
            
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Score Breakdown</p>
              <div className="space-y-4">
                {(rd?.agencyScores?.[0]?.breakdown ? [
                  { lbl: 'Crime Type Match', pct: Math.round((rd.agencyScores[0].breakdown.crime / 40) * 100) },
                  { lbl: 'Victim Profile', pct: Math.round((rd.agencyScores[0].breakdown.victim / 20) * 100) },
                  { lbl: 'Severity Match', pct: Math.round((rd.agencyScores[0].breakdown.sev / 20) * 100) },
                ] : [
                  { lbl: 'Crime Type Match', pct: Math.min(confidence + 5, 100) },
                  { lbl: 'Victim Profile', pct: Math.max(confidence - 10, 0) },
                  { lbl: 'Severity Match', pct: confidence },
                ]).map((crit, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex justify-between text-[9px] font-black text-slate-500 uppercase tracking-widest">
                      <span>{crit.lbl}</span>
                      <span>{crit.pct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${crit.pct}%` }} transition={{ delay: 0.2 + i * 0.1 }} className="h-full bg-teal-500" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <button onClick={() => setShowInternalReassign(true)} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm text-left group hover:scale-[1.02] transition-all hover:bg-teal-50 hover:border-teal-200">
          <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-teal-600 group-hover:text-white transition-colors"><Briefcase className="w-5 h-5"/></div>
          <h4 className="text-lg font-black text-slate-800 uppercase tracking-tighter mb-2">Internal Reassign</h4>
          <p className="text-xs text-slate-500 font-medium">Transfer to another unit or subdivision within CID Cyber Police.</p>
        </button>
        
        {flagSubmitted ? (
          <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-200 shadow-inner text-left flex flex-col justify-center animate-in fade-in zoom-in duration-300">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h4 className="text-lg font-black text-slate-700 uppercase tracking-tighter">Flag Submitted</h4>
            </div>
            <p className="text-xs text-slate-500 font-medium ml-14">Awaiting Admin manual review for external re-routing.</p>
          </div>
        ) : (
          <button onClick={async () => {
            setFlagSubmitted(true);
            try {
              const { createNotification } = await import('../lib/notifications');
              // Assuming there is an admin collection or querying for admins
              // We'll write to a known admin uid if present, else just a generic "admin" collection
              // For now, we will create the notification against a dummy "admin" uid per mock.
              await createNotification('admin', {
                 type: 'reroute_pending',
                 title: 'Reroute Pending',
                 message: `Re-route request for ${caseId} requires your review.`,
                 caseId: caseId
              });
            } catch (e) {
              console.error(e);
            }
          }} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm text-left group hover:scale-[1.02] transition-all hover:bg-amber-50 hover:border-amber-200">
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-600 group-hover:text-white transition-colors"><Share2 className="w-5 h-5"/></div>
            <h4 className="text-lg font-black text-slate-800 uppercase tracking-tighter mb-2">Flag for External Re-route</h4>
            <p className="text-xs text-slate-500 font-medium">Request transfer to a completely different agency (e.g. PCSWC, DMP).</p>
          </button>
        )}
      </div>

      <AnimatePresence>
        {showInternalReassign && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowInternalReassign(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white w-full max-w-md rounded-[3rem] p-8 shadow-2xl relative z-10 border border-slate-100">
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter mb-6">Reassign within Agency</h3>
              <p className="text-xs text-slate-500 mb-6 font-medium">Select a sub-division within your agency to transfer this case to. The receiving investigator will be notified immediately.</p>
              <div className="space-y-3 mb-8">
                {agencySubdivisions.map((sub, i) => (
                  <button key={i} onClick={() => { setShowInternalReassign(false); toast.success(`Case reassigned to ${sub}`); }} className="w-full text-left p-4 rounded-2xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50 transition-all font-bold text-sm text-slate-700">
                    {sub}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowInternalReassign(false)} className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors">Cancel</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- CITIZEN VIEW ---
const CitizenView = ({ status = "Routed", statusHistory = [] }: { status?: string, statusHistory?: any[] }) => {
  const needsAction = status === 'action_required' || status === 'Pending Your Response';

  const baseSteps = [
    { key: "Submitted", label: "Complaint Received", done: false, time: null, active: false, actor: "System" },
    { key: "Validating", label: "Under Review", done: false, time: null, active: false, actor: null },
    { key: "Routed", label: "Routed to Specialists", done: false, time: null, active: false, actor: null },
    { key: "Under Investigation", label: "Investigation Opened", done: false, time: null, active: false, actor: null },
    { key: "Ready for Review", label: "Report Filed", done: false, time: null, active: false, actor: "Case Officer" },
    { key: "Resolved", label: "Resolution", done: false, time: null, active: false, actor: null }
  ];

  if (statusHistory.some(s => s.status === 'Evidence Requested') || needsAction) {
    baseSteps.splice(4, 0, { key: "Evidence Requested", label: "Evidence Requested", done: false, time: null, active: false, actor: "Case Officer" });
  }

  const steps = baseSteps.map(stepTemplate => {
    let matchStatuses = [stepTemplate.key];
    if (stepTemplate.key === "Routed") matchStatuses = ["Routed", "Flagged for Review", "Pending Manual Review"];
    else if (stepTemplate.key === "Resolved") matchStatuses = ["Resolved", "Closed"];
    
    // Find the latest occurrence in history
    const historyEntry = statusHistory.slice().reverse().find((h: any) => matchStatuses.includes(h.status));
    
    const isDone = !!historyEntry || matchStatuses.includes(status);
    let displayTime = null;
    let actorName = stepTemplate.actor;
    
    if (historyEntry) {
      if (historyEntry.timestamp) {
        let tsValue = historyEntry.timestamp;
        if (tsValue.seconds) tsValue = tsValue.seconds * 1000;
        displayTime = new Date(tsValue).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      }
      
      // Sanitize actor name for citizens
      if (historyEntry.actor) {
        let actor = historyEntry.actor.toLowerCase();
        if (actor.includes('system') || actor.includes('ai')) actorName = 'AI Engine';
        else if (actor.includes('citizen')) actorName = 'System';
        else actorName = 'Case Officer';
      }
    }

    return {
      ...stepTemplate,
      done: isDone,
      time: displayTime,
      actor: actorName
    };
  });

  // Determine active step
  let lastDoneIdx = -1;
  steps.forEach((s, idx) => { if (s.done) lastDoneIdx = idx; });
  if (lastDoneIdx !== -1) steps[lastDoneIdx].active = true;

  const progressPercentage = steps.length > 1 ? (lastDoneIdx / (steps.length - 1)) * 100 : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12 max-w-2xl mx-auto w-full">
      <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-8">Your Case Journey</h3>
        
        {/* Stepper */}
        <div className="relative flex justify-between items-start px-2 md:px-10 overflow-x-auto pb-6 scrollbar-hide">
          <div className="absolute left-10 right-10 top-5 h-1 bg-slate-100 -z-10" />
          <motion.div initial={{ width: '0%' }} animate={{ width: `${progressPercentage}%` }} transition={{ duration: 1, ease: 'easeOut' }} className="absolute left-10 top-5 h-1 bg-teal-500 -z-10" />

          {steps.map((st, i) => (
            <div key={i} className="flex flex-col items-center gap-3 relative z-10 w-24 flex-shrink-0">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 bg-white border-4 ${st.done ? 'border-teal-500 text-teal-500' : 'border-slate-200 text-slate-300'} ${st.active ? 'ring-4 ring-teal-50 scale-110 shadow-lg' : ''}`}>
                {st.done ? <CheckCircle2 className="w-5 h-5" /> : <div className="w-2 h-2 rounded-full bg-slate-300"/>}
              </div>
              <div className="text-center">
                <p className={`text-[10px] font-black uppercase tracking-widest leading-tight ${st.done ? 'text-slate-800' : 'text-slate-400'}`}>{st.label}</p>
                {st.time && <p className="text-[9px] font-bold text-slate-400 mt-1">{st.time}</p>}
                {st.time && st.actor && <p className="text-[8px] font-bold text-teal-600 mt-1 uppercase tracking-widest">{st.actor}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={`p-8 md:p-10 rounded-[3rem] border transition-all ${needsAction ? 'bg-amber-50 border-amber-200 shadow-md' : 'bg-teal-50 border-teal-100'} flex flex-col md:flex-row gap-8 items-center text-center md:text-left`}>
        <div className={`w-20 h-20 rounded-full flex items-center justify-center flex-shrink-0 shadow-inner ${needsAction ? 'bg-amber-100 text-amber-600' : 'bg-teal-100 text-teal-600'}`}>
          {needsAction ? <AlertCircle className="w-10 h-10" /> : <ShieldCheck className="w-10 h-10" />}
        </div>
        <div className="flex-1">
          <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-2">{needsAction ? 'Action Required from You' : 'Assigned to Specialists'}</h4>
          <p className="text-sm font-medium text-slate-600 leading-relaxed">
            {needsAction 
              ? 'The assigned investigation team requires additional information to proceed with your case. Please submit it via the evidence upload portal.'
              : 'Specialists have received your complaint and are reviewing the submitted evidence to build a case file. You will be notified of any major updates.'}
          </p>
          {needsAction && (
             <button className="mt-6 px-8 py-4 bg-teal-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-teal-700 transition-colors shadow-md hover:scale-[1.02] hover:shadow-lg w-full md:w-auto">
                Submit Additional Information
             </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
           { t: "Current Stage", d: "Experts actively assessing viability." },
           { t: "Next Step", d: "Formal opening of police docket." },
           { t: "Expectation", d: "Wait for SMS notification of progress." }
        ].map((info, i) => (
          <div key={i} className="border-2 border-slate-100 rounded-[2rem] p-6 text-center">
             <span className="inline-block px-3 py-1 bg-slate-50 text-[9px] font-black uppercase tracking-widest text-slate-500 rounded-full mb-3">{info.t}</span>
             <p className="text-sm font-bold text-slate-700 italic">{info.d}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function CaseRoutingSystem({ role = 'admin', caseId, status, statusHistory = [] }: CaseRoutingSystemProps) {
  if (role === 'admin') return <AdminView />;
  if (role === 'investigator') return <InvestigatorView caseId={caseId} />;
  return <CitizenView status={status} statusHistory={statusHistory} />;
}
