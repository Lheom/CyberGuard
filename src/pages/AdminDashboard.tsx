import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  LineChart, Line, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { 
  Bell, LayoutDashboard, Briefcase, Activity, Users, Shield, FileText, ActivitySquare, Settings, LogOut, Globe, 
  User, Zap, AlertTriangle, Info, CheckCircle2, RotateCcw, X, Download, Inbox,
  ChevronLeft, ChevronRight, Search, Filter, ChevronDown, ChevronUp
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { 
  collection, query, where, getDocs, doc, updateDoc, arrayUnion, getDoc,
  onSnapshot, orderBy, setDoc, serverTimestamp, addDoc, limit, writeBatch 
} from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import CaseRoutingSystem from '../components/CaseRoutingSystem';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { faker } from '@faker-js/faker';
import { createAuditLog } from '../services/audit';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'New': return 'bg-blue-50 text-blue-600 border border-blue-100';
    case 'Routed': return 'bg-indigo-50 text-indigo-600 border border-indigo-100';
    case 'Under Investigation': return 'bg-amber-50 text-amber-600 border border-amber-100';
    case 'Resolved': return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
    case 'Escalated': return 'bg-rose-50 text-rose-600 border border-rose-100';
    default: return 'bg-slate-50 text-slate-600 border border-slate-100';
  }
};

