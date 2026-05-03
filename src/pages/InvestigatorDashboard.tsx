import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Search, 
  Briefcase, 
  LayoutDashboard, 
  Shield, 
  Clock, 
  Users, 
  Activity, 
  LogOut,
  ChevronRight,
  MoreVertical,
  ShieldAlert,
  Eye,
  FileText,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  FileSearch,
  Download,
  Share2,
  TrendingUp,
  Award
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line 
} from 'recharts';

const InvestigatorDashboard = () => {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('My Cases');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const menuItems = [
    { id: 'My Cases', icon: LayoutDashboard, badge: 8 },
    { id: 'Case Workbench', icon: Briefcase },
    { id: 'Evidence Locker', icon: Shield },
    { id: 'Activity Log', icon: Clock },
    { id: 'Collaboration', icon: Users },
    { id: 'My Performance', icon: Activity },
  ];

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[200px] bg-[#0F4C3A] flex flex-col flex-shrink-0 z-20">
        <div className="p-4 flex flex-col gap-1 border-b border-white/10">
          <h1 className="text-white font-black text-lg tracking-tighter">DiForeCaMS</h1>
          <span className="text-[10px] text-teal-400 font-bold uppercase tracking-widest">Investigator Portal</span>
        </div>
        
        <nav className="flex-1 py-6 space-y-1 overflow-y-auto">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (item.id !== 'Case Workbench') setSelectedCaseId(null);
              }}
              className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-all ${
                activeTab === item.id 
                ? 'bg-white/10 text-teal-300 border-r-4 border-teal-400' 
                : 'text-teal-100/60 hover:text-white hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-4 h-4" />
                <span>{item.id}</span>
              </div>
              {item.badge && (
                <span className="bg-teal-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{item.badge}</span>
              )}
            </button>
          ))}
        </nav>
        
        <div className="p-4 border-t border-white/10">
          <button onClick={handleLogout} className="flex items-center gap-2 text-teal-100/60 hover:text-white text-sm transition-colors w-full px-2 py-2">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
          <h2 className="text-xl font-bold text-slate-800">
            {selectedCaseId ? `Case: ${selectedCaseId}` : activeTab}
          </h2>
          
          <div className="flex items-center gap-6">
            <div className="relative group">
              <button className="p-2 text-slate-400 hover:text-teal-600 transition-all relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
              </button>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-900 leading-tight">Inspector Rafiqul Islam</p>
                <p className="text-[10px] text-teal-600 font-bold uppercase tracking-widest">INV-0042 • CID Cyber Police</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-teal-100 border border-teal-200 flex items-center justify-center text-teal-700 font-bold">
                RI
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-slate-50 p-6">
          <div className="max-w-[1600px] mx-auto h-full">
            {activeTab === 'My Cases' && <MyCasesTab onOpenCase={(id) => { setSelectedCaseId(id); setActiveTab('Case Workbench'); }} />}
            {activeTab === 'Case Workbench' && <CaseWorkbenchTab selectedId={selectedCaseId} />}
            {activeTab === 'Evidence Locker' && <EvidenceLockerTab />}
            {activeTab === 'Activity Log' && <ActivityLogTab />}
            {activeTab === 'Collaboration' && <CollaborationTab />}
            {activeTab === 'My Performance' && <PerformanceTab />}
          </div>
        </div>
      </main>
    </div>
  );
};

// --- MOCK DATA & COMPONENTS ---

