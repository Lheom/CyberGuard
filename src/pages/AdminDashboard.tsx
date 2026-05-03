import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  LineChart, Line, XAxis, YAxis, CartesianGrid
} from 'recharts';
import {
  Bell, LayoutDashboard, Briefcase, Activity, Users, Shield, FileText, ActivitySquare, Settings, LogOut, Globe
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import CaseRoutingSystem from '../components/CaseRoutingSystem';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('Overview');
  const [currentTime, setCurrentTime] = useState(new Date());
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const menuItems = [
    { id: 'Overview', icon: LayoutDashboard },
    { id: 'Case Management', icon: Briefcase },
    { id: 'AI Routing Monitor', icon: Activity, badge: 3 },
    { id: 'User Management', icon: Users },
    { id: 'Evidence Vault', icon: Shield },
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
        
        <div className="p-6 border-t border-white/10">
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
            
            <button className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button onClick={() => navigate('/awareness')} className="p-2 text-slate-400 hover:text-teal-600 transition-colors tooltip-trigger" title="Cyber Awareness">
              <Globe className="w-5 h-5" />
            </button>
            <button className="p-2 text-slate-400 hover:text-teal-600 transition-colors tooltip-trigger" title="Settings">
              <Settings className="w-5 h-5" />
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
  const [activityFeed, setActivityFeed] = useState([
    { id: 1, time: '2 mins ago', type: 'Re-route Approved', desc: 'Case DF-2026-1021 routed to CID Cyber Police.', color: 'bg-teal-600' },
    { id: 2, time: '5 mins ago', type: 'AI Routed (Flagged)', desc: 'Case DF-2026-1020 routed to CID Cyber Police.', color: 'bg-amber-500' },
    { id: 3, time: '12 mins ago', type: 'Manual Review Required', desc: 'Inv. Rahman assigned to DF-2026-0988.', color: 'bg-rose-500' },
    { id: 4, time: '28 mins ago', type: 'Evidence Uploaded', desc: '3 files added to DF-2026-0992.', color: 'bg-blue-500' },
    { id: 5, time: '1 hour ago', type: 'Resolved', desc: 'Case DF-2026-0814 closed (Prosecution recommended).', color: 'bg-emerald-500' },
    { id: 6, time: '1.5 hours ago', type: 'Re-route Request', desc: 'New investigator account created (INV-0102).', color: 'bg-purple-500' },
    { id: 7, time: '2 hours ago', type: 'AI Routed (Auto)', desc: 'Case DF-2026-1019 routed to DMP CCD.', color: 'bg-teal-600' },
    { id: 8, time: '2.5 hours ago', type: 'New Case', desc: 'Case DF-2026-1018 submitted by citizen.', color: 'bg-slate-500' },
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActivityFeed(prev => {
        const newEvent = {
          id: Date.now(),
          time: 'Just now',
          type: 'AI Routed',
          desc: `Case DF-2026-${Math.floor(1000 + Math.random() * 9000)} routed by AI Engine.`,
          color: 'bg-teal-500'
        };
        return [newEvent, ...prev.slice(0, 7)];
      });
    }, 5000 * 60); // Slowed down so it doesn't flicker constantly
    return () => clearInterval(timer);
  }, []);

  const kpis = [
    { label: 'Total Cases (all time)', value: '1,284', trend: 'green' },
    { label: 'Active Cases', value: '347', trend: 'amber' },
    { label: 'Resolved This Month', value: '89', trend: 'green' },
    { label: 'AI Auto-Routed Today', value: '23', sub: '2 flagged · 1 manual review', trend: 'green' },
    { label: 'Pending Manual Review', value: '14', trend: 'red' },
    { label: 'Avg. Resolution Time', value: '6.2 days', trend: 'amber' },
  ];

  const lineData = [
    { name: '1', submitted: 12, resolved: 8 }, { name: '5', submitted: 19, resolved: 10 },
    { name: '10', submitted: 15, resolved: 14 }, { name: '15', submitted: 22, resolved: 18 },
    { name: '20', submitted: 28, resolved: 20 }, { name: '25', submitted: 24, resolved: 25 },
    { name: '30', submitted: 30, resolved: 28 },
  ];

  const pieData = [
    { name: 'Financial Fraud', value: 34, color: '#3B82F6' },
    { name: 'Harassment/Threats', value: 22, color: '#F59E0B' },
    { name: 'Identity Theft', value: 18, color: '#8B5CF6' },
    { name: 'Hacking', value: 14, color: '#EF4444' },
    { name: 'CSAM', value: 7, color: '#EC4899' },
    { name: 'Other', value: 5, color: '#94A3B8' },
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

import { ChevronLeft, ChevronRight, Search, Filter, X, Download } from 'lucide-react';

const mockCases = Array.from({ length: 20 }).map((_, i) => ({
  id: `DF-2026-${1000 + i}`,
  complainant: ['Abdul Rahman', 'Fatima Begum', 'Kamrul Hasan', 'Sadia Islam', 'Tanvir Ahmed'][i % 5],
  crimeType: ['Financial Fraud', 'Harassment', 'Identity Theft', 'Hacking', 'CSAM'][i % 5],
  agency: ['CID Cyber Police', 'DMP CCD', 'PCSWC', 'BTRC CIRT', 'Unassigned'][i % 5],
  investigator: ['Inv. Rahman', 'Inv. Sultana', 'Inv. Kabir', 'Pending', 'Pending'][i % 5],
  status: ['New', 'Under Investigation', 'Pending Evidence', 'Resolved', 'Escalated'][i % 5],
  priority: ['High', 'Medium', 'Low'][i % 3],
  submitted: `2026-04-${(10 + i).toString().padStart(2, '0')}`,
  updated: `2026-04-${(11 + i).toString().padStart(2, '0')}`,
  description: 'Complainant reported unauthorized access to their primary email account followed by a transfer of 50,000 BDT from their mobile banking. Phishing link was clicked on a social media message. Immediate assistance requested to block further transactions and identify the perpetrator.'
}));

const CaseManagementTab = () => {
  const [cases, setCases] = useState(mockCases);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCase, setSelectedCase] = useState<any>(null);
  const [activeCaseTab, setActiveCaseTab] = useState('Overview');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  const filteredCases = cases.filter(c => 
    c.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.complainant.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const displayedCases = filteredCases.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const toggleRow = (id: string) => {
    const newSet = new Set(selectedRows);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedRows(newSet);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'New': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Under Investigation': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Pending Evidence': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Resolved': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Escalated': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters and Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search Case ID or complainant..." 
              className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="flex items-center gap-2 px-6 py-3 border border-slate-200 rounded-2xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all active:scale-95">
            <Filter className="w-4 h-4" /> Filters
          </button>
        </div>
        
        {selectedRows.size > 0 && (
          <button 
            onClick={() => {
              setCases(prev => prev.map(c => selectedRows.has(c.id) ? { ...c, investigator: 'Inv. Newly Assigned', status: 'Under Investigation' } : c));
              toast.success(`Assigned investigators to ${selectedRows.size} cases`);
              setSelectedRows(new Set());
            }}
            className="w-full sm:w-auto px-6 py-3 bg-teal-600 text-white rounded-2xl text-sm font-bold hover:bg-teal-700 transition-colors shadow-sm active:scale-95"
          >
            Assign Investigator ({selectedRows.size})
          </button>
        )}
      </div>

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
            {displayedCases.map(c => (
              <tr key={c.id} className="hover:bg-slate-50 cursor-pointer transition-colors" onClick={() => { setSelectedCase(c); setActiveCaseTab('Overview'); }}>
                <td className="px-6 py-4 w-10" onClick={e => e.stopPropagation()}>
                  <input type="checkbox" className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 w-4 h-4" 
                    checked={selectedRows.has(c.id)} onChange={() => toggleRow(c.id)} 
                  />
                </td>
                <td className="px-6 py-4 font-black text-teal-600">{c.id}</td>
                <td className="px-6 py-4 text-slate-800 font-bold">{c.complainant}</td>
                <td className="px-6 py-4 text-slate-600">{c.crimeType}</td>
                <td className="px-6 py-4 text-slate-600">{c.agency}</td>
                <td className="px-6 py-4 text-slate-600 font-medium">{c.investigator}</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 text-[10px] uppercase border rounded-full font-black tracking-widest ${getStatusColor(c.status)}`}>
                    {c.status}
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
      {selectedCase && (
        <div className="fixed inset-0 z-50 flex justify-end" style={{ minHeight: '100%' }}>
          <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm" onClick={() => setSelectedCase(null)} />
          <div className="relative w-full max-w-[600px] bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-black text-slate-800">{selectedCase.id}</h2>
                <span className={`px-3 py-1 text-[10px] uppercase tracking-widest rounded-full font-black ${getStatusColor(selectedCase.status)}`}>
                  {selectedCase.status}
                </span>
                {selectedCase.priority === 'High' && <span className="bg-rose-100 text-rose-700 text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest">HIGH PRIORITY</span>}
              </div>
              <button onClick={() => setSelectedCase(null)} className="p-2 text-slate-400 hover:bg-slate-200 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex px-6 border-b border-slate-100 bg-slate-50 overflow-x-auto scrollbar-hide">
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
                      <p><span className="text-slate-400 w-24 inline-block font-bold">Name:</span> <span className="font-bold text-slate-800">{selectedCase.complainant}</span></p>
                      <p><span className="text-slate-400 w-24 inline-block font-bold">Contact:</span> <span className="font-bold text-slate-800">+880 17** ****92</span></p>
                      <p><span className="text-slate-400 w-24 inline-block font-bold">Submitted:</span> <span className="font-bold text-slate-800">{selectedCase.submitted}</span></p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Case Description</h4>
                    <div className="text-sm font-medium text-slate-600 bg-slate-50 p-5 rounded-2xl border border-slate-100 leading-relaxed italic">
                      "{selectedCase.description}"
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Assignment</h4>
                    <select 
                      onChange={(e) => {
                         setCases(prev => prev.map(c => c.id === selectedCase.id ? { ...c, investigator: e.target.value } : c));
                         setSelectedCase(prev => ({ ...prev, investigator: e.target.value }));
                         toast.success(`Assigned to ${e.target.value}`);
                      }}
                      className="w-full p-4 border border-slate-200 rounded-2xl text-sm font-bold bg-slate-50 focus:ring-2 focus:ring-teal-500 outline-none"
                      value={selectedCase.investigator}
                    >
                      <option value="Inspector Rahman (CID)">Inspector Rahman (CID)</option>
                      <option value="Inspector Kabir (DMP)">Inspector Kabir (DMP)</option>
                      <option value="Pending">Pending</option>
                      <option value="Reassign to different agency...">Reassign to different agency...</option>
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
                    {['Submitted', 'Validated', 'AI Routed', 'Assigned'].map((step, i) => (
                      <div key={i} className="relative pl-8">
                        <div className="absolute w-4 h-4 bg-teal-500 rounded-full -left-[9px] top-0.5 ring-4 ring-white" />
                        <p className="text-sm font-black text-slate-800">{step}</p>
                        <p className="text-xs font-medium text-slate-400 mt-1">2026-04-{10 + i} 10:00 AM</p>
                      </div>
                    ))}
                    <div className="relative pl-8">
                      <div className="absolute w-4 h-4 bg-slate-200 border-2 border-slate-300 rounded-full -left-[9px] top-0.5 ring-4 ring-white" />
                      <p className="text-sm font-bold text-slate-400">Under Investigation</p>
                    </div>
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
            <div className="p-6 border-t border-slate-100 bg-white flex gap-4">
              <button 
                onClick={() => {
                  setCases(prev => prev.map(c => c.id === selectedCase.id ? { ...c, status: 'Escalated', priority: 'High' } : c));
                  toast.error(`Case ${selectedCase.id} escalated!`);
                  setSelectedCase(null);
                }}
                className="flex-1 py-4 bg-rose-50 text-rose-700 font-black uppercase tracking-widest rounded-2xl border-2 border-rose-100 hover:bg-rose-100 transition-colors text-[10px]"
              >
                Escalate Case
              </button>
              <button 
                onClick={() => {
                  setCases(prev => prev.map(c => c.id === selectedCase.id ? { ...c, status: 'Resolved' } : c));
                  toast.success(`Case ${selectedCase.id} closed`);
                  setSelectedCase(null);
                }}
                className="flex-1 py-4 bg-slate-900 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-slate-800 shadow-xl shadow-slate-200 transition-all text-[10px]"
              >
                Close Case
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { BarChart, Bar, Legend as RechartsLegend } from 'recharts';

const AIRoutingMonitorTab = () => {
  const decisions = [
    { id: 'DF-2026-1021', type: 'Financial Fraud', score: 92, agency: 'CID Cyber Police', rule: 'Fin-Rule-01', time: '1.2s', outcome: 'Accepted' },
    { id: 'DF-2026-1020', type: 'CSAM', score: 98, agency: 'PCSWC', rule: 'CSAM-Priority-01', time: '0.8s', outcome: 'Accepted' },
    { id: 'DF-2026-1019', type: 'Hacking', score: 71, agency: 'BTRC CIRT', rule: 'Tech-Rule-04', time: '1.5s', outcome: 'Overridden' },
    { id: 'DF-2026-1018', type: 'Harassment', score: 88, agency: 'DMP CCD', rule: 'Social-Rule-02', time: '1.1s', outcome: 'Accepted' },
    { id: 'DF-2026-1017', type: 'Identity Theft', score: 58, agency: 'CID Cyber Police', rule: 'Fallback-01', time: '2.1s', outcome: 'Overridden' },
  ];

  const rules = [
    { name: 'Financial Fraud Primary', condition: 'Crime Type = Financial Fraud → Route to CID Cyber Police', active: true, modified: '2026-04-01', matches: 342 },
    { name: 'CSAM Auto-Escalate', condition: 'Crime Type = CSAM → Route to PCSWC (High Priority)', active: true, modified: '2026-03-15', matches: 84 },
    { name: 'Harassment/DMP', condition: 'Crime Type = Harassment AND Location = Dhaka → DMP CCD', active: true, modified: '2026-04-10', matches: 219 },
    { name: 'BTRC Infrastructure', condition: 'Crime Type = Hacking AND Target = Telecom → Route to BTRC CIRT', active: false, modified: '2026-02-28', matches: 12 },
  ];

  const workloadData = [
    { name: 'Agencies', 'PCSWC': 45, 'DMP CCD': 80, 'CID': 120, 'BTRC CIRT': 30 }
  ];

  return (
    <div className="space-y-6">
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
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {decisions.map((d, i) => (
                <tr key={i}>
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
                    <span className={`px-2 py-1 text-[10px] uppercase font-bold rounded-full ${d.outcome === 'Accepted' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {d.outcome}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <h3 className="text-base font-bold text-slate-800 mb-4">Routing Rules Engine</h3>
          <div className="space-y-3 flex-1 overflow-y-auto">
            {rules.map((rule, i) => (
              <div key={i} className="border border-slate-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-bold text-slate-800 text-sm">{rule.name}</h4>
                  <button className={`w-10 h-5 rounded-full relative transition-colors ${rule.active ? 'bg-emerald-500' : 'bg-slate-300'}`}>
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
    </div>
  );
}

const UserManagementTab = () => {
  const [activeTab, setActiveTab] = useState<'Citizens'|'Investigators'>('Citizens');
  const [showAddModal, setShowAddModal] = useState(false);

  const citizens = [
    { id: 'CIT-001', name: 'Abdul Rahman', phone: '+8801711223344', email: 'abdul@example.com', cases: 2, active: '2 hours ago', status: 'Active' },
    { id: 'CIT-002', name: 'Fatima Begum', phone: '+8801811223344', email: 'fatima@example.com', cases: 1, active: '1 day ago', status: 'Active' },
    { id: 'CIT-003', name: 'Kamrul Hasan', phone: '+8801911223344', email: 'kamrul@example.com', cases: 0, active: '3 days ago', status: 'Suspended' },
  ];

  const investigators = [
    { id: 'INV-001', name: 'Inspector Rafiqul', agency: 'CID Cyber Police', spec: 'Financial Crimes', activeCases: 12, closed: 45, time: '3.2 days', status: 'Active' },
    { id: 'INV-002', name: 'Sub-Insp. Sultana', agency: 'DMP CCD', spec: 'Harassment', activeCases: 8, closed: 30, time: '2.5 days', status: 'Active' },
    { id: 'INV-003', name: 'Officer Kabir', agency: 'PCSWC', spec: 'CSAM', activeCases: 5, closed: 12, time: '4.1 days', status: 'On Leave' },
  ];

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex space-x-2 border border-slate-200 p-1 rounded-lg bg-slate-50">
          <button onClick={() => setActiveTab('Citizens')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === 'Citizens' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>Citizens</button>
          <button onClick={() => setActiveTab('Investigators')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === 'Investigators' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>Investigators</button>
        </div>
        {activeTab === 'Investigators' && (
          <button onClick={() => setShowAddModal(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm">
            + Add New Investigator
          </button>
        )}
      </div>

      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        {activeTab === 'Citizens' ? (
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Name</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Cases</th><th className="px-4 py-3">Last Active</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {citizens.map((c, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-blue-600 font-medium">{c.id}</td>
                  <td className="px-4 py-3 text-slate-800">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.phone}</td>
                  <td className="px-4 py-3 text-slate-600">{c.email}</td>
                  <td className="px-4 py-3 text-slate-600 pl-6">{c.cases}</td>
                  <td className="px-4 py-3 text-slate-500">{c.active}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 text-[10px] rounded-full uppercase font-bold ${c.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{c.status}</span></td>
                  <td className="px-4 py-3 space-x-2"><button className="text-blue-600 hover:text-blue-800 font-medium">View</button><button className="text-red-600 hover:text-red-800 font-medium">Suspend</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Name</th><th className="px-4 py-3">Agency</th><th className="px-4 py-3">Specialization</th><th className="px-4 py-3">Active/Closed</th><th className="px-4 py-3">Avg Time</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {investigators.map((c, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-blue-600 font-medium">{c.id}</td>
                  <td className="px-4 py-3 text-slate-800">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.agency}</td>
                  <td className="px-4 py-3 text-slate-600">{c.spec}</td>
                  <td className="px-4 py-3 text-slate-600">{c.activeCases} / {c.closed}</td>
                  <td className="px-4 py-3 text-slate-500">{c.time}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 text-[10px] rounded-full uppercase font-bold ${c.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{c.status}</span></td>
                  <td className="px-4 py-3 space-x-2"><button className="text-blue-600 hover:text-blue-800 font-medium">Profile</button><button className="text-red-600 hover:text-red-800 font-medium">Suspend</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ minHeight: '100%' }}>
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Add New Investigator</h3>
            <div className="space-y-4">
              <div><label className="text-xs font-bold text-slate-500 mb-1 block">Full Name</label><input type="text" className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none" /></div>
              <div><label className="text-xs font-bold text-slate-500 mb-1 block">Agency</label><select className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"><option>CID Cyber Police</option><option>DMP CCD</option></select></div>
              <div><label className="text-xs font-bold text-slate-500 mb-1 block">Clearance Level (1-5)</label><input type="range" min="1" max="5" defaultValue="3" className="w-full" /></div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">Cancel</button>
              <button onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Add Investigator</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const EvidenceVaultTab = () => {
  const [checking, setChecking] = useState(false);
  const evidence = [
    { id: 'EV-0012', case: 'DF-2026-1021', type: 'Image (PNG)', size: '2.4 MB', uploader: 'CIT-001', time: '2026-04-12 10:20 AM', hash: 'a5f9e2b1...88c2', status: 'Verified' },
    { id: 'EV-0013', case: 'DF-2026-1021', type: 'Document (PDF)', size: '1.1 MB', uploader: 'CIT-001', time: '2026-04-12 10:21 AM', hash: 'b72c910f...14a9', status: 'Pending' },
    { id: 'EV-0014', case: 'DF-2026-0988', type: 'Video (MP4)', size: '15.6 MB', uploader: 'INV-001', time: '2026-04-10 14:45 PM', hash: 'e892da11...ff20', status: 'Verified' },
    { id: 'EV-0015', case: 'DF-2026-0942', type: 'Audio (MP3)', size: '4.2 MB', uploader: 'CIT-008', time: '2026-04-09 09:12 AM', hash: 'c1294ab1...001a', status: 'Tampered' },
  ];

  const triggerCheck = () => {
    setChecking(true);
    setTimeout(() => setChecking(false), 2000);
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h3 className="text-lg font-bold text-slate-800">Evidence Vault</h3>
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
          <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
            <tr><th className="px-4 py-3">Evidence ID</th><th className="px-4 py-3">Case ID</th><th className="px-4 py-3">File Type</th><th className="px-4 py-3">Size</th><th className="px-4 py-3">Uploaded By</th><th className="px-4 py-3">Upload Time</th><th className="px-4 py-3">Hash (SHA-256)</th><th className="px-4 py-3">Integrity</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {evidence.map((e, i) => (
              <tr key={i} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-blue-600 font-medium">{e.id}</td>
                <td className="px-4 py-3 text-slate-600">{e.case}</td>
                <td className="px-4 py-3 text-slate-800">{e.type}</td>
                <td className="px-4 py-3 text-slate-500">{e.size}</td>
                <td className="px-4 py-3 text-slate-600">{e.uploader}</td>
                <td className="px-4 py-3 text-slate-500">{e.time}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-400">{e.hash}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${e.status === 'Verified' ? 'bg-emerald-500' : e.status === 'Tampered' ? 'bg-red-500' : 'bg-amber-500'}`} />
                    <span className={`text-xs font-bold uppercase ${e.status === 'Verified' ? 'text-emerald-700' : e.status === 'Tampered' ? 'text-red-700' : 'text-amber-700'}`}>{e.status}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const AuditLogsTab = () => {
  const logs = [
    { time: '2026-04-12 11:45:12', actor: 'INV-001 (Investigator)', action: 'View Evidence', target: 'EV-0012', ip: '103.22.11.45', session: 'ses_8f9x', result: 'Success' },
    { time: '2026-04-12 11:42:05', actor: 'SYS-AI (System)', action: 'Route Case', target: 'DF-2026-1021', ip: 'internal', session: 'system', result: 'Success' },
    { time: '2026-04-12 11:39:10', actor: 'ADM-001 (Admin)', action: 'Update Rule', target: 'Fin-Rule-01', ip: '103.44.22.11', session: 'ses_2a1b', result: 'Success' },
    { time: '2026-04-12 11:15:30', actor: 'CIT-001 (Citizen)', action: 'Login', target: '-', ip: '114.33.22.11', session: 'ses_9k2m', result: 'Fail (Bad Pwd)' },
  ];

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><FileText className="w-5 h-5 text-blue-600"/> Immutable Audit Log</h3>
        <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>
      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
            <tr><th className="px-4 py-3">Timestamp</th><th className="px-4 py-3">Actor</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Target</th><th className="px-4 py-3">IP Address</th><th className="px-4 py-3">Result</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono text-xs">
            {logs.map((L, i) => (
              <tr key={i} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-500">{L.time}</td>
                <td className="px-4 py-3 text-blue-600 font-medium">{L.actor}</td>
                <td className="px-4 py-3 text-slate-800">{L.action}</td>
                <td className="px-4 py-3 text-slate-600">{L.target}</td>
                <td className="px-4 py-3 text-slate-400">{L.ip}</td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded font-bold uppercase ${L.result.includes('Success') ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{L.result}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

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
              { type: 'Warning', svc: 'AI Engine', msg: 'Confidence threshold below 50% for DF-2026-1017.', time: '2 hours ago' },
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