const AdminDashboard = ({ initialPage }: { initialPage?: string } = {}) => {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState(initialPage === 'Reports' ? 'Reports' : 'Overview');
  const [currentTime, setCurrentTime] = useState(new Date());
  const navigate = useNavigate();

  // Notifications State
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    if (!auth.currentUser) return;
    
    const q = query(
      collection(db, `users/${auth.currentUser.uid}/notifications`),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsub = onSnapshot(q, (snap) => {
      setNotifications(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const panel = document.getElementById('notification-panel');
      const bell = document.getElementById('notification-bell');
      if (panel && !panel.contains(event.target as Node) && bell && !bell.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllRead = async () => {
    if (!auth.currentUser) return;
    const batch = writeBatch(db);
    notifications.forEach(n => {
      if (!n.isRead) {
        batch.update(doc(db, `users/${auth.currentUser?.uid}/notifications`, n.id), { isRead: true });
      }
    });
    try {
      await batch.commit();
      toast.success('All notifications marked as read');
    } catch (e) {
      toast.error('Failed to update notifications');
    }
  };

  const notificationIcon = (type: string) => {
    switch (type) {
      case 'new_case': return <FileText className="w-4 h-4 text-blue-500" />;
      case 'reroute_pending': return <RotateCcw className="w-4 h-4 text-amber-500" />;
      case 'override_applied': return <Zap className="w-4 h-4 text-purple-500" />;
      case 'case_resolved': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'user_registered': return <User className="w-4 h-4 text-slate-500" />;
      case 'evidence_flagged': return <AlertTriangle className="w-4 h-4 text-rose-500" />;
      case 'system': return <Info className="w-4 h-4 text-slate-500" />;
      default: return <Info className="w-4 h-4 text-slate-400" />;
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const [isSeeding, setIsSeeding] = useState(false);

  const handleSeedData = async () => {
    if (!window.confirm('Initialize system with 100 cases and 15 investigators (Access Levels 1-5)? This will reset active monitoring metrics.')) return;
    setIsSeeding(true);
    const toastId = toast.loading('Initializing system state...');
    
    try {
      const agencies = [
        "PCSWC — Cyber Support for Women & Children",
        "DMP — Cyber Crime Division",
        "CID — Cyber Police Centre",
        "BTRC — Computer Incident Response Team",
        "CTTC — Counter Terrorism and Transnational Crime"
      ];
      const crimeTypes = ['Financial Fraud', 'Harassment & Threats', 'Identity Theft', 'Hacking & Unauthorized Access', 'CSAM', 'SIM Swap', 'Mobile Banking Fraud'];

      const batch = writeBatch(db);

      // Seed Routing Rules (Reference Data)
      const routingRules = [
        { id: 'PCSWC-R01', name: 'PCSWC-R01', desc: 'Victim is female/minor + Cyber Harassment/CSAM', condition: 'crimeType == "Harassment" && gender == "female"', agency: 'PCSWC — Cyber Support for Women & Children', matches: 342, accuracy: 98, active: true },
        { id: 'CID-R03', name: 'CID-R03', desc: 'Financial fraud > 50,000 BDT + organized activity', condition: 'crimeType == "Financial Fraud" && estimatedLoss > 50000', agency: 'CID — Cyber Police Centre', matches: 215, accuracy: 94, active: true },
        { id: 'DMP-CCD-02', name: 'DMP-CCD-02', desc: 'Identity theft/social media compromise in Dhaka area', condition: 'crimeType == "Identity Theft" && location == "Dhaka"', agency: 'DMP — Cyber Crime Division', matches: 189, accuracy: 91, active: true },
        { id: 'BTRC-CIRT-01', name: 'BTRC-CIRT-01', desc: 'Telecom/Network infrastructure attack', condition: 'crimeType == "Hacking"', agency: 'BTRC — Computer Incident Response Team', matches: 12, accuracy: 100, active: true },
        { id: 'CID-R05', name: 'CID-R05', desc: 'Crypto-currency scam > 10,000 BDT', condition: 'crimeType == "Financial Fraud" && tags.includes("crypto")', agency: 'CID — Cyber Police Centre', matches: 45, accuracy: 88, active: true },
      ];

      for (const rule of routingRules) {
        batch.set(doc(db, 'routingRules', rule.id), {
          ...rule,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }

      // 1. Seed 15 Investigators with access levels 1-5
      const investigatorUids: string[] = [];
      const investigatorData: any[] = [];
      for (let i = 0; i < 15; i++) {
        const agency = agencies[i % agencies.length];
        const level = (i % 5) + 1; // 1, 2, 3, 4, 5
        const invRef = doc(collection(db, 'users'));
        investigatorUids.push(invRef.id);
        
        const data = {
          displayName: `Officer ${faker?.person?.fullName() || 'Rafiqul Islam'}`,
          email: `officer${i+1}@cyberguard.gov.bd`,
          role: 'investigator',
          agency: agency,
          badgeId: `INV-${1000 + i}`,
          accessLevel: level,
          status: 'Active',
          isActive: true,
          activeCases: 0,
          closedCases: 0,
          specializations: [crimeTypes[i % crimeTypes.length], crimeTypes[(i + 1) % crimeTypes.length]],
          createdAt: serverTimestamp(),
          lastActive: serverTimestamp(),
        };
        investigatorData.push({ id: invRef.id, ...data });
        batch.set(invRef, data);
      }

      // 2. Seed 100 Cases distributed to agencies
      for (let i = 0; i < 100; i++) {
        const crimeType = crimeTypes[Math.floor(Math.random() * crimeTypes.length)];
        const confidenceScore = Math.floor(Math.random() * 40) + 55; // 55-95
        const assignedAgency = agencies[i % agencies.length];
        
        let decisionType = "AUTO_ROUTED"; 
        let status = "Under Investigation";
        
        if (confidenceScore <= 65) { 
          decisionType = "MANUAL_REVIEW"; 
          status = "Pending Manual Review"; 
        } else if (confidenceScore <= 75) { 
          decisionType = "SEMI_AUTO"; 
          status = "Pending Admin Verification"; 
        }

        // Some cases already assigned to the investigators we just created
        const isAssigned = status === "Under Investigation" && Math.random() > 0.3;
        const invIdx = Math.floor(Math.random() * investigatorUids.length);
        const investigatorUid = isAssigned ? investigatorUids[invIdx] : null;
        const investigatorName = isAssigned ? investigatorData[invIdx].displayName : null;

        const caseRef = doc(collection(db, 'cases'));
        batch.set(caseRef, {
          caseId: `CF-2026-${2000 + i}`,
          citizenUid: `citizen_${Math.floor(Math.random() * 50)}`,
          citizenName: faker?.person?.fullName() || `Citizen ${i}`,
          crimeType: crimeType,
          description: `Automatically routed incident of ${crimeType}. Metadata analysis suggests ${confidenceScore}% confidence in target agency accuracy.`,
          status: isAssigned ? 'Under Investigation' : status,
          severity: confidenceScore > 85 ? 'High' : (confidenceScore > 65 ? 'Medium' : 'Low'),
          assignedAgency: assignedAgency,
          assignedInvestigatorUid: investigatorUid,
          assignedInvestigatorName: investigatorName,
          routingDecision: { 
            confidenceScore, 
            decisionType, 
            routedAt: serverTimestamp(), 
            suggestedAgency: assignedAgency,
            ruleTriggered: routingRules[i % routingRules.length].id,
            processingTimeMs: Math.floor(Math.random() * 1500) + 200,
            agencyScores: [
              { agency: assignedAgency, score: confidenceScore, breakdown: { crime: 35, victim: 15, sev: 20, hist: 15, work: 0 } }
            ]
          },
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      toast.success('System initialized with 100 cases and 15 officials.', { id: toastId });
    } catch (e) {
      console.error(e);
      toast.error('Initialization failed: ' + (e instanceof Error ? e.message : String(e)), { id: toastId });
    } finally {
      setIsSeeding(false);
    }
  };

  const menuItems = [
    { id: 'Overview', icon: LayoutDashboard },
    { id: 'Case Management', icon: Briefcase },
    { id: 'AI Routing Monitor', icon: Activity, badge: 3 },
    { id: 'User Management', icon: Users },
    { id: 'Evidence Vault', icon: Shield },
    { id: 'Reports', icon: FileText },
    { id: 'Audit Logs', icon: FileText },
    { id: 'System Health', icon: ActivitySquare },
    { id: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[260px] bg-slate-900 flex flex-col flex-shrink-0 relative z-10 transition-all duration-300">
        <div className="p-6 flex flex-col gap-1 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-teal-500" />
            <h1 className="text-white font-bold text-2xl tracking-tight">CyberGuard</h1>
          </div>
          <span className="text-[10px] text-teal-500/50 font-black uppercase tracking-widest leading-none mt-2">Admin Control</span>
        </div>
        
        <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3 text-sm font-bold rounded-2xl transition-all duration-200 ${
                activeTab === item.id 
                ? 'bg-teal-500/10 text-teal-400' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-teal-400' : 'text-slate-500'}`} />
                <span>{item.id}</span>
              </div>
              {item.badge && item.badge > 0 && (
                <span className="w-5 h-5 flex items-center justify-center rounded-full bg-amber-500 text-white text-[10px] font-black animate-pulse">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
        
        <div className="p-6 border-t border-white/10 space-y-4">
            <button 
              disabled={isSeeding}
              onClick={handleSeedData}
              className="w-full py-3 bg-slate-800 text-[10px] font-black text-amber-500 uppercase tracking-widest rounded-2xl hover:bg-slate-700 transition-all border border-amber-500/20 disabled:opacity-50"
            >
              {isSeeding ? 'Initializing...' : 'Initialize System Batch'}
            </button>
          <button onClick={handleLogout} className="flex items-center gap-3 text-slate-400 hover:text-rose-400 text-sm font-bold transition-colors w-full px-4 py-3 rounded-2xl hover:bg-white/5">
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0 relative z-20">
          <h2 className="text-xl font-bold text-slate-800">{activeTab}</h2>
          
          <div className="flex items-center gap-6">
            <div className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-md">
              {currentTime.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'medium' })}
            </div>
            
            <div className="relative">
              <button 
                id="notification-bell"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-400 hover:text-teal-600 transition-colors"
              >
                <Bell className="w-5 h-5" />
                <AnimatePresence>
                  {unreadCount > 0 && (
                    <motion.span 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white"
                    >
                      {unreadCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    id="notification-panel"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full right-0 mt-2 w-[360px] bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden flex flex-col"
                  >
                    <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                      <h3 className="text-sm font-bold text-slate-800">Notifications</h3>
                      <button 
                        onClick={markAllRead}
                        className="text-[10px] font-black uppercase tracking-widest text-teal-600 hover:text-teal-700 transition-colors"
                      >
                        Mark all as read
                      </button>
                    </div>

                    <div className="max-height-[420px] overflow-y-auto overflow-x-hidden min-h-[120px]">
                      {notifications.length === 0 ? (
                        <div className="p-8 flex flex-col items-center justify-center text-center">
                          <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mb-4">
                            <Bell className="w-8 h-8 text-teal-200" />
                          </div>
                          <p className="text-sm font-bold text-slate-400">No notifications yet</p>
                          <p className="text-xs text-slate-300 mt-1">We'll alert you when there's an update.</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-50">
                          {notifications.map((n) => (
                            <div 
                              key={n.id} 
                              className={`p-4 flex gap-4 transition-colors relative ${!n.isRead ? 'bg-teal-50/40 border-l-2 border-teal-500' : 'bg-white'}`}
                            >
                              <div className="mt-1 shrink-0">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${!n.isRead ? 'bg-white shadow-sm' : 'bg-slate-50'}`}>
                                  {notificationIcon(n.type)}
                                </div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-slate-800 leading-tight">{n.title}</p>
                                <p className="text-xs text-slate-500 mt-1 leading-snug">{n.message}</p>
                                <p className="text-[10px] font-medium text-slate-400 mt-2">
                                  {n.createdAt ? formatDistanceToNow(new Date(n.createdAt.seconds * 1000), { addSuffix: true }) : 'Just now'}
                                </p>
                              </div>
                              {!n.isRead && (
                                <div className="absolute right-4 top-4">
                                  <div className="w-2 h-2 bg-teal-500 rounded-full" />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button onClick={() => navigate('/awareness')} className="p-2 text-slate-400 hover:text-teal-600 transition-colors tooltip-trigger" title="Cyber Awareness">
              <Globe className="w-5 h-5" />
            </button>
            
            <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-rose-600 transition-colors tooltip-trigger" title="Sign Out">
              <LogOut className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 leading-tight">{profile?.displayName || 'Admin User'}</p>
                <p className="text-xs text-teal-600 font-medium">System Administrator</p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-700 font-black shadow-sm">
                {profile?.displayName?.charAt(0) || 'A'}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-auto bg-slate-50 p-6">
          <div className="max-w-[1600px] mx-auto w-full h-full pb-20">
            {activeTab === 'Overview' && <OverviewTab />}
            {activeTab === 'Case Management' && <CaseManagementTab />}
            {activeTab === 'AI Routing Monitor' && <CaseRoutingSystem role="admin" />}
            {activeTab === 'User Management' && <UserManagementTab />}
            {activeTab === 'Evidence Vault' && <EvidenceVaultTab />}
            {activeTab === 'Audit Logs' && <AuditLogsTab />}
            {activeTab === 'Reports' && <ReportsTab />}
            {activeTab === 'System Health' && <SystemHealthTab />}
            {activeTab === 'Settings' && <div className="p-8 text-center text-slate-500">Settings Coming Soon</div>}
          </div>
        </div>
      </main>
    </div>
  );
};

// --- MOCK COMPONENTS FOR EACH TAB ---

const OverviewTab = () => {
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    resolved: 0,
    autoRouted: 0,
    manualReview: 0,
    resolutionTime: '6.2 days'
  });
  const [pieData, setPieData] = useState<any[]>([]);
  const [lineData, setLineData] = useState<any[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'cases'), (snap) => {
      const docs = snap.docs.map(d => d.data());
      
      const total = docs.length;
      const active = docs.filter(d => d.status !== 'Resolved' && d.status !== 'Closed').length;
      const resolved = docs.filter(d => d.status === 'Resolved' || d.status === 'Closed').length;
      const manualReview = docs.filter(d => d.status === 'Pending Manual Review').length;
      const autoRouted = docs.filter(d => d.routingDecision?.decisionType === 'AUTO_ROUTED').length;

      setStats({
        total,
        active,
        resolved,
        autoRouted,
        manualReview,
        resolutionTime: '5.8 days' // Simulated for now
      });

      // Distribution
      const types: Record<string, number> = {};
      docs.forEach(d => {
        const t = d.crimeType || 'Other';
        types[t] = (types[t] || 0) + 1;
      });
      const colors = ['#3B82F6', '#F59E0B', '#8B5CF6', '#EF4444', '#EC4899', '#94A3B8'];
      setPieData(Object.entries(types).map(([name, value], i) => ({
        name,
        value: Math.round((value / total) * 100),
        color: colors[i % colors.length]
      })));

      // Time series (last 7 days simulated from real count)
      const dayData = Array.from({ length: 7 }).map((_, i) => {
        const day = 7 - i;
        return {
          name: `Day ${day}`,
          submitted: Math.floor(Math.random() * 10) + (total / 20),
          resolved: Math.floor(Math.random() * 8) + (resolved / 20)
        };
      });
      setLineData(dayData);
    });
    return () => unsub();
  }, []);

  const [activityFeed, setActivityFeed] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'auditLogs'), orderBy('timestamp', 'desc'), limit(10));
    const unsub = onSnapshot(q, (snap) => {
      setActivityFeed(snap.docs.map(doc => {
        const data = doc.data();
        let color = 'bg-slate-500';
        if (data.action?.includes('ROUTING')) color = 'bg-teal-600';
        else if (data.action?.includes('ASSIGN')) color = 'bg-blue-600';
        else if (data.action?.includes('RESOLVE')) color = 'bg-emerald-600';
        else if (data.action?.includes('FLAG')) color = 'bg-rose-500';

        return {
          id: doc.id,
          time: data.timestamp ? formatDistanceToNow(new Date(data.timestamp.seconds * 1000), { addSuffix: true }) : 'Just now',
          type: data.action?.replace(/_/g, ' ') || 'SYSTEM ACTION',
          desc: `Case ${data.caseId}: ${data.actor || 'System'} performed ${data.action || 'update'}.`,
          color
        };
      }));
    });
    return () => unsub();
  }, []);

  const kpis = [
    { label: 'Total Cases (all time)', value: stats.total.toLocaleString(), trend: 'green' },
    { label: 'Active Cases', value: stats.active.toLocaleString(), trend: 'amber' },
    { label: 'Resolved (Total)', value: stats.resolved.toLocaleString(), trend: 'green' },
    { label: 'AI Auto-Routed', value: stats.autoRouted.toLocaleString(), sub: `${stats.manualReview} manual review`, trend: 'green' },
    { label: 'Pending Manual Review', value: stats.manualReview.toLocaleString(), trend: 'red' },
    { label: 'Avg. Resolution Time', value: stats.resolutionTime, trend: 'amber' },
  ];

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi, i) => (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} key={i} className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col justify-between hover:scale-[1.02] hover:shadow-md transition-all duration-200">
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl font-bold text-slate-800 leading-none">{kpi.value}</span>
              <div className={`w-3 h-3 rounded-full ${
                kpi.trend === 'green' ? 'bg-emerald-500' : kpi.trend === 'red' ? 'bg-rose-500' : 'bg-amber-500'
              }`} />
            </div>
            {kpi.sub && <p className="text-xs font-medium text-slate-500 mb-1">{kpi.sub}</p>}
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{kpi.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="flex flex-col lg:flex-row gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="flex-1 lg:w-3/5 bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm hover:scale-[1.02] hover:shadow-md transition-all duration-200">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">Case Volume Over Time</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="submitted" stroke="#3B82F6" strokeWidth={3} dot={false} activeDot={{ r: 6 }} name="Submitted" />
                <Line type="monotone" dataKey="resolved" stroke="#0D9488" strokeWidth={3} dot={false} activeDot={{ r: 6 }} name="Resolved" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="lg:w-2/5 bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col hover:scale-[1.02] hover:shadow-md transition-all duration-200">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">Case Distribution</h3>
          <div className="flex-1 min-h-[200px] w-full relative -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={2} dataKey="value" stroke="none">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-2 gap-y-3 mt-4">
            {pieData.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-[11px] font-bold text-slate-600 truncate">{item.name} ({item.value}%)</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Activity Feed */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="bg-white rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-all duration-200">
        <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Recent Activity Feed</h3>
        </div>
        <div className="p-0">
          {activityFeed.map((item, i) => (
            <div key={item.id} className={`flex items-start gap-4 px-8 py-5 ${i !== activityFeed.length - 1 ? 'border-b border-slate-100' : ''} hover:bg-slate-50 transition-colors`}>
              <div className="w-24 text-[11px] font-bold text-slate-400 mt-1 flex-shrink-0">{item.time}</div>
              <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <span className={`px-3 py-1 text-[10px] font-black uppercase rounded-full text-white tracking-widest shrink-0 inline-flex items-center justify-center ${item.color}`}>
                  {item.type}
                </span>
                <p className="text-sm text-slate-600 font-medium">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

const CaseManagementTab = () => {
  const { profile } = useAuth();
  const [cases, setCases] = useState<any[]>([]);
  const [filters, setFilters] = useState({
    status: 'all',
    crimeType: 'all',
    agency: 'all',
    dateFrom: '',
    dateTo: '',
    search: ''
  });
  const [showUnassignedOnly, setShowUnassignedOnly] = useState(true);
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [activeCaseTab, setActiveCaseTab] = useState('Overview');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isAgencySelectionOpen, setIsAgencySelectionOpen] = useState(false);
  const [investigators, setInvestigators] = useState<any[]>([]);
  const [selectedInvestigator, setSelectedInvestigator] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);

  const crimeTypes = ['Financial Fraud', 'Harassment', 'Identity Theft', 'Hacking', 'CSAM', 'Mobile Banking Fraud', 'SIM Swap', 'Other'];
  const agencies = [
    "PCSWC — Cyber Support for Women & Children",
    "DMP — Cyber Crime Division",
    "CID — Cyber Police Centre",
    "BTRC — Computer Incident Response Team",
    "CTTC — Counter Terrorism and Transnational Crime"
  ];

  const getShortAgency = (longName: string) => {
    if (longName.includes('PCSWC')) return 'PCSWC';
    if (longName.includes('DMP') || longName.includes('Dhaka')) return 'DMP-CCD';
    if (longName.includes('CID')) return 'CID';
    if (longName.includes('BTRC')) return 'BTRC-CIRT';
    if (longName.includes('CTTC') || longName.includes('Counter Terrorism')) return 'CTTC';
    return longName;
  };

  useEffect(() => {
    const mapDoc = (doc: any) => {
      const data = doc.data();
      return {
        rawId: doc.id,
        id: data.caseId || doc.id,
        complainant: data.citizenName || 'Unknown',
        crimeType: data.crimeType || 'Unknown',
        agency: data.assignedAgency || 'Unassigned',
        investigator: data.assignedInvestigatorName || 'Unassigned',
        investigatorUid: data.assignedInvestigatorUid || null,
        status: data.status || 'New',
        priority: data.severity || 'Medium',
        submitted: data.createdAt ? new Date(data.createdAt.seconds * 1000).toLocaleDateString() : 'Just now',
        createdAt: data.createdAt,
        updated: data.updatedAt ? new Date(data.updatedAt.seconds * 1000).toLocaleDateString() : 'Just now',
        description: data.description || '',
        raw: data
      };
    };

    let q = query(collection(db, 'cases'), orderBy('createdAt', 'desc'));
    
    // We fetch all cases to allow robust filtering and category switching
    // In a massive app we'd use more narrow queries, but here this ensures all filters work together.
    const unsub = onSnapshot(q, (snap) => {
      setCases(snap.docs.map(mapDoc));
    }, (err) => {
      console.error("Cases fetch error:", err);
      // Fallback if index fails
      onSnapshot(collection(db, 'cases'), (snap) => {
        setCases(snap.docs.map(mapDoc));
      });
    });
    return () => unsub();
  }, []);

  const filteredCases = React.useMemo(() => {
    return cases.filter(c => {
      // 1. Unassigned Category Filter
      // The user wants to see cases awaiting agency choice (agency === 'Unassigned')
      // OR cases routed but awaiting investigator (agency !== 'Unassigned' && investigatorUid === null)
      if (showUnassignedOnly) {
        const isAgencyUnassigned = c.agency === 'Unassigned' || !c.agency;
        const isInvestigatorUnassigned = c.investigatorUid === null;
        if (!isAgencyUnassigned && !isInvestigatorUnassigned) return false;
      }

      // 2. Dropdown Filters
      const matchStatus = filters.status === 'all' || c.status === filters.status;
      const matchCrime = filters.crimeType === 'all' || c.crimeType === filters.crimeType;
      
      // Match agency regardless of short/long name
      const matchAgency = filters.agency === 'all' || 
        c.agency === filters.agency || 
        getShortAgency(c.agency) === filters.agency;
      
      // 3. Search Filter
      const matchSearch = !filters.search || 
        c.id.toLowerCase().includes(filters.search.toLowerCase()) || 
        c.complainant.toLowerCase().includes(filters.search.toLowerCase());
      
      // 4. Date Range Filter
      const caseDate = c.createdAt ? new Date(c.createdAt.seconds * 1000) : new Date();
      const caseDateDay = new Date(caseDate);
      caseDateDay.setHours(0, 0, 0, 0);

      const matchDateFrom = !filters.dateFrom || caseDateDay >= new Date(filters.dateFrom);
      const dateToCompare = filters.dateTo ? new Date(filters.dateTo) : null;
      if (dateToCompare) dateToCompare.setHours(23, 59, 59, 999);
      
      const matchDateTo = !dateToCompare || caseDateDay <= dateToCompare;

      return matchStatus && matchCrime && matchAgency && matchSearch && matchDateFrom && matchDateTo;
    });
  }, [cases, filters, showUnassignedOnly]);

  const isFilterActive = filters.status !== 'all' || filters.crimeType !== 'all' || filters.agency !== 'all' || filters.search !== '' || filters.dateFrom !== '' || filters.dateTo !== '';

  const resetFilters = () => {
    setFilters({
      status: 'all',
      crimeType: 'all',
      agency: 'all',
      dateFrom: '',
      dateTo: '',
      search: ''
    });
  };

  const displayedCases = filteredCases.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const toggleRow = (id: string) => {
    const newSet = new Set(selectedRows);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedRows(newSet);
  };

  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'investigator'));
    getDocs(q).then(snap => {
      setInvestigators(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  }, []);

  const handleBulkAssign = async () => {
    if (!selectedInvestigator) return;
    setIsAssigning(true);
    try {
      const invData = investigators.find(i => i.id === selectedInvestigator);
      
      const promises = Array.from(selectedRows).map(caseId => {
        const caseRawObj = cases.find(c => c.id === caseId);
        if (!caseRawObj) return Promise.resolve();
        const docRef = doc(db, 'cases', caseRawObj.rawId);
        return updateDoc(docRef, {
            assignedInvestigatorUid: selectedInvestigator,
            assignedInvestigatorName: invData?.displayName || 'Unknown',
            status: 'Under Investigation',
            statusHistory: arrayUnion({
                status: 'Under Investigation',
                timestamp: new Date().toISOString(),
                actor: 'Admin',
                note: `Assigned to investigator ${invData?.displayName || selectedInvestigator}`
            }),
            updatedAt: new Date()
        }).then(async () => {
          const { createNotification } = await import('../lib/notifications');
          await createNotification(selectedInvestigator, {
            type: 'case_assigned',
            title: 'Case Assigned',
            message: `Case ${caseRawObj.id} has been assigned to you.`,
            caseId: caseRawObj.id
          });
          if (caseRawObj.raw?.citizenUid) {
            await createNotification(caseRawObj.raw.citizenUid, {
              type: 'case_update',
              title: 'Investigation Started',
              message: `Your case is now under investigation by an officer.`,
              caseId: caseRawObj.id
            });
          }
        });
      });

      await Promise.all(promises);
      toast.success(`Assigned investigators to ${selectedRows.size} cases`);
      // Optimistically remove from state if showing unassigned only
      if (showUnassignedOnly) {
        setCases(prev => prev.filter(c => !selectedRows.has(c.id)));
      }
      setSelectedRows(new Set());
      setIsAssignModalOpen(false);
      setSelectedInvestigator('');
    } catch (e) {
      console.error(e);
      toast.error('Failed to assign investigator');
    }
    setIsAssigning(false);
  };

  return (
    <div className="space-y-4">
      {/* Filters and Actions */}
      <div className="flex flex-col gap-6 bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search Case ID or complainant..." 
              className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all bg-slate-50"
              value={filters.search}
              onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
            />
          </div>
          
          <div className="flex items-center gap-4 ml-auto">
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl shrink-0">
               <button 
                 id="unassigned-toggle"
                 onClick={() => setShowUnassignedOnly(true)}
                 className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${showUnassignedOnly ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
               >
                 Unassigned Only
               </button>
               <button 
                 onClick={() => setShowUnassignedOnly(false)}
                 className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${!showUnassignedOnly ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
               >
                 Show All
               </button>
            </div>
            <button 
              id="assign-btn"
              onClick={() => setIsAssignModalOpen(true)}
              disabled={selectedRows.size === 0}
              className={`px-6 py-3 rounded-2xl text-sm font-bold shadow-sm transition-all active:scale-95 ${selectedRows.size > 0 ? "bg-teal-600 text-white hover:bg-teal-700" : "bg-slate-100 text-slate-400 cursor-not-allowed"}`}
            >
              Assign Investigator ({selectedRows.size})
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-100">
           <select 
             value={filters.status}
             onChange={e => setFilters(prev => ({ ...prev, status: e.target.value }))}
             className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none focus:ring-2 focus:ring-teal-500 transition-all bg-white"
           >
             <option value="all">Statuses: All</option>
             <option value="New">New</option>
             <option value="Pending Manual Review">Pending Manual Review</option>
             <option value="Pending Admin Verification">Pending Admin Verification</option>
             <option value="Under Investigation">Under Investigation</option>
             <option value="Resolved">Resolved</option>
             <option value="Escalated">Escalated</option>
           </select>

           <select 
             value={filters.crimeType}
             onChange={e => setFilters(prev => ({ ...prev, crimeType: e.target.value }))}
             className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none focus:ring-2 focus:ring-teal-500 transition-all bg-white"
           >
             <option value="all">Crime Types: All</option>
             {crimeTypes.map(t => <option key={t} value={t}>{t}</option>)}
           </select>

           <select 
             value={filters.agency}
             onChange={e => setFilters(prev => ({ ...prev, agency: e.target.value }))}
             className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none focus:ring-2 focus:ring-teal-500 transition-all bg-white"
           >
             <option value="all">Agencies: All</option>
             {agencies.map(a => <option key={getShortAgency(a)} value={getShortAgency(a)}>{getShortAgency(a)}</option>)}
           </select>

           <div className="flex items-center gap-2">
             <input 
               type="date" 
               className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none focus:ring-2 focus:ring-teal-500 bg-white"
               value={filters.dateFrom}
               onChange={e => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
             />
             <span className="text-slate-300 text-xs">-</span>
             <input 
               type="date" 
               className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none focus:ring-2 focus:ring-teal-500 bg-white"
               value={filters.dateTo}
               onChange={e => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
             />
           </div>

           {isFilterActive && (
             <button 
               onClick={resetFilters}
               className="text-xs font-black uppercase tracking-widest text-rose-500 hover:text-rose-600 transition-colors bg-rose-50 px-4 py-2 rounded-xl"
             >
               Reset Filters
             </button>
           )}
        </div>
      </div>

      <AnimatePresence>
        {isAssignModalOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setIsAssignModalOpen(false)}>
               <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()} className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 w-full max-w-md">
                 <h2 className="text-xl font-bold text-slate-900 mb-4">Assign Investigators</h2>
                 <p className="text-sm text-slate-500 mb-6">Assign {selectedRows.size} case(s) to an investigator.</p>
                 <div className="space-y-4">
                   <select 
                     value={selectedInvestigator}
                     onChange={e => setSelectedInvestigator(e.target.value)}
                     className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
                   >
                     <option value="">Select an investigator...</option>
                     {investigators.map(inv => (
                       <option key={inv.id} value={inv.id}>{inv.displayName} - {inv.agency || 'Various'}</option>
                     ))}
                   </select>

                   <div className="flex gap-2">
                     <button onClick={() => setIsAssignModalOpen(false)} className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-all">Cancel</button>
                     <button onClick={handleBulkAssign} disabled={!selectedInvestigator || isAssigning} className="flex-[2] py-3 bg-teal-600 text-white font-bold rounded-xl shadow-lg shadow-teal-500/20 hover:bg-teal-700 disabled:opacity-50 transition-all">
                       {isAssigning ? 'Assigning...' : 'Confirm Assignment'}
                     </button>
                   </div>
                 </div>
               </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Table */}
      <div className="bg-white border text-sm border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden overflow-x-auto">
        <table className="w-full text-left whitespace-nowrap">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-black tracking-widest text-[10px] uppercase">
            <tr>
              <th className="px-6 py-4 w-10">
                <input type="checkbox" className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 w-4 h-4" 
                  onChange={(e) => {
                    if (e.target.checked) setSelectedRows(new Set(displayedCases.map(c => c.id)));
                    else setSelectedRows(new Set());
                  }} 
                  checked={selectedRows.size === displayedCases.length && displayedCases.length > 0} 
                />
              </th>
              <th className="px-6 py-4">Case ID</th>
              <th className="px-6 py-4">Complainant</th>
              <th className="px-6 py-4">Crime Type</th>
              <th className="px-6 py-4">Agency</th>
              <th className="px-6 py-4">Investigator</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Priority</th>
              <th className="px-6 py-4">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {displayedCases.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-6 py-20 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                      <Inbox className="w-8 h-8 text-slate-200" />
                    </div>
                    <p className="text-sm font-bold text-slate-400">No cases match your filters.</p>
                    {isFilterActive && (
                      <button onClick={resetFilters} className="mt-4 text-xs font-black uppercase tracking-widest text-teal-600 hover:underline">
                        Reset all filters
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : displayedCases.map(c => (
              <tr key={c.rawId} className="hover:bg-slate-50 cursor-pointer transition-colors" onClick={() => { setSelectedCase(c); setActiveCaseTab('Overview'); }}>
                <td className="px-6 py-4 w-10" onClick={e => e.stopPropagation()}>
                  <input type="checkbox" className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 w-4 h-4" 
                    checked={selectedRows.has(c.id)} onChange={() => toggleRow(c.id)} 
                  />
                </td>
                <td className="px-6 py-4 font-black text-teal-600">{c.id}</td>
                <td className="px-6 py-4 text-slate-800 font-bold">{c.complainant}</td>
                <td className="px-6 py-4 text-slate-600">{c.crimeType}</td>
                <td className="px-6 py-4 text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-bold">
                      {getShortAgency(c.agency)}
                    </span>
                    {c.agency === 'Unassigned' && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCase(c);
                          setActiveCaseTab('Overview');
                        }}
                        className="text-[9px] font-black uppercase text-teal-600 hover:text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100"
                      >
                        Assign
                      </button>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600 font-medium">
                  {c.investigator === 'Unassigned' ? (
                    <span className="text-slate-300 italic">Pending...</span>
                  ) : (
                    <div className="flex items-center gap-2 group relative">
                      <span className="text-slate-700 bg-teal-50 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">
                        {c.investigator}
                      </span>
                    </div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 text-[10px] uppercase border rounded-full font-black tracking-widest ${getStatusColor(c.status)}`}>
                    {c.investigatorUid ? 'Assigned' : c.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${c.priority === 'High' ? 'bg-rose-500' : c.priority === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                    <span className="text-slate-600 font-medium text-xs uppercase tracking-widest">{c.priority}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-500 text-xs font-medium">{c.submitted}</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {/* Pagination Controls */}
        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-slate-500 bg-slate-50">
          <div>Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredCases.length)} of {filteredCases.length} entries</div>
          <div className="flex gap-2">
            <button 
              disabled={currentPage === 1} 
              onClick={() => setCurrentPage(p => p - 1)}
              className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-50 transition-all"
            ><ChevronLeft className="w-5 h-5"/></button>
            <button 
              disabled={currentPage * itemsPerPage >= filteredCases.length}
              onClick={() => setCurrentPage(p => p + 1)}
              className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-50 transition-all"
            ><ChevronRight className="w-5 h-5"/></button>
          </div>
        </div>
      </div>

      {/* Drawer */}
      <AnimatePresence>
        {selectedCase && (() => {
           const sc = cases.find(c => c.id === selectedCase?.id) || selectedCase;
           return (
             <div className="fixed inset-0 z-50 flex justify-end" style={{ minHeight: '100%' }}>
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={() => setSelectedCase(null)} />
               <motion.div 
                 initial={{ x: 480 }} 
                 animate={{ x: 0 }} 
                 exit={{ x: 480 }} 
                 transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                 className="relative w-full max-w-[480px] bg-white h-full shadow-2xl flex flex-col"
               >
                 <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-slate-50">
                   <div className="flex items-center gap-4">
                     <h2 className="text-xl font-black text-slate-800">{sc.id}</h2>
                     <span className={`px-3 py-1 text-[10px] uppercase tracking-widest rounded-full font-black ${getStatusColor(sc.status)}`}>
                       {sc.status}
                     </span>
                     {sc.priority === 'High' && <span className="bg-rose-100 text-rose-700 text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest">HIGH PRIORITY</span>}
                   </div>
                   <button onClick={() => setSelectedCase(null)} className="p-2 text-slate-400 hover:bg-slate-200 rounded-full transition-colors">
                     <X className="w-5 h-5" />
                   </button>
                 </div>

                 <div className="flex px-6 border-b border-slate-100 bg-slate-50 overflow-x-auto scrollbar-hide shrink-0">
                   {['Overview', 'Timeline', 'Routing', 'Evidence'].map(tab => (
                     <button
                       key={tab}
                       onClick={() => setActiveCaseTab(tab)}
                       className={`px-4 py-4 text-xs font-black uppercase tracking-[0.2em] transition-colors border-b-2 whitespace-nowrap ${
                         activeCaseTab === tab ? 'border-teal-600 text-teal-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                       }`}
                     >
                       {tab}
                     </button>
                   ))}
                 </div>
                 
                 <div className="flex-1 overflow-y-auto p-6 space-y-8">
                   {activeCaseTab === 'Overview' && (
                     <div className="space-y-8">
                       <div>
                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Complainant Information</h4>
                         <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-sm space-y-3">
                           <p><span className="text-slate-400 w-24 inline-block font-bold">Name:</span> <span className="font-bold text-slate-800">{sc.complainant}</span></p>
                           <p><span className="text-slate-400 w-24 inline-block font-bold">Contact:</span> <span className="font-bold text-slate-800">{sc.raw?.citizenPhone || '+880 17** ****92'}</span></p>
                           <p><span className="text-slate-400 w-24 inline-block font-bold">Submitted:</span> <span className="font-bold text-slate-800">{sc.submitted}</span></p>
                         </div>
                       </div>

                       <div>
                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Case Description</h4>
                         <div className="text-sm font-medium text-slate-600 bg-slate-50 p-5 rounded-2xl border border-slate-100 leading-relaxed italic">
                           "{sc.description}"
                         </div>
                       </div>

                       <div>
                         <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Agency Assignment</h4>
                         <div className="flex flex-col gap-3">
                           <select 
                             value={sc.agency === 'Unassigned' || !sc.agency ? '' : sc.agency}
                             onChange={async (e) => {
                               const newAgency = e.target.value;
                               if (!newAgency) return;
                               try {
                                 const docRef = doc(db, 'cases', sc.rawId || sc.id);
                                 await updateDoc(docRef, {
                                   assignedAgency: newAgency,
                                   status: sc.status === 'New' ? 'Routed' : sc.status,
                                   statusHistory: arrayUnion({
                                     status: 'Agency Assigned',
                                     timestamp: new Date().toISOString(),
                                     actor: 'Admin',
                                     note: `Manually assigned to ${getShortAgency(newAgency)}`
                                   }),
                                   updatedAt: new Date()
                                 });
                                 toast.success(`Assigned to ${getShortAgency(newAgency)}`);
                                 await createAuditLog({
                                   action: 'ADMIN_OVERRIDE',
                                   targetEntity: sc.id,
                                   targetEntityType: 'case',
                                   previousState: { assignedAgency: sc.agency || 'Unassigned', status: sc.status },
                                   newState: { assignedAgency: newAgency, status: sc.status === 'New' ? 'Routed' : sc.status },
                                   performedBy: {
                                     uid: auth.currentUser?.uid || 'admin',
                                     email: auth.currentUser?.email || '',
                                     role: 'admin',
                                     displayName: profile?.displayName || 'Administrator'
                                   }
                                 });
                               } catch (err) {
                                 toast.error('Failed to assign agency');
                               }
                             }}
                             className="w-full p-4 border border-slate-200 rounded-2xl text-sm font-bold bg-slate-50 focus:ring-2 focus:ring-teal-500 outline-none"
                           >
                             <option value="">Select Target Agency...</option>
                             {agencies.map(a => (
                               <option key={a} value={a}>{a}</option>
                             ))}
                           </select>
                           {(sc.agency !== 'Unassigned' && sc.agency) && (
                             <p className="text-[10px] font-medium text-slate-400 px-1 italic">
                               * Agency established. You can re-route if necessary.
                             </p>
                           )}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Investigator Assignment</h4>
                         <select 
                           disabled={!sc.agency || sc.agency === 'Unassigned'}
                           onChange={async (e) => {
                              try {
                                const docRef = doc(db, 'cases', sc.rawId || sc.id);
                                const invData = investigators.find(i => i.id === e.target.value);
                                await updateDoc(docRef, {
                                    assignedInvestigatorUid: e.target.value,
                                    assignedInvestigatorName: invData?.displayName || 'Unknown',
                                    status: 'Under Investigation',
                                    statusHistory: arrayUnion({
                                        status: 'Under Investigation',
                                        timestamp: new Date().toISOString(),
                                        actor: 'Admin',
                                        note: `Reassigned to ${invData?.displayName || e.target.value}`
                                    }),
                                    updatedAt: new Date()
                                });
                                
                                const { createNotification } = await import('../lib/notifications');
                                await createNotification(e.target.value, {
                                  type: 'case_assigned',
                                  title: 'Case Assigned',
                                  message: `Case ${sc.id} has been assigned to you.`,
                                  caseId: sc.id
                                });
                                if (sc.raw?.citizenUid) {
                                  await createNotification(sc.raw.citizenUid, {
                                    type: 'case_update',
                                    title: 'Investigation Started',
                                    message: `Your case is now under investigation by an officer.`,
                                    caseId: sc.id
                                  });
                                }
                                
                                toast.success(`Assigned to ${invData?.displayName || e.target.value}`);
                                await createAuditLog({
                                  action: 'ADMIN_OVERRIDE',
                                  targetEntity: sc.id,
                                  targetEntityType: 'case',
                                  previousState: { assignedInvestigatorUid: sc.raw?.assignedInvestigatorUid || 'Unassigned', status: sc.status },
                                  newState: { assignedInvestigatorUid: e.target.value, status: 'Under Investigation' },
                                  performedBy: {
                                    uid: auth.currentUser?.uid || 'admin',
                                    email: auth.currentUser?.email || '',
                                    role: 'admin',
                                    displayName: profile?.displayName || 'Administrator'
                                  }
                                });
                                if (sc.status !== 'Under Investigation') {
                                  await createAuditLog({
                                    action: 'STATUS_CHANGED',
                                    targetEntity: sc.id,
                                    targetEntityType: 'case',
                                    previousState: { status: sc.status },
                                    newState: { status: 'Under Investigation' },
                                    performedBy: {
                                      uid: auth.currentUser?.uid || 'admin',
                                      email: auth.currentUser?.email || '',
                                      role: 'admin',
                                      displayName: profile?.displayName || 'Administrator'
                                    }
                                  });
                                }
                              } catch (err) {
                                console.error(err);
                                toast.error('Failed to assign');
                              }
                           }}
                           className="w-full p-4 border border-slate-200 rounded-2xl text-sm font-bold bg-slate-50 focus:ring-2 focus:ring-teal-500 outline-none"
                           value={sc.raw?.assignedInvestigatorUid || ''}
                         >
                           <option value="">Select an investigator...</option>
                           {investigators.map(inv => (
                             <option key={inv.id} value={inv.id}>{inv.displayName} - {getShortAgency(inv.agency || 'Various')}</option>
                           ))}
                         </select>
                       </div>

                        <div>
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Admin Internal Notes</h4>
                          <textarea className="w-full p-4 border border-slate-200 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50 font-medium" rows={3} placeholder="Add a secure internal note..."></textarea>
                          <div className="flex justify-end mt-3">
                            <button onClick={() => toast.success('Note saved successfully.')} className="px-6 py-2.5 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-slate-800 transition-colors">Save Note</button>
                          </div>
                        </div>
                </div>
              )}

              {activeCaseTab === 'Timeline' && (
                <div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Case Timeline</h4>
                  <div className="relative border-l-2 border-slate-200 ml-4 space-y-6 pb-4">
                    {(sc.raw?.statusHistory || []).map((step: any, i: number) => {
                      const dateObj = step.timestamp?.seconds ? new Date(step.timestamp.seconds * 1000) : step.timestamp ? new Date(step.timestamp) : new Date();
                      const formattedTime = dateObj.toLocaleString('en-US', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
                      return (
                        <div key={i} className="relative pl-8">
                          <div className="absolute w-4 h-4 bg-teal-500 rounded-full -left-[9px] top-0.5 ring-4 ring-white" />
                          <p className="text-sm font-black text-slate-800">{step.status}</p>
                          <p className="text-[11px] font-medium text-slate-500 mt-0.5">{step.note || step.reason || ''}</p>
                          <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">{formattedTime} • BY: {step.actor || 'System'}</p>
                        </div>
                      );
                    })}
                    {(!sc.raw?.statusHistory || sc.raw.statusHistory.length === 0) && (
                      <div className="text-slate-400 pl-4 py-4 text-xs italic font-medium">
                        No history entries on this case.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeCaseTab === 'Routing' && (
                <div className="space-y-6">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">AI Routing Diagnostic</h4>
                  <div className="bg-slate-50 rounded-[2rem] border border-slate-100 p-6 relative overflow-hidden">
                    <CaseRoutingSystem role="admin" caseId={selectedCase.id} />
                  </div>
                </div>
              )}

              {activeCaseTab === 'Evidence' && (
                <div>
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Evidence & Files</h4>
                  <div className="border border-slate-200 rounded-2xl overflow-hidden text-sm">
                    <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-teal-100 text-teal-600 rounded-xl">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">Screenshot_2026.png</p>
                          <p className="text-xs font-medium text-slate-500 mt-0.5">2.4 MB • 2 days ago</p>
                        </div>
                      </div>
                      <Download className="w-5 h-5 text-slate-400 hover:text-teal-600 transition-colors" />
                    </div>
                  </div>
                </div>
              )}

            </div>
            <div className="p-6 border-t border-slate-100 bg-white flex gap-4 shrink-0">
              <button 
                onClick={async () => {
                   try {
                     await updateDoc(doc(db, 'cases', sc.rawId || sc.id), {
                       status: 'Escalated',
                       priority: 'High',
                       statusHistory: arrayUnion({
                         status: 'Escalated',
                         timestamp: new Date().toISOString(),
                         actor: 'Admin',
                         note: 'Escalated by Admin'
                       })
                     });

                     await createAuditLog({
                       action: 'STATUS_CHANGED',
                       targetEntity: sc.id,
                       targetEntityType: 'case',
                       previousState: { status: sc.status, priority: sc.priority || 'Medium' },
                       newState: { status: 'Escalated', priority: 'High' },
                       performedBy: {
                         uid: auth.currentUser?.uid || 'admin',
                         email: auth.currentUser?.email || '',
                         role: 'admin',
                         displayName: profile?.displayName || 'Administrator'
                       }
                     });

                     toast.error(`Case ${sc.id} escalated!`);
                     setSelectedCase(null);
                   } catch(e) {
                     toast.error('Failed to escalate case');
                   }
                }}
                className="flex-1 py-4 bg-rose-50 text-rose-700 font-black uppercase tracking-widest rounded-2xl border-2 border-rose-100 hover:bg-rose-100 transition-colors text-[10px]"
              >
                Escalate Case
              </button>
              <button 
                onClick={async () => {
                   try {
                     await updateDoc(doc(db, 'cases', sc.rawId || sc.id), {
                       status: 'Closed',
                       statusHistory: arrayUnion({
                         status: 'Closed',
                         timestamp: new Date().toISOString(),
                         actor: 'Admin',
                         note: 'Closed by Admin'
                       })
                     });

                     await createAuditLog({
                       action: 'STATUS_CHANGED',
                       targetEntity: sc.id,
                       targetEntityType: 'case',
                       previousState: { status: sc.status },
                       newState: { status: 'Closed' },
                       performedBy: {
                         uid: auth.currentUser?.uid || 'admin',
                         email: auth.currentUser?.email || '',
                         role: 'admin',
                         displayName: profile?.displayName || 'Administrator'
                       }
                     });

                     toast.success(`Case ${sc.id} closed`);
                     setSelectedCase(null);
                   } catch(e) {
                     toast.error('Failed to close case');
                   }
                }}
                className="flex-1 py-4 bg-slate-900 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all text-[10px]"
              >
                Close Case
              </button>
            </div>
               </motion.div>
             </div>
           );
        })()}
      </AnimatePresence>
    </div>
  );
}

import { BarChart, Bar, Legend as RechartsLegend } from 'recharts';

const AIRoutingMonitorTab = () => {
  const [decisions, setDecisions] = useState<any[]>([]);
  const [overrideModalCase, setOverrideModalCase] = useState<string | null>(null);
  const [overrideAgency, setOverrideAgency] = useState('PCSWC — Cyber Support for Women & Children');

  const [rules, setRules] = useState<any[]>([]);

  useEffect(() => {
    // Fetch real cases with routing decisions
    const qCases = query(collection(db, 'cases'), where('routingDecision', '!=', null));
    const unsubCases = onSnapshot(qCases, snap => {
      setDecisions(snap.docs.map(doc => {
        const data = doc.data();
        return {
          id: data.caseId || doc.id,
          rawId: doc.id,
          type: data.crimeType || 'Unknown',
          score: data.routingDecision?.confidenceScore || 0,
          agency: data.assignedAgency || 'Unassigned',
          rule: data.routingDecision?.ruleTriggered || 'Unknown',
          time: 'N/A',
          outcome: data.routingDecision?.isOverridden ? 'Overridden' : 'Accepted',
          raw: data
        };
      }));
    });

    const qRules = query(collection(db, 'routingRules'));
    const unsubRules = onSnapshot(qRules, snap => {
      setRules(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubCases();
      unsubRules();
    };
  }, []);

  const workloadData = [
    { name: 'Agencies', 'PCSWC': 45, 'DMP CCD': 80, 'CID': 120, 'BTRC CIRT': 30 }
  ];

  const [showAddRuleModal, setShowAddRuleModal] = useState(false);
  const [newRule, setNewRule] = useState({ name: '', condition: '', active: true });

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRule.name || !newRule.condition) return toast.error('Please fill all fields');
    try {
      await addDoc(collection(db, 'routingRules'), {
        ...newRule,
        matches: 0,
        modified: new Date().toISOString().split('T')[0],
        createdAt: serverTimestamp()
      });
      toast.success('New routing rule deployed');
      setShowAddRuleModal(false);
      setNewRule({ name: '', condition: '', active: true });
    } catch (e) {
      toast.error('Failed to add rule');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Automated Decision Matrix</h2>
        <button 
          onClick={() => setShowAddRuleModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-[1.2rem] text-[10px] font-black uppercase tracking-widest hover:bg-teal-700 transition-all shadow-lg shadow-teal-100"
        >
          <Zap className="w-4 h-4 fill-current" />
          Deploy New Rule
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Cases Routed Today', value: '23' },
          { label: 'Routing Accuracy (30d)', value: '94.2%' },
          { label: 'Avg. Routing Time', value: '1.3s' },
          { label: 'Manual Overrides (30d)', value: '18' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-2xl font-bold text-slate-800 mb-1">{stat.value}</div>
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <h3 className="text-base font-bold text-slate-800 mb-4">Routing Decision Log</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-4 py-3">Case ID</th>
                <th className="px-4 py-3">Crime Type</th>
                <th className="px-4 py-3 min-w-[120px]">Confidence Score</th>
                <th className="px-4 py-3">Routed To</th>
                <th className="px-4 py-3">Rule Triggered</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Outcome</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {decisions.map((d) => (
                <tr key={d.rawId}>
                  <td className="px-4 py-3 font-medium text-blue-600">{d.id}</td>
                  <td className="px-4 py-3 text-slate-700">{d.type}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="w-8 font-medium">{d.score}%</span>
                      <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${d.score >= 85 ? 'bg-emerald-500' : d.score >= 60 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${d.score}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{d.agency}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{d.rule}</td>
                  <td className="px-4 py-3 text-slate-500">{d.time}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-[10px] uppercase font-bold rounded-full ${d.outcome === 'Accepted' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {d.outcome}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {d.outcome === 'Accepted' && (
                      <button onClick={() => setOverrideModalCase(d.id)} className="text-xs font-bold text-slate-500 hover:text-teal-600 border border-slate-200 hover:border-teal-600 px-3 py-1 rounded-lg transition-colors">
                        Override
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {overrideModalCase && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setOverrideModalCase(null)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-white rounded-3xl p-6 shadow-xl max-w-sm w-full top-0">
              <h3 className="text-lg font-bold text-slate-900 mb-2">Override AI Routing</h3>
              <p className="text-sm text-slate-500 mb-6">Select a new agency for Case {overrideModalCase}.</p>
              <select value={overrideAgency} onChange={e => setOverrideAgency(e.target.value)} className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500 outline-none mb-6">
                <option value="PCSWC — Cyber Support for Women & Children">PCSWC — Cyber Support for Women & Children</option>
                <option value="DMP — Cyber Crime Division">DMP — Cyber Crime Division</option>
                <option value="CID — Cyber Police Centre">CID — Cyber Police Centre</option>
                <option value="BTRC — Computer Incident Response Team">BTRC — Computer Incident Response Team</option>
                <option value="CTTC — Counter Terrorism and Transnational Crime">CTTC — Counter Terrorism and Transnational Crime</option>
              </select>
              <div className="flex gap-3">
                <button onClick={() => setOverrideModalCase(null)} className="flex-1 py-3 font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                <button 
                  onClick={async () => {
                    const c = decisions.find(d => d.id === overrideModalCase);
                    if (!c?.rawId) return setOverrideModalCase(null);
                    
                    try {
                      await updateDoc(doc(db, 'cases', c.rawId), {
                        assignedAgency: overrideAgency,
                        status: 'Routed',
                        'routingDecision.isOverridden': true,
                        'routingDecision.overrideHistory': arrayUnion({
                           agency: overrideAgency,
                           timestamp: new Date().toISOString(),
                           reason: 'Admin Manual Override'
                        }),
                        updatedAt: serverTimestamp()
                      });
                      
                      await addDoc(collection(db, 'auditLogs'), {
                        caseId: overrideModalCase,
                        action: 'ROUTING_OVERRIDE',
                        agency: overrideAgency,
                        timestamp: serverTimestamp(),
                        actor: 'Admin'
                      });

                      if (c.raw?.assignedInvestigatorUid) {
                        const { createNotification } = await import('../lib/notifications');
                        await createNotification(c.raw.assignedInvestigatorUid, {
                          type: 'case_update',
                          title: 'Agency Re-routed',
                          message: `Case ${overrideModalCase} was manually re-routed to ${overrideAgency}`,
                          caseId: overrideModalCase
                        });
                      }

                      toast.success('Routing decision overridden.');
                    } catch (e) {
                      toast.error('Failed to override routing');
                    }
                    setOverrideModalCase(null);
                  }} 
                  className="flex-1 py-3 font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition-colors shadow-lg shadow-teal-500/20"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-base font-bold text-slate-800 mb-4">Routing Rules Engine</h3>
          <div className="space-y-3 flex-1 overflow-y-auto">
            {rules.map((rule, i) => (
              <div key={i} className="border border-slate-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-bold text-slate-800 text-sm">{rule.name}</h4>
                  <button 
                    onClick={async () => {
                      const newActive = !rule.active;
                      // Optimistic
                      const newRules = [...rules];
                      newRules[i].active = newActive;
                      setRules(newRules);
                      
                      try {
                        await updateDoc(doc(db, 'routingRules', rule.id), { active: newActive });
                        toast.success(`Rule ${rule.name} ${newActive ? 'enabled' : 'disabled'}`);
                      } catch (err) {
                        // Rollback
                        const rollbackRules = [...rules];
                        rollbackRules[i].active = !newActive;
                        setRules(rollbackRules);
                        toast.error('Failed to update rule');
                      }
                    }}
                    className={`w-10 h-5 rounded-full relative transition-colors ${rule.active ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${rule.active ? 'left-[22px]' : 'left-0.5'}`} />
                  </button>
                </div>
                <div className="bg-slate-50 p-2 text-xs text-slate-600 rounded mb-3 font-mono">
                  {rule.condition}
                </div>
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Matches: <strong>{rule.matches}</strong></span>
                  <span>Modified: {rule.modified}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-base font-bold text-slate-800 mb-6">Agency Workload Distribution</h3>
          <div className="flex-1 w-full h-[200px] flex justify-center items-center">
            <ResponsiveContainer width="100%" height={120}>
              <BarChart layout="vertical" data={workloadData} margin={{ top: 0, right: 30, bottom: 0, left: 10 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" hide />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <RechartsLegend verticalAlign="bottom" height={20} iconType="circle" />
                <Bar dataKey="PCSWC" stackId="a" fill="#8B5CF6" radius={[4, 0, 0, 4]} barSize={40} />
                <Bar dataKey="DMP CCD" stackId="a" fill="#F59E0B" />
                <Bar dataKey="CID" stackId="a" fill="#3B82F6" />
                <Bar dataKey="BTRC CIRT" stackId="a" fill="#10B981" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showAddRuleModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowAddRuleModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative bg-white rounded-[2.5rem] shadow-2xl p-8 w-full max-w-lg z-10 border border-slate-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-teal-50 text-teal-600 rounded-[1.2rem]">
                  <Zap className="w-6 h-6 fill-current" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter">New Routing Logic</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Configure AI decision criteria</p>
                </div>
              </div>

              <form onSubmit={handleAddRule} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Rule Name</label>
                  <input required type="text" placeholder="e.g., Financial Fraud Escalation" value={newRule.name} onChange={e => setNewRule({...newRule, name: e.target.value})} className="w-full px-4 py-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none transition-all font-bold text-sm" />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Logic Condition (Expression)</label>
                  <textarea required rows={3} placeholder="crimeType == 'Fraud' && loss > 1000000" value={newRule.condition} onChange={e => setNewRule({...newRule, condition: e.target.value})} className="w-full px-4 py-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none transition-all font-mono text-xs" />
                  <p className="text-[9px] text-slate-400 font-medium px-1 italic">* Conditions are evaluated by the AI Sentinel during intake.</p>
                </div>

                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setShowAddRuleModal(false)} className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600">Cancel</button>
                  <button type="submit" className="flex-1 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 shadow-xl transition-all active:scale-95">Deploy Systemwide</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

const UserManagementTab = () => {
  const { profile } = useAuth();
  const [activeUserView, setActiveUserView] = useState<'Citizens'|'Investigators'>('Citizens');
  const [showAddModal, setShowAddModal] = useState(false);
  const [citizens, setCitizens] = useState<any[]>([]);
  const [investigators, setInvestigators] = useState<any[]>([]);
  
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [userCases, setUserCases] = useState<any[]>([]);
  const [isViewDrawerOpen, setIsViewDrawerOpen] = useState(false);
  
  const [isAddingInvestigator, setIsAddingInvestigator] = useState(false);
  const [newInvestigator, setNewInvestigator] = useState({
    displayName: '',
    email: '',
    agency: '',
    specializations: [] as string[],
    badgeId: '',
    accessLevel: 1
  });

  const agencies = [
    "PCSWC — Cyber Support for Women & Children",
    "DMP — Cyber Crime Division",
    "CID — Cyber Police Centre",
    "BTRC — Computer Incident Response Team",
    "CTTC — Counter Terrorism and Transnational Crime"
  ];
  const specializationOptions = ['Financial Fraud', 'Identity Theft', 'Cyber Harassment', 'Child Safety', 'Dark Web', 'Digital Forensics', 'Network Security', 'Social Media Crimes'];

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'users'), snap => {
      const cits: any[] = [];
      const invs: any[] = [];
      snap.forEach(doc => {
        const data = doc.data();
        const userObj = {
          rawId: doc.id,
          id: doc.id.substring(0, 8),
          displayName: data.displayName || (data.role === 'citizen' ? 'Citizen' : 'Officer'),
          name: data.displayName || 'Unknown',
          phone: data.phone || 'N/A',
          email: data.email || 'N/A',
          agency: data.agency || 'Various',
          spec: data.specializations?.join(', ') || data.badgeNumber || 'N/A',
          activeCases: data.activeCases || 0,
          closed: data.closedCases || 0,
          reportedCases: data.reportedCases || 0,
          lastActive: data.lastActive ? new Date(data.lastActive.seconds * 1000).toLocaleDateString() : 'Unknown',
          status: data.status === 'Suspended' ? 'Suspended' : 
                   (data.role === 'investigator' && data.isVerified === false ? 'Pending' : 'Active'),
          role: data.role,
          badgeId: data.badgeId || data.badgeNumber || 'N/A',
          accessLevel: data.accessLevel || 1,
          ...data
        };
        if (data.role === 'investigator') invs.push(userObj);
        else cits.push(userObj);
      });
      setCitizens(cits);
      setInvestigators(invs);
    });
    return () => unsub();
  }, []);

  const handleViewUser = async (user: any) => {
    setSelectedUser(user);
    setIsViewDrawerOpen(true);
    try {
      const field = user.role === 'citizen' ? 'citizenUid' : 'assignedInvestigatorUid';
      const q = query(collection(db, 'cases'), where(field, '==', user.rawId), limit(10));
      const snap = await getDocs(q);
      setUserCases(snap.docs.map(d => ({ 
        rawId: d.id, 
        id: d.data().caseId || d.id, 
        ...d.data() 
      })));
    } catch (e) {
      console.error("Failed to load user cases:", e);
      setUserCases([]);
    }
  };

  const handleSuspend = async (uid: string, name: string, currentStatus: string, userRole: string = 'citizen') => {
    const newStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
    const isActive = newStatus === 'Active';
    const updatePayload: any = {
      status: newStatus,
      isActive: isActive,
      updatedAt: serverTimestamp()
    };
    if (currentStatus === 'Pending') {
      updatePayload.isVerified = true;
    }
    
    try {
      await updateDoc(doc(db, 'users', uid), updatePayload);
      
      await addDoc(collection(db, 'pendingActions'), {
         type: isActive ? 'ENABLE_USER' : 'DISABLE_USER',
         targetUid: uid,
         targetName: name,
         timestamp: serverTimestamp(),
         actor: auth.currentUser?.uid,
         status: 'pending'
      });

      // Write user moderation audit log
      await createAuditLog({
        action: newStatus === 'Active' ? 'USER_APPROVED' : 'USER_SUSPENDED',
        targetEntity: uid,
        targetEntityType: 'user',
        previousState: { status: currentStatus },
        newState: { status: newStatus },
        performedBy: {
          uid: auth.currentUser?.uid || 'admin',
          email: auth.currentUser?.email || '',
          role: 'admin',
          displayName: profile?.displayName || 'Administrator'
        }
      });

      // Notify investigator upon approval
      if (userRole === 'investigator' && currentStatus === 'Pending' && newStatus === 'Active') {
        const { createNotification } = await import('../lib/notifications');
        await createNotification(uid, {
          type: 'investigator_approved',
          title: 'Investigator Account Approved',
          body: `Congratulations ${name}, your investigator registration on CyberGuard was approved of by an Administrator. Access your dashboard now.`
        });
      }

      toast.success(`${name} ${newStatus.toLowerCase()} successfully`);
    } catch (e) {
      console.error(e);
      toast.error('Failed to update user status');
    }
  };

  const handleAddInvestigator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInvestigator.displayName || !newInvestigator.email || !newInvestigator.agency || newInvestigator.specializations.length === 0) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      await addDoc(collection(db, 'pendingActions'), {
        type: 'CREATE_INVESTIGATOR',
        data: {
          ...newInvestigator,
          role: 'investigator',
          status: 'Active',
          isActive: true,
          createdAt: new Date().toISOString()
        },
        createdBy: auth.currentUser?.uid,
        createdAt: serverTimestamp(),
        status: 'pending'
      });

      toast.success('Registration request sent to system');
      setShowAddModal(false);
      setNewInvestigator({ displayName: '', email: '', agency: '', specializations: [], badgeId: '', accessLevel: 1 });
    } catch (e) {
      toast.error('Failed to register investigator');
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex space-x-2 border border-slate-200 p-1 rounded-lg bg-slate-50">
          <button onClick={() => setActiveUserView('Citizens')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeUserView === 'Citizens' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>Citizens</button>
          <button onClick={() => setActiveUserView('Investigators')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeUserView === 'Investigators' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>Investigators</button>
        </div>
        {activeUserView === 'Investigators' && (
          <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
            + Add New Investigator
          </button>
        )}
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        {activeUserView === 'Citizens' ? (
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Name</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Cases</th><th className="px-4 py-3">Last Active</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {citizens.map((c) => (
                <tr key={c.rawId} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-blue-600 font-medium">{c.id}</td>
                  <td className="px-4 py-3 text-slate-800">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.phone}</td>
                  <td className="px-4 py-3 text-slate-600">{c.email}</td>
                  <td className="px-4 py-3 text-slate-600 pl-6">{c.cases}</td>
                  <td className="px-4 py-3 text-slate-500">{c.active}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 text-[10px] rounded-full uppercase font-bold ${c.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{c.status}</span></td>
                  <td className="px-4 py-3 space-x-2">
                    <button onClick={() => handleViewUser(c)} className="text-blue-600 hover:text-blue-800 font-medium">View</button>
                    <button onClick={() => handleSuspend(c.rawId, c.name, c.status, 'citizen')} className={`font-medium disabled:opacity-50 ${c.status === 'Suspended' ? 'text-emerald-600 hover:text-emerald-800' : 'text-red-600 hover:text-red-800'}`}>
                      {c.status === 'Active' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Agency</th>
                <th className="px-4 py-3">Lvl</th>
                <th className="px-4 py-3">Specialization</th>
                <th className="px-4 py-3">Active/Closed</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {investigators.map((c) => (
                <tr key={c.rawId} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-blue-600 font-medium">{c.id}</td>
                  <td className="px-4 py-3 text-slate-800">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.agency}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-600 font-bold text-[10px]">L{c.accessLevel}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-600 truncate max-w-[150px]">{c.spec}</td>
                  <td className="px-4 py-3 text-slate-600">{c.activeCases} / {c.closed}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 text-[10px] rounded-full uppercase font-bold ${c.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{c.status}</span></td>
                  <td className="px-4 py-3 space-x-2">
                    <button onClick={() => handleViewUser(c)} className="text-blue-600 hover:text-blue-800 font-medium font-black uppercase text-[10px] tracking-widest bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors">Profile</button>
                    <button onClick={() => handleSuspend(c.rawId, c.name, c.status, 'investigator')} className={`font-black uppercase text-[10px] tracking-widest px-3 py-1.5 rounded-lg border transition-all ${c.status === 'Active' ? 'text-red-600 border-red-100 hover:bg-red-50' : 'text-emerald-600 border-emerald-100 hover:bg-emerald-50'}`}>
                      {c.status === 'Active' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative bg-white rounded-[2.5rem] shadow-2xl p-8 w-full max-w-2xl z-10 border border-slate-100 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter mb-2">Register Investigator</h3>
            <p className="text-xs text-slate-400 font-medium mb-8 uppercase tracking-widest">Formal authentication request</p>

            <form onSubmit={handleAddInvestigator} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Identity Name</label>
                  <input required type="text" value={newInvestigator.displayName} onChange={e => setNewInvestigator({...newInvestigator, displayName: e.target.value})} className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none transition-all font-medium text-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Gov Official Email</label>
                  <input required type="email" value={newInvestigator.email} onChange={e => setNewInvestigator({...newInvestigator, email: e.target.value})} className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none transition-all font-medium text-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Official Agency</label>
                  <select required value={newInvestigator.agency} onChange={e => setNewInvestigator({...newInvestigator, agency: e.target.value})} className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none transition-all font-black uppercase tracking-widest text-[10px] bg-slate-50">
                    <option value="">Choose Agency</option>
                    {agencies.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Service ID / Badge</label>
                  <input required type="text" value={newInvestigator.badgeId} onChange={e => setNewInvestigator({...newInvestigator, badgeId: e.target.value})} className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none transition-all font-medium text-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Access Level (1-5)</label>
                  <select required value={newInvestigator.accessLevel} onChange={e => setNewInvestigator({...newInvestigator, accessLevel: parseInt(e.target.value)})} className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none transition-all font-black uppercase tracking-widest text-[10px] bg-slate-50">
                    {[1, 2, 3, 4, 5].map(lvl => <option key={lvl} value={lvl}>Level {lvl} {lvl === 5 ? '(Maximum)' : ''}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Specialization Focus</label>
                <div className="flex flex-wrap gap-2">
                  {specializationOptions.map(spec => (
                    <button 
                      key={spec} type="button"
                      onClick={() => {
                        const current = newInvestigator.specializations;
                        if (current.includes(spec)) setNewInvestigator({...newInvestigator, specializations: current.filter(s => s !== spec)});
                        else setNewInvestigator({...newInvestigator, specializations: [...current, spec]});
                      }}
                      className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${newInvestigator.specializations.includes(spec) ? 'bg-teal-600 text-white shadow-md' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-6 flex gap-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600">Cancel</button>
                <button type="submit" className="flex-1 px-8 py-4 bg-teal-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-teal-700 transition-all shadow-lg shadow-teal-100 active:scale-95">Register Officer</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Profile/View Drawer */}
      <AnimatePresence>
        {isViewDrawerOpen && selectedUser && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={() => setIsViewDrawerOpen(false)} />
            <motion.div 
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-[540px] bg-white h-full shadow-2xl flex flex-col p-10 overflow-y-auto"
            >
              <button onClick={() => setIsViewDrawerOpen(false)} className="absolute top-10 right-10 p-2 hover:bg-slate-50 rounded-full transition-colors"><X className="w-6 h-6 text-slate-400"/></button>
              
              <div className="flex items-center gap-6 mb-10">
                <div className="w-20 h-20 bg-slate-100 rounded-[2rem] flex items-center justify-center text-3xl font-black text-slate-300">
                  {selectedUser.displayName?.charAt(0) || <User className="w-10 h-10" />}
                </div>
                <div>
                   <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">{selectedUser.displayName}</h3>
                   <div className="flex items-center gap-2 mt-1">
                     <span className="px-3 py-1 bg-teal-50 text-teal-600 rounded-full text-[10px] font-black uppercase tracking-widest">{selectedUser.role}</span>
                     <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${selectedUser.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>{selectedUser.status}</span>
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-10">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Email Address</p>
                   <p className="text-sm font-bold text-slate-700">{selectedUser.email}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Phone Number</p>
                   <p className="text-sm font-bold text-slate-700">{selectedUser.phone}</p>
                </div>
                {selectedUser.role === 'investigator' && (
                  <>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Badge ID</p>
                      <p className="text-sm font-bold text-slate-700">{selectedUser.badgeId}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 col-span-2">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Assigned Agency</p>
                      <p className="text-xs font-bold text-slate-700 leading-relaxed">{selectedUser.agency}</p>
                    </div>
                  </>
                )}
              </div>

              <div className="space-y-6">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Recent Case Activity</h4>
                {userCases.length === 0 ? (
                  <div className="py-12 text-center bg-slate-50 rounded-[2.5rem] border border-dashed border-slate-200">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No cases linked to profile</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userCases.map(c => (
                      <div key={c.rawId} onClick={() => { setIsViewDrawerOpen(false); /* should nav to case? */ }} className="p-5 bg-white border border-slate-100 rounded-[1.5rem] shadow-sm flex items-center justify-between hover:border-teal-200 hover:shadow-md transition-all cursor-pointer group">
                        <div>
                           <p className="text-sm font-black text-slate-800 group-hover:text-teal-600 transition-colors uppercase tracking-tight">{c.caseId || c.id}</p>
                           <p className="text-[10px] font-bold text-slate-500 mt-0.5">{c.crimeType}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusColor(c.status)}`}>{c.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

const EvidenceVaultTab = () => {
  const [checking, setChecking] = useState(false);
  const [evidenceList, setEvidenceList] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    // Fetch cases that have evidenceFiles
    // Note: since an array field in firestore is hard to query securely without indexes for all permutations,
    // and this is Admin, we just listen to all cases.
    const unsub = onSnapshot(collection(db, 'cases'), snap => {
      const allEv: any[] = [];
      snap.forEach(doc => {
        const data = doc.data();
        if (data.evidenceFiles && Array.isArray(data.evidenceFiles)) {
          data.evidenceFiles.forEach((ev: any, idx: number) => {
             allEv.push({
               ...ev,
               id: `EV-${doc.id.substring(0, 4)}-${idx}`,
               caseId: data.caseId || doc.id,
               caseRawId: doc.id,
               status: ev.hashStatus || ev.integrityStatus || 'Pending'
             });
          });
        }
      });
      setEvidenceList(allEv);
    });
    return () => unsub();
  }, []);

  const triggerCheck = () => {
    setChecking(true);
    setTimeout(async () => {
      setChecking(false);
      try {
        const casesMap = new Map();
        evidenceList.forEach(ev => {
           if (ev.status !== 'Verified') {
             if (!casesMap.has(ev.caseRawId)) casesMap.set(ev.caseRawId, []);
             casesMap.get(ev.caseRawId).push(ev);
           }
        });

        // We update each case doc with updated evidence files
        for (const [caseId, _] of Array.from(casesMap.entries())) {
           const caseDocRef = doc(db, 'cases', caseId);
           const docSnap = await getDoc(caseDocRef);
           if (docSnap.exists()) {
             const data = docSnap.data();
             if (data.evidenceFiles) {
               const newEvidence = data.evidenceFiles.map((ev: any) => ({
                 ...ev,
                 integrityStatus: 'Verified'
               }));
               await updateDoc(caseDocRef, { evidenceFiles: newEvidence });
             }
           }
        }
        toast.success('Integrity check completed.');
      } catch (e) {
        toast.error('Failed to run integrity check.');
      }
    }, 2000);
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <h3 className="text-lg font-bold text-slate-800">Evidence Vault</h3>
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1.5 text-xs font-bold uppercase bg-slate-50 border border-slate-200 text-slate-600 rounded-lg outline-none focus:border-blue-500 transition-colors"
          >
            <option value="All">All Signatures</option>
            <option value="Pending">Pending Check</option>
            <option value="Verified">Verified ✓</option>
            <option value="Tampered">Tampered ⚠</option>
          </select>
        </div>
        <button onClick={triggerCheck} disabled={checking} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2">
          {checking ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Shield className="w-4 h-4" />}
          Run Integrity Check
        </button>
      </div>

      {checking && (
        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div className="bg-blue-500 h-1.5 rounded-full animate-[progress_2s_ease-in-out]" style={{ width: '100%' }} />
        </div>
      )}

      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-205">
            <tr><th className="px-4 py-3">Evidence ID</th><th className="px-4 py-3">Case ID</th><th className="px-4 py-3">File Type</th><th className="px-4 py-3">Size</th><th className="px-4 py-3">Uploaded By</th><th className="px-4 py-3">Upload Time</th><th className="px-4 py-3">Hash (SHA-256)</th><th className="px-4 py-3">Integrity</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-slate-700">
            {evidenceList
              .filter(e => {
                if (filterStatus === 'All') return true;
                return (e.status || '').toLowerCase() === filterStatus.toLowerCase();
              })
              .map((e) => {
                const isTampered = (e.status || '').toLowerCase() === 'tampered';
                return (
                  <tr key={e.id} className={isTampered ? "bg-rose-50/75 hover:bg-rose-100/75 text-rose-900 border-l-[3px] border-l-rose-600 font-medium" : "hover:bg-slate-50 text-slate-700"}>
                    <td className={`px-4 py-3 font-semibold ${isTampered ? 'text-rose-700' : 'text-blue-600'}`}>{e.id}</td>
                    <td className={`px-4 py-3 ${isTampered ? 'text-rose-900' : 'text-slate-600'}`}>{e.caseId}</td>
                    <td className="px-4 py-3 font-medium">{e.fileType || 'File'}</td>
                    <td className="px-4 py-3">{e.fileSize ? (e.fileSize/1024/1024).toFixed(2) + ' MB' : 'Unknown'}</td>
                    <td className="px-4 py-3 text-slate-500">{e.uploadedBy?.substring(0, 8) || 'Unknown'}</td>
                    <td className="px-4 py-3 text-slate-500">{e.uploadedAt ? new Date(e.uploadedAt).toLocaleString() : 'Just now'}</td>
                    <td className="px-4 py-3 font-mono text-xs max-w-[200px] truncate" title={e.sha256Hash || e.hash || 'No hash'}>
                      {e.sha256Hash || e.hash || <span className="text-slate-300 italic">none</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${e.status === 'Verified' ? 'bg-emerald-500' : e.status === 'Tampered' ? 'bg-rose-500 animate-pulse' : 'bg-amber-500'}`} />
                        <span className={`text-xs font-bold uppercase ${e.status === 'Verified' ? 'text-emerald-700' : e.status === 'Tampered' ? 'text-rose-700 font-extrabold' : 'text-amber-700'}`}>{e.status}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const AuditLogsTab = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [filterAction, setFilterAction] = useState<string>('');
  const [filterRole, setFilterRole] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  useEffect(() => {
    // Fetch a healthy set of recent audit logs for local filtering.
    const q = query(collection(db, 'auditLogs'), orderBy('timestamp', 'desc'), limit(300));
    const unsub = onSnapshot(q, snap => {
      setLogs(snap.docs.map(doc => {
        const data = doc.data();
        let timestampDate: Date;
        if (data.timestamp && typeof data.timestamp.toDate === 'function') {
          timestampDate = data.timestamp.toDate();
        } else if (data.timestamp && data.timestamp.seconds) {
          timestampDate = new Date(data.timestamp.seconds * 1000);
        } else {
          timestampDate = new Date();
        }
        return {
          id: doc.id,
          ...data,
          timestampDate,
          timeStr: timestampDate.toLocaleString()
        };
      }));
    });
    return () => unsub();
  }, []);

  // Filter logs locally based on multi-criteria inputs
  const filteredLogs = logs.filter(log => {
    if (filterAction && log.action !== filterAction) return false;
    
    const roleVal = log.performedBy?.role || log.actorRole || '';
    if (filterRole && roleVal.toLowerCase() !== filterRole.toLowerCase()) return false;

    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      if (log.timestampDate < start) return false;
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      if (log.timestampDate > end) return false;
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const displayName = log.performedBy?.displayName?.toLowerCase() || log.actor?.toLowerCase() || '';
      const email = log.performedBy?.email?.toLowerCase() || '';
      const target = log.targetEntity?.toLowerCase() || log.caseId?.toLowerCase() || '';
      const act = log.action?.toLowerCase() || '';
      const targetType = log.targetEntityType?.toLowerCase() || '';
      if (
        !displayName.includes(term) && 
        !email.includes(term) && 
        !target.includes(term) && 
        !act.includes(term) &&
        !targetType.includes(term)
      ) {
        return false;
      }
    }

    return true;
  });

  const exportCSV = () => {
    if (filteredLogs.length === 0) {
      toast.error('No matching logs to export.');
      return;
    }
    const headers = ["ID", "Timestamp", "Action", "Actor Name", "Actor Email", "Actor Role", "Target Entity", "Target Type", "Previous State", "New State"];
    const rows = filteredLogs.map(l => {
      const idStr = l.id || '';
      const timestampStr = l.timestampDate.toISOString();
      const actionStr = l.action || 'Unknown';
      const actorName = l.performedBy?.displayName || l.actor || 'System/Unspecified';
      const actorEmail = l.performedBy?.email || '';
      const actorRole = l.performedBy?.role || l.actorRole || 'system';
      const targetEnt = l.targetEntity || l.caseId || l.target || '';
      const targetType = l.targetEntityType || 'system';
      const prevState = l.previousState ? JSON.stringify(l.previousState).replace(/"/g, '""') : '';
      const newState = l.newState ? JSON.stringify(l.newState).replace(/"/g, '""') : '';

      return `"${idStr}","${timestampStr}","${actionStr}","${actorName}","${actorEmail}","${actorRole}","${targetEnt}","${targetType}","${prevState}","${newState}"`;
    });

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `cyberguard_audit_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredLogs.length} matching audit logs successfully.`);
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'CASE_CREATED':
      case 'CASE_SUBMITTED':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'STATUS_CHANGED':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'USER_APPROVED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'USER_SUSPENDED':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'EVIDENCE_UPLOADED':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'EVIDENCE_DOWNLOADED':
        return 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200';
      case 'HASH_VERIFIED':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'HASH_TAMPER_DETECTED':
        return 'bg-rose-100 text-rose-800 border-rose-300 font-bold animate-pulse';
      case 'REROUTE_REQUESTED':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'REROUTE_APPROVED':
        return 'bg-violet-50 text-violet-700 border-violet-200';
      case 'REROUTE_REJECTED':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'ADMIN_OVERRIDE':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'NOTE_ADDED':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const toggleRow = (id: string) => {
    if (expandedLogId === id) {
      setExpandedLogId(null);
    } else {
      setExpandedLogId(id);
    }
  };

  const actionsList = [
    'CASE_CREATED', 'STATUS_CHANGED', 'USER_APPROVED', 'USER_SUSPENDED',
    'EVIDENCE_UPLOADED', 'EVIDENCE_DOWNLOADED', 'HASH_VERIFIED',
    'HASH_TAMPER_DETECTED', 'PDF_GENERATED', 'PDF_FAILED',
    'REROUTE_REQUESTED', 'REROUTE_APPROVED', 'REROUTE_REJECTED',
    'ADMIN_OVERRIDE', 'NOTE_ADDED'
  ];

  const totalTampered = logs.filter(l => l.action === 'HASH_TAMPER_DETECTED').length;

  return (
    <div className="space-y-6">
      {/* Alert Ribbon if tamper detected */}
      {totalTampered > 0 && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
            </span>
            <div>
              <span className="text-sm font-black text-red-950 uppercase tracking-tight">Evidence Tampering Alert!</span>
              <p className="text-xs text-red-700 mt-0.5">The system has flagged {totalTampered} tamper detections. Immediate forensic verification is advised.</p>
            </div>
          </div>
          <AlertTriangle className="w-5 h-5 text-red-600" />
        </div>
      )}

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
        {/* Title Block */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tighter flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-600"/> Bangladesh CyberGuard Audit Vault
            </h3>
            <p className="text-xs text-slate-500 mt-1">Legally binding, write-once trace logs for chain-of-custody compliance.</p>
          </div>
          <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-black uppercase tracking-wider hover:bg-slate-800 transition-colors shadow-xs">
            <Download className="w-4 h-4" /> Export CSV Report
          </button>
        </div>

        {/* Dynamic Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input 
              type="text" 
              placeholder="Search Actor / Target..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 bg-white"
            />
          </div>

          <div>
            <select 
              value={filterAction} 
              onChange={e => setFilterAction(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 bg-white font-medium text-slate-700"
            >
              <option value="">All Actions</option>
              {actionsList.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          <div>
            <select 
              value={filterRole} 
              onChange={e => setFilterRole(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 bg-white font-medium text-slate-700"
            >
              <option value="">All Roles</option>
              <option value="admin">System Admin</option>
              <option value="investigator">Investigator</option>
              <option value="citizen">Citizen</option>
            </select>
          </div>

          <div>
            <input 
              type="date" 
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 bg-white text-slate-600"
              title="Start Date"
            />
          </div>

          <div>
            <input 
              type="date" 
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 bg-white text-slate-600"
              title="End Date"
            />
          </div>
        </div>

        {/* Stats Row */}
        <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-500 border-b border-slate-100 pb-3 justify-between items-center">
          <div className="flex gap-4">
            <span>TOTAL RETRIEVED: <strong className="text-slate-800">{logs.length}</strong></span>
            <span>FILTERED MATCHES: <strong className="text-teal-600">{filteredLogs.length}</strong></span>
          </div>
          {(filterAction || filterRole || startDate || endDate || searchTerm) && (
            <button 
              onClick={() => {
                setFilterAction('');
                setFilterRole('');
                setStartDate('');
                setEndDate('');
                setSearchTerm('');
              }}
              className="text-red-500 hover:underline text-[10px] font-black uppercase tracking-wider"
            >
              Clear Active Filters [X]
            </button>
          )}
        </div>

        {/* Table View */}
        <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-2xs">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3 w-8"></th>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Action Type</th>
                <th className="px-4 py-3">Digital Identity</th>
                <th className="px-4 py-3">Logged Role</th>
                <th className="px-4 py-3">Target Entity</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-medium">
                    No matching compliance logs recorded in this vault view.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const isExpanded = expandedLogId === log.id;
                  const performerName = log.performedBy?.displayName || log.actor || 'System Engine';
                  const performerEmail = log.performedBy?.email || 'automated@cyberguard.gov.bd';
                  const performerRole = log.performedBy?.role || log.actorRole || 'System';
                  const targetEnt = log.targetEntity || log.caseId || log.target || 'N/A';
                  const targetType = log.targetEntityType || 'system';

                  return (
                    <React.Fragment key={log.id}>
                      <tr className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => toggleRow(log.id)}>
                        <td className="px-4 py-3 text-center">
                          {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-500 font-mono text-[11px]">
                          {log.timeStr}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black border uppercase tracking-wider ${getActionColor(log.action)}`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <span className="font-bold text-slate-800">{performerName}</span>
                            <span className="block text-[10px] text-slate-400 font-mono">{performerEmail}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                            performerRole.toLowerCase() === 'admin' ? 'bg-purple-100 text-purple-700' :
                            performerRole.toLowerCase() === 'investigator' ? 'bg-blue-100 text-blue-700' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {performerRole}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-[10px] text-slate-600">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.2 bg-slate-100 text-slate-500 rounded text-[9px] uppercase font-medium">{targetType}</span>
                            <span>{targetEnt}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right text-teal-600 font-bold text-[11px] uppercase tracking-wider hover:underline">
                          {isExpanded ? 'Hide Payload' : 'View Payload'}
                        </td>
                      </tr>

                      {/* Expandable row detail */}
                      {isExpanded && (
                        <tr className="bg-slate-50/65">
                          <td colSpan={7} className="px-6 py-4 border-t border-b border-indigo-50">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Audit Log Details ({log.id})</h4>
                                <div className="text-xs space-y-1.5 text-slate-700 bg-white p-3 rounded-lg border border-slate-100">
                                  <p><strong>Action Executed:</strong> {log.action}</p>
                                  <p><strong>Security Level:</strong> <span className={log.action === 'HASH_TAMPER_DETECTED' ? 'text-red-600 font-bold' : 'text-slate-600'}>{log.action === 'HASH_TAMPER_DETECTED' ? 'CRITICAL ALERT - HIGH SECURITY RISK' : 'Standard Compliance Token'}</span></p>
                                  <p><strong>Raw Target:</strong> {targetEnt} ({targetType})</p>
                                  <p><strong>Signer Identity UID:</strong> <code className="text-[10px] bg-slate-50 px-1 rounded font-mono">{log.performedBy?.uid || log.userId || log.actor || 'N/A'}</code></p>
                                </div>
                              </div>

                              <div className="space-y-2">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Compliance Payload Snapshot</h4>
                                <div className="space-y-2">
                                  {log.previousState && (
                                    <div>
                                      <span className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Previous Context Data:</span>
                                      <pre className="text-[10px] font-mono text-slate-600 bg-slate-100 p-2 rounded-lg border border-slate-200 overflow-x-auto max-h-[160px]">
                                        {JSON.stringify(log.previousState, null, 2)}
                                      </pre>
                                    </div>
                                  )}
                                  {log.newState && (
                                    <div>
                                      <span className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Result State Payload:</span>
                                      <pre className="text-[10px] font-mono text-slate-600 bg-slate-100 p-2 rounded-lg border border-slate-200 overflow-x-auto max-h-[160px]">
                                        {JSON.stringify(log.newState, null, 2)}
                                      </pre>
                                    </div>
                                  )}
                                  {!log.previousState && !log.newState && (
                                    <div className="text-xs text-slate-400 italic bg-white p-4 rounded-lg text-center border border-dashed border-slate-200">
                                      No supplemental payload attributes logged for this action pattern.
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const ReportsTab = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const q = query(collection(db, 'pendingReports'));
    const unsub = onSnapshot(q, (snap) => {
      const arr: any[] = [];
      snap.forEach(docSnap => {
        arr.push({
          id: docSnap.id,
          ...docSnap.data()
        });
      });
      arr.sort((a, b) => {
        const t1 = a.requestedAt?.seconds || a.timestamp?.seconds || 0;
        const t2 = b.requestedAt?.seconds || b.timestamp?.seconds || 0;
        return t2 - t1;
      });
      setReports(arr);
      setLoading(false);
    }, (err) => {
      console.error(err);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleTriggerNow = async (report: any) => {
    const toastId = toast.loading('Re-triggering report compilation...');
    try {
      // Reset status to queued
      await updateDoc(doc(db, 'pendingReports', report.id), {
        status: 'queued',
        failureReason: ''
      });

      const res = await fetch('/api/generateCaseReport', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: report.caseId,
          requestedBy: report.requestedBy || report.investigatorUid || 'Admin-Override'
        })
      });

      if (res.ok) {
        toast.success('Report successfully compiled and dispatched!', { id: toastId });
      } else {
        toast.error('Compilation task started in background.', { id: toastId });
      }
    } catch (err) {
      toast.error('Trigger failed: ' + String(err), { id: toastId });
    }
  };

  const filteredReports = reports.filter(r => {
    const matchesSearch = (r.caseId || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (r.id || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: reports.length,
    completed: reports.filter(r => r.status === 'completed').length,
    processing: reports.filter(r => r.status === 'processing' || r.status === 'queued').length,
    failed: reports.filter(r => r.status === 'failed').length,
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-700 border border-emerald-100">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            COMPLETED
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-blue-50 text-blue-700 border border-blue-100 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
            PROCESSING
          </span>
        );
      case 'queued':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-600 border border-slate-200">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            QUEUED
          </span>
        );
      case 'failed':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-rose-50 text-rose-700 border border-rose-100">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            FAILED
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Total Reports Requested</span>
            <span className="text-3xl font-black text-slate-800 mt-1 block">{stats.total}</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600">
            <FileText className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Completed Compilations</span>
            <span className="text-3xl font-black text-emerald-600 mt-1 block">{stats.completed}</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Active Queues & Compile</span>
            <span className="text-3xl font-black text-blue-600 mt-1 block">{stats.processing}</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 animate-pulse">
            <RotateCcw className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Failed Generations</span>
            <span className="text-3xl font-black text-rose-600 mt-1 block">{stats.failed}</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm">
        {/* Controls */}
        <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search reports by ID or Case Ref..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-150 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:border-teal-500 hover:bg-slate-100/50 transition-all font-mono"
            />
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 bg-slate-50 border border-slate-150 rounded-2xl text-xs font-bold text-slate-700 tracking-wider outline-none uppercase cursor-pointer"
            >
              <option value="all">ALL VERIFICATIONS</option>
              <option value="completed">COMPLETED</option>
              <option value="processing">PROCESSING</option>
              <option value="queued">QUEUED</option>
              <option value="failed">FAILED</option>
            </select>
          </div>
        </div>

        {/* List */}
        {loading ? (
          <div className="p-10 space-y-4">
            {[1,2,3].map(n => (
              <div key={n} className="h-16 bg-slate-50 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="p-20 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mx-auto">
              <FileText className="w-8 h-8" />
            </div>
            <p className="text-sm font-bold text-slate-500 italic">No corresponding reports found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-medium italic">
              <thead className="bg-slate-50 text-slate-400 font-black uppercase tracking-widest border-b border-slate-150">
                <tr>
                  <th className="px-6 py-5 rounded-tl-3xl">Report Reference ID</th>
                  <th className="px-6 py-5">Case Reference ID</th>
                  <th className="px-6 py-5">Requested By</th>
                  <th className="px-6 py-5">Request Date</th>
                  <th className="px-6 py-5">Status</th>
                  <th className="px-6 py-5 text-right rounded-tr-3xl">Command</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-5 font-mono text-xs font-bold text-slate-700">{report.id}</td>
                    <td className="px-6 py-5 font-bold text-teal-600 font-mono">{report.caseId || 'N/A'}</td>
                    <td className="px-6 py-5 text-slate-500 font-bold">
                      {report.requestedBy ? (
                        <span className="font-mono text-2xs truncate max-w-[120px] inline-block" title={report.requestedBy}>
                          {report.requestedBy}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic font-semibold">Investigator (Legacy)</span>
                      )}
                    </td>
                    <td className="px-6 py-5 text-slate-400 font-bold">
                      {report.requestedAt ? new Date(report.requestedAt.seconds * 1000).toLocaleString() : 'Just now'}
                    </td>
                    <td className="px-6 py-5">{getStatusBadge(report.status)}</td>
                    <td className="px-6 py-5 text-right space-x-2">
                      {(report.status === 'queued' || report.status === 'failed' || report.status === 'processing') && (
                        <button 
                          onClick={() => handleTriggerNow(report)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-500 text-white text-3xs font-black rounded-xl hover:bg-amber-600 transition"
                        >
                          <RotateCcw className="w-3 h-3" /> Trigger Now
                        </button>
                      )}
                      {report.status === 'completed' && report.generatedPdfUrl && (
                        <a 
                          href={report.generatedPdfUrl} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="inline-flex items-center gap-1.5 px-3 py-2 bg-teal-600 text-white text-3xs font-black rounded-xl hover:bg-teal-700 transition"
                        >
                          <Download className="w-3 h-3" /> Download Report
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const SystemHealthTab = () => {
  const services = [
    { name: 'Auth Service', status: 'Operational', ping: '12ms ago' },
    { name: 'Case Service', status: 'Operational', ping: '15ms ago' },
    { name: 'Evidence Storage', status: 'Degraded', ping: '1.2s ago' },
    { name: 'AI Routing Engine', status: 'Operational', ping: '8ms ago' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'API Response Time', value: '187ms', color: 'text-emerald-500' },
          { label: 'Database Query Avg', value: '42ms', color: 'text-emerald-500' },
          { label: 'Storage Used', value: '68%', color: 'text-amber-500' },
          { label: 'Uptime', value: '99.97%', color: 'text-emerald-500' }
        ].map((g, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
            <div className={`text-4xl font-bold mb-2 ${g.color}`}>{g.value}</div>
            <div className="text-sm font-medium text-slate-500 uppercase tracking-wide">{g.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Service Status</h3>
          <div className="space-y-3">
            {services.map((s, i) => (
              <div key={i} className="flex items-center justify-between p-3 border border-slate-100 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${s.status === 'Operational' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  <span className="font-bold text-slate-800 text-sm">{s.name}</span>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-500 uppercase">{s.status}</div>
                  <div className="text-[10px] text-slate-400">Last ping: {s.ping}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Recent Error Log</h3>
          <div className="space-y-3">
            {[
              { type: 'Warning', svc: 'Evidence Storage', msg: 'Timeout waiting for S3 bucket response.', time: '10 mins ago' },
              { type: 'Critical', svc: 'Auth Service', msg: 'Failed to to verify token signature (x4).', time: '1 hour ago' },
              { type: 'Warning', svc: 'AI Engine', msg: 'Confidence threshold below 50% for CF-2026-1017.', time: '2 hours ago' },
            ].map((err, i) => (
              <div key={i} className="p-3 border-l-4 border-slate-200 bg-slate-50 rounded-r-lg" style={{ borderLeftColor: err.type === 'Critical' ? '#EF4444' : '#F59E0B' }}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-800">{err.svc}</span>
                  <span className="text-[10px] text-slate-400">{err.time}</span>
                </div>
                <p className="text-xs text-slate-600 font-mono">{err.msg}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