const MyCasesTab = ({ onOpenCase }: { onOpenCase: (id: string) => void }) => {
  const [columns, setColumns] = useState({
    new: [
      { id: 'DF-2026-0891', type: 'Financial Fraud', complainant: 'Abdul R.', days: 0, priority: 'High' },
      { id: 'DF-2026-0912', type: 'Hacking', complainant: 'Sadia I.', days: 1, priority: 'Medium' },
    ],
    investigating: [
      { id: 'DF-2026-0834', type: 'Identity Theft', complainant: 'Kamrul H.', days: 4, priority: 'Medium' },
      { id: 'DF-2026-0779', type: 'Cyber Harassment', complainant: 'Fatima B.', days: 8, priority: 'High' },
    ],
    pending: [
      { id: 'DF-2026-0812', type: 'Mobile Banking Fraud', complainant: 'Tanvir A.', days: 12, priority: 'Low' },
    ],
    escalated: [
      { id: 'DF-2026-0642', type: 'CSAM', complainant: 'Anonymous', days: 22, priority: 'High' },
    ]
  });

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Cases', value: 8, color: 'text-teal-600' },
          { label: 'High Priority', value: 3, color: 'text-red-600' },
          { label: 'Pending Evidence', value: 5, color: 'text-orange-600' },
          { label: 'Closed This Month', value: 4, color: 'text-emerald-600' },
        ].map((s, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{s.label}</p>
            <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Kanban */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-[calc(100vh-320px)]">
        {Object.entries(columns).map(([key, items]) => (
          <div key={key} className="flex flex-col gap-4">
            <h3 className={`text-xs font-black uppercase tracking-widest px-2 flex items-center justify-between ${
              key === 'new' ? 'text-blue-600' : key === 'investigating' ? 'text-amber-600' : key === 'pending' ? 'text-orange-600' : 'text-red-600'
            }`}>
              {key.replace(/([A-Z])/g, ' $1')}
              <span className="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded text-[10px]">{items.length}</span>
            </h3>
            <div className="flex-1 overflow-y-auto space-y-3 pb-4 scrollbar-hide">
              {items.map(item => (
                <div key={item.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-teal-300 transition-all cursor-grab active:cursor-grabbing group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-slate-400">{item.id}</span>
                    <div className={`w-2 h-2 rounded-full ${item.priority === 'High' ? 'bg-red-500' : item.priority === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 leading-tight mb-1">{item.type}</h4>
                  <p className="text-[11px] text-slate-500 mb-4">{item.complainant} • {item.days} days open</p>
                  <button 
                    onClick={() => onOpenCase(item.id)}
                    className="w-full py-1.5 bg-slate-50 text-slate-600 text-xs font-bold rounded hover:bg-teal-50 hover:text-teal-700 border border-slate-100 transition-colors"
                  >
                    Open Workbench
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CaseWorkbenchTab = ({ selectedId }: { selectedId: string | null }) => {
  const [activeCase, setActiveCase] = useState(selectedId || 'DF-2026-0891');
  const [activeTab, setActiveTab] = useState('Overview');

  const cases = [
    { id: 'DF-2026-0891', type: 'Financial Fraud', status: 'New', days: '0' },
    { id: 'DF-2026-0834', type: 'Identity Theft', status: 'Investigating', days: '4' },
    { id: 'DF-2026-0779', type: 'Harassment', status: 'Investigating', days: '8' },
    { id: 'DF-2026-0642', type: 'CSAM', status: 'Escalated', days: '22' },
  ];

  return (
    <div className="flex gap-6 h-full overflow-hidden">
      {/* Left List */}
      <div className="w-[300px] bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Search cases..." className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
          {cases.map(c => (
            <button 
              key={c.id} 
              onClick={() => setActiveCase(c.id)}
              className={`w-full p-4 text-left transition-all hover:bg-slate-50 ${activeCase === c.id ? 'bg-teal-50/50 border-r-4 border-teal-500' : ''}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold text-slate-400">{c.id}</span>
                <span className={`w-2 h-2 rounded-full ${c.status === 'New' ? 'bg-blue-500' : c.status === 'Escalated' ? 'bg-red-500' : 'bg-amber-500'}`} />
              </div>
              <p className="text-sm font-bold text-slate-800 tracking-tight">{c.type}</p>
              <p className="text-[10px] text-slate-500 mt-1">{c.days} days open</p>
            </button>
          ))}
        </div>
      </div>

      {/* Right Detail */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
          <div className="flex items-center gap-4">
             <h3 className="text-lg font-black text-slate-900 leading-none">{activeCase}</h3>
             <span className="px-2.5 py-1 bg-blue-100 text-blue-700 text-[10px] font-black rounded-full uppercase tracking-tighter">Under Investigation</span>
          </div>
          <div className="flex gap-2">
             <button className="flex items-center gap-2 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all">
                <Share2 className="w-3.5 h-3.5" /> Request Collab
             </button>
             <button className="px-4 py-1.5 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-all">
                Escalate
             </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 px-6 overflow-x-auto">
          {['Overview', 'Evidence', 'Log', 'Timeline', 'Report'].map(t => (
            <button 
              key={t} 
              onClick={() => setActiveTab(t)}
              className={`px-6 py-4 text-xs font-bold transition-all whitespace-nowrap ${activeTab === t ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'Overview' && (
            <div className="space-y-8 animate-in fade-in duration-300">
               <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-4">
                     <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Case Description</h4>
                     <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                        Complainant reported unauthorized access to their primary email account followed by a transfer of 50,000 BDT from their mobile banking app. Initial assessment points to a phishing attack through a malicious link sent via social media message.
                     </p>
                  </div>
                  <div className="space-y-4">
                     <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Complainant Info</h4>
                     <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                        <div className="flex justify-between text-sm">
                           <span className="text-slate-400">Name:</span>
                           <span className="font-bold text-slate-800">Abdul Rahman</span>
                        </div>
                        <div className="flex justify-between text-sm">
                           <span className="text-slate-400">Phone:</span>
                           <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-800">+880 17** ****92</span>
                              <button className="text-[10px] text-teal-600 font-bold hover:underline">Reveal</button>
                           </div>
                        </div>
                        <div className="flex justify-between text-sm">
                           <span className="text-slate-400">Submitted:</span>
                           <span className="font-bold text-slate-800">28 Apr 2026</span>
                        </div>
                     </div>
                  </div>
               </div>

               <div className="space-y-4">
                  <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">AI Categorization</h4>
                  <div className="flex gap-4">
                     {[
                        { label: 'Crime Category', value: 'Financial Fraud' },
                        { label: 'Confidence Score', value: '94%' },
                        { label: 'Recommended Agency', value: 'CID Cyber Police' },
                     ].map((item, i) => (
                        <div key={i} className="flex-1 bg-teal-50/50 p-4 rounded-xl border border-teal-100">
                           <p className="text-[10px] text-teal-600 font-bold uppercase mb-1">{item.label}</p>
                           <p className="text-sm font-black text-slate-800">{item.value}</p>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
          )}

          {activeTab === 'Evidence' && (
            <div className="space-y-6 animate-in fade-in duration-300">
               <div className="flex items-center justify-between">
                  <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Digital Evidence Locker</h4>
                  <button className="px-3 py-1.5 bg-teal-600 text-white text-[11px] font-bold rounded-lg hover:bg-teal-700">Add Evidence Label</button>
               </div>
               <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                     <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                        <tr>
                           <th className="px-4 py-3">File Name</th>
                           <th className="px-4 py-3">Type</th>
                           <th className="px-4 py-3">Size</th>
                           <th className="px-4 py-3">Hash (SHA-256)</th>
                           <th className="px-4 py-3">Integrity</th>
                           <th className="px-4 py-3">Actions</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-100 italic">
                        {[
                           { name: 'Screenshot_2026.png', type: 'Image/PNG', size: '2.4MB', hash: 'a5f9e...88c2', status: 'Verified' },
                           { name: 'BankStatement_Apr.pdf', type: 'App/PDF', size: '1.1MB', hash: 'b72c9...14a9', status: 'Verified' },
                           { name: 'ThreatMessage.webp', type: 'Image/WEBP', size: '480KB', hash: 'c1294...001a', status: 'Pending' },
                        ].map((e, i) => (
                           <tr key={i} className="hover:bg-slate-50 transition-colors">
                              <td className="px-4 py-3 font-bold text-slate-800 flex items-center gap-2">
                                 <FileText className="w-4 h-4 text-slate-400" /> {e.name}
                              </td>
                              <td className="px-4 py-3 text-slate-600 font-medium">{e.type}</td>
                              <td className="px-4 py-3 text-slate-500">{e.size}</td>
                              <td className="px-4 py-3 font-mono text-slate-400">{e.hash}</td>
                              <td className="px-4 py-3">
                                 <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${e.status === 'Verified' ? 'bg-teal-100 text-teal-700' : 'bg-amber-100 text-amber-700'}`}>{e.status}</span>
                              </td>
                              <td className="px-4 py-3">
                                 <button className="p-1 px-2.5 bg-slate-100 text-slate-700 rounded hover:bg-slate-200 transition-all font-bold">View</button>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
               <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Internal Evidence Notes</h4>
                  <textarea className="w-full p-3 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-teal-200" placeholder="Add observations about this evidence..."></textarea>
               </div>
            </div>
          )}

          {activeTab === 'Timeline' && (
            <div className="max-w-md mx-auto py-8">
               <div className="relative border-l-2 border-teal-100 ml-4 space-y-12 pb-12">
                  {[
                     { label: 'Citizen Submitted', time: '28 Apr 10:00 AM', status: 'done' },
                     { label: 'System Validated', time: '28 Apr 10:05 AM', status: 'done' },
                     { label: 'AI Routed to CID', time: '28 Apr 10:07 AM', status: 'done' },
                     { label: 'Investigation Opened', time: '28 Apr 14:30 PM', status: 'done' },
                     { label: 'Evidence Review', time: '29 Apr 09:15 AM', status: 'active' },
                     { label: 'Reporting & Review', time: 'Pending', status: 'upcoming' },
                     { label: 'Final Resolution', time: 'Pending', status: 'upcoming' },
                  ].map((s, i) => (
                     <div key={i} className="relative pl-10">
                        <div className={`absolute w-4 h-4 rounded-full -left-[9px] top-1 ring-4 ring-white animate-in zoom-in duration-300 ${
                           s.status === 'done' ? 'bg-teal-500' : s.status === 'active' ? 'bg-teal-400 animate-pulse' : 'bg-slate-200'
                        }`} />
                        <h5 className={`text-sm font-black tracking-tight ${s.status === 'upcoming' ? 'text-slate-400' : 'text-slate-800'}`}>{s.label}</h5>
                        <p className="text-[11px] text-slate-400 font-bold mt-1 uppercase tracking-widest">{s.time}</p>
                     </div>
                  ))}
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const EvidenceLockerTab = () => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
    <div className="flex justify-between items-center">
       <h3 className="text-lg font-black text-slate-900 leading-none">Global Evidence Locker</h3>
       <div className="flex gap-2">
          <div className="relative">
             <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
             <input type="text" placeholder="Search evidence hash..." className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-xs" />
          </div>
          <button className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg flex items-center gap-2">
             <Download className="w-3.5 h-3.5" /> Export Manifest
          </button>
       </div>
    </div>
    <div className="border border-slate-100 rounded-xl overflow-hidden overflow-x-auto">
       <table className="w-full text-left text-xs whitespace-nowrap">
          <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold">
             <tr>
                <th className="px-4 py-3">E-ID</th>
                <th className="px-4 py-3">Case ID</th>
                <th className="px-4 py-3">Filename</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Uploaded</th>
                <th className="px-4 py-3">Integrity</th>
                <th className="px-4 py-3">Access Count</th>
             </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-slate-600 italic">
             {[
               { id: 'EV-012', case: 'DF-0891', file: 'Screenshot.png', type: 'PNG', time: 'Today', integrity: 'Verified', access: 3 },
               { id: 'EV-013', case: 'DF-0891', file: 'Bank.pdf', type: 'PDF', time: 'Today', integrity: 'Verified', access: 1 },
               { id: 'EV-014', case: 'DF-0834', file: 'Identity.jpg', type: 'JPG', time: 'Yesterday', integrity: 'Verified', access: 5 },
               { id: 'EV-015', case: 'DF-0779', file: 'ChatLog.txt', type: 'TXT', time: '2 days ago', integrity: 'Pending', access: 2 },
             ].map((e, i) => (
                <tr key={i} className="hover:bg-slate-50 cursor-pointer">
                   <td className="px-4 py-3 font-bold text-teal-600">{e.id}</td>
                   <td className="px-4 py-3 font-bold">{e.case}</td>
                   <td className="px-4 py-3">{e.file}</td>
                   <td className="px-4 py-3">{e.type}</td>
                   <td className="px-4 py-3 text-slate-400">{e.time}</td>
                   <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${e.integrity === 'Verified' ? 'bg-teal-100 text-teal-700' : 'bg-amber-100 text-amber-700'}`}>{e.integrity}</span></td>
                   <td className="px-4 py-3 font-bold pl-8">{e.access}</td>
                </tr>
             ))}
          </tbody>
       </table>
    </div>
  </div>
);

const ActivityLogTab = () => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
    <h3 className="text-lg font-black text-slate-900 leading-none">Internal Activity History</h3>
    <div className="overflow-x-auto">
       <table className="w-full text-left text-xs whitespace-nowrap">
          <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-widest">
             <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Action Type</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Result</th>
                <th className="px-4 py-3">IP Address</th>
             </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-slate-700 font-mono">
             {[
                { time: '2026-04-29 11:20:45', action: 'VIEW_EVIDENCE', target: 'EV-012', res: 'SUCCESS', ip: '192.168.1.42' },
                { time: '2026-04-29 11:18:22', action: 'UPDATE_STATUS', target: 'DF-0891', res: 'SUCCESS', ip: '192.168.1.42' },
                { time: '2026-04-29 10:05:10', action: 'LOGIN', target: 'INV-0042', res: 'SUCCESS', ip: '192.168.1.42' },
                { time: '2026-04-28 17:45:33', action: 'REQUEST_COLLAB', target: 'INV-0072', res: 'SUCCESS', ip: '202.164.22.1' },
             ].map((L, i) => (
                <tr key={i} className="hover:bg-slate-50">
                   <td className="px-4 py-3 text-slate-400">{L.time}</td>
                   <td className="px-4 py-3 text-teal-600 font-bold">{L.action}</td>
                   <td className="px-4 py-3 text-slate-800">{L.target}</td>
                   <td className="px-4 py-3"><span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 rounded text-[9px] font-black">{L.res}</span></td>
                   <td className="px-4 py-3 text-slate-400">{L.ip}</td>
                </tr>
             ))}
          </tbody>
       </table>
    </div>
  </div>
);

const CollaborationTab = () => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
     <div className="lg:col-span-2 space-y-6 overflow-y-auto">
        <h3 className="text-lg font-black text-slate-900 leading-none">External Cases Shared with Me</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           {[
             { id: 'DF-0652', owner: 'Inv. Sultana', type: 'Phishing', access: 'View Only' },
             { id: 'DF-0711', owner: 'Inv. Kabir', type: 'Threats', access: 'Collaborator' },
           ].map((c, i) => (
              <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-300 transition-all">
                 <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] font-bold text-slate-400">{c.id}</span>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-black rounded uppercase tracking-tighter">{c.access}</span>
                 </div>
                 <h4 className="text-sm font-bold text-slate-800 mb-1">{c.type}</h4>
                 <p className="text-[10px] text-slate-400 mb-4">Primary: {c.owner}</p>
                 <button className="w-full py-1.5 bg-teal-50 text-teal-700 text-[11px] font-black rounded active:scale-95 transition-all">Access Details</button>
              </div>
           ))}
        </div>
     </div>
     <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
           <h3 className="text-sm font-black text-slate-800 flex items-center gap-2 italic uppercase">
             <MessageSquare className="w-4 h-4 text-teal-600" /> Collaboration Feed
           </h3>
        </div>
        <div className="flex-1 p-4 space-y-4 overflow-y-auto">
           {[
             { user: 'Sultana', msg: 'Started investigation on the logs for DF-0652. Will update with findings.', time: '1h ago', side: 'left' },
             { user: 'You', msg: 'Acknowledged. I will check the evidence bank for matching signatures.', time: '45m ago', side: 'right' },
           ].map((m, i) => (
              <div key={i} className={`flex flex-col ${m.side === 'right' ? 'items-end' : 'items-start'}`}>
                 <div className={`max-w-[80%] p-3 rounded-2xl text-xs font-medium leading-relaxed ${
                    m.side === 'right' ? 'bg-teal-600 text-white rounded-tr-none' : 'bg-slate-100 text-slate-800 rounded-tl-none'
                 }`}>
                    {m.msg}
                 </div>
                 <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{m.user} • {m.time}</span>
              </div>
           ))}
        </div>
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex gap-2">
           <input type="text" placeholder="Type message..." className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs" />
           <button className="p-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 shadow-md transition-all active:scale-90">
             <ChevronRight className="w-4 h-4" />
           </button>
        </div>
     </div>
  </div>
);

const PerformanceTab = () => {
  const closedData = [
    { month: 'Nov', cases: 2 }, { month: 'Dec', cases: 5 }, { month: 'Jan', cases: 8 },
    { month: 'Feb', cases: 4 }, { month: 'Mar', cases: 6 }, { month: 'Apr', cases: 4 },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: 'Efficiency Score', value: '92%', icon: <TrendingUp className="w-5 h-5" />, color: 'text-teal-600' },
            { label: 'Integrity Rating', value: '100%', icon: <Shield className="w-5 h-5" />, color: 'text-emerald-600' },
            { label: 'Avg Res. Time', value: '5.2d', icon: <Clock className="w-5 h-5" />, color: 'text-blue-600' },
            { label: 'Commendations', value: '1', icon: <Award className="w-5 h-5" />, color: 'text-amber-600' },
          ].map((s, i) => (
             <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center text-center">
                <div className={`w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center mb-3 border border-slate-100 ${s.color}`}>
                   {s.icon}
                </div>
                <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{s.label}</p>
             </div>
          ))}
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
             <h4 className="text-sm font-black text-slate-900 mb-8 uppercase tracking-widest">Cases Closed Trend</h4>
             <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={closedData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 'bold', fill: '#94A3B8' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: 'bold', fill: '#94A3B8' }} />
                      <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                      <Bar dataKey="cases" fill="#0F4C3A" radius={[4, 4, 0, 0]} />
                   </BarChart>
                </ResponsiveContainer>
             </div>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 overflow-hidden">
             <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Recent Commendation</h4>
             <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 italic">
                <p className="text-xs text-slate-600 leading-relaxed">"Inspector Rafiqul demonstrated exceptional technical precision in analyzing the SHA-256 signatures for the DF-0891 case, leading to a swift identification of the suspect's origin. Keep up the high standard."</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
                   <span className="text-[10px] font-black text-slate-400 uppercase">Supervisory Office</span>
                   <span className="text-[10px] font-bold text-slate-500 italic">Received 12 Apr 2026</span>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
};

export default InvestigatorDashboard;
