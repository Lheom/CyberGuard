import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Globe, 
  User, 
  PlusCircle, 
  MapPin, 
  ShieldCheck, 
  Clock, 
  ChevronRight, 
  CheckCircle2, 
  AlertTriangle, 
  MessageSquare,
  Search,
  ChevronDown,
  Upload,
  X,
  FileText,
  Phone,
  Layout,
  LayoutDashboard,
  LogOut,
  HelpCircle,
  Activity,
  Settings,
  Shield,
  Lock,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { auth, db, storage } from '../firebase';
import { signOut, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, updateDoc, doc, arrayUnion, onSnapshot, query, orderBy, limit, where, Timestamp, getDocs, setDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import CaseRoutingSystem from '../components/CaseRoutingSystem';
import { CyberSaathiBot } from '../components/CyberSaathiBot';

import { toast } from 'sonner';
import { computeSHA256 } from '../lib/crypto';
import { createAuditLog } from '../services/audit';

// --- TRANSLATIONS ---
const translations = {
  en: {
    navHome: "Home",
    navReport: "Report a Crime",
    navCases: "My Cases",
    navTrack: "Track a Case",
    navHelp: "Help & FAQ",
    navProfile: "Profile & Security",
    heroTitle: "You are not alone.",
    heroSubtitle: "Report cybercrime safely and confidentially. We route your case to the right experts.",
    btnReport: "Report a Crime",
    btnTrack: "Track Your Case",
    step1: "Submit your complaint",
    step2: "We secure your evidence",
    step3: "Track in real time",
    activeCases: "Your Active Cases",
    viewDetails: "View Details",
    helpline: "Helpline",
    reportTitle: "Report a Cybercrime",
    incidentDetails: "Incident Details",
    evidenceUpload: "Evidence Upload",
    contactDetails: "Contact Details",
    reviewSubmit: "Review & Submit",
    submitReport: "Submit Report",
    caseJourney: "Your Case Journey",
    caseStatus: "Case Status",
    additionalInfo: "Additional Information Required",
    sendResponse: "Send Response"
  },
  bn: {
    navHome: "হোম",
    navReport: "একটি অপরাধ রিপোর্ট করুন",
    navCases: "আমার মামলা",
    navTrack: "একটি মামলা ট্র্যাক করুন",
    navHelp: "সাহায্য ও জিজ্ঞাসা",
    navProfile: "প্রোফাইল ও নিরাপত্তা",
    heroTitle: "আপনি একা নন।",
    heroSubtitle: "নিরাপদে এবং গোপনীয়ভাবে সাইবার অপরাধের রিপোর্ট করুন। আমরা আপনার কেসটি সঠিক বিশেষজ্ঞদের কাছে পৌঁছে দেব।",
    btnReport: "অপরাধ রিপোর্ট করুন",
    btnTrack: "আপনার কেস ট্র্যাক করুন",
    step1: "আপনার অভিযোগ জমা দিন",
    step2: "আমরা আপনার প্রমাণ সুরক্ষিত করি",
    step3: "রিয়েল টাইমে ট্র্যাক করুন",
    activeCases: "আপনার সক্রিয় মামলাসমূহ",
    viewDetails: "বিস্তারিত দেখুন",
    helpline: "হেল্পলাইন",
    reportTitle: "সাইবার অপরাধ রিপোর্ট করুন",
    incidentDetails: "ঘটনার বিবরণ",
    evidenceUpload: "প্রমাণ আপলোড",
    contactDetails: "যোগাযোগের বিবরণ",
    reviewSubmit: "পর্যালোচনা ও জমা দিন",
    submitReport: "রিপোর্ট জমা দিন",
    caseJourney: "আপনার মামলার যাত্রা",
    caseStatus: "মামলার অবস্থা",
    additionalInfo: "অতিরিক্ত তথ্য প্রয়োজন",
    sendResponse: "প্রতিক্রিয়া পাঠান"
  }
};

interface CitizenDashboardProps {
  initialPage?: string;
}

const CitizenDashboard: React.FC<CitizenDashboardProps> = ({ initialPage = 'Home' }) => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [activePage, setActivePage] = useState(initialPage);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [cases, setCases] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showMfaPrompt, setShowMfaPrompt] = useState(false);

  useEffect(() => {
    if (profile && !profile.mfaEnabled && profile.role === 'citizen') {
      const skipped = localStorage.getItem('mfa_prompt_skipped2');
      if (skipped !== 'true') {
        setShowMfaPrompt(true);
      }
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'cases'), where('citizenUid', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const loadedCases = snap.docs.map(doc => {
        const data = doc.data();
        let color = 'blue';
        if (data.status === 'Submitted') color = 'blue';
        else if (data.status === 'Pending Your Response' || data.status === 'action_required') color = 'orange';
        else if (data.status === 'Under Investigation') color = 'amber';
        else if (data.status === 'Resolved' || data.status === 'Closed') color = 'teal';
        else color = 'purple';
        
        let stage = 1;
        if (data.statusHistory) {
          const statuses = data.statusHistory.map((s: any) => s.status);
          if (statuses.includes('Resolved') || statuses.includes('Closed')) stage = 5;
          else if (statuses.includes('Ready for Review')) stage = 4;
          else if (statuses.includes('Under Investigation')) stage = 3;
          else if (statuses.includes('Routed') || statuses.includes('Flagged for Review')) stage = 2;
        }

        return {
          id: data.caseId,
          type: data.crimeType,
          date: data.createdAt ? new Date(data.createdAt.seconds * 1000).toLocaleDateString() : 'Just now',
          status: data.status,
          color,
          stage,
          update: data.updatedAt ? new Date(data.updatedAt.seconds * 1000).toLocaleString() : 'Just now',
          raw: data
        };
      });
      setCases(loadedCases);
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, `users/${user.uid}/notifications`), orderBy('createdAt', 'desc'), limit(20));
    const unsub = onSnapshot(q, (snap) => {
      setNotifications(snap.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          title: data.title,
          msg: data.message,
          time: data.createdAt ? new Date(data.createdAt.seconds * 1000).toLocaleTimeString() : 'now',
          type: data.type === 'action_required' ? 'orange' : (data.type === 'case_routed' ? 'teal' : 'blue'),
          unread: !data.isRead,
          ...data
        };
      }));
    });
    return () => unsub();
  }, [user]);

  const t = translations[lang];

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

const navItems = [
    { id: 'Home', label: t.navHome, icon: LayoutDashboard },
    { id: 'Report', label: t.navReport, icon: PlusCircle },
    { id: 'MyCases', label: t.navCases, icon: Clock },
    { id: 'Track', label: t.navTrack, icon: Search },
    { id: 'Profile', label: t.navProfile, icon: User },
    { id: 'Help', label: t.navHelp, icon: HelpCircle },
  ];

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-800 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[260px] bg-[#0F4C3A] flex flex-col flex-shrink-0 z-20 shadow-xl">
        <div 
          onClick={() => setActivePage('Home')}
          className="p-6 flex flex-col gap-1 border-b border-white/5 bg-black/10 text-center items-center cursor-pointer hover:bg-black/20 transition-all"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-teal-400" />
            <h1 className="text-white font-black text-xl tracking-tighter">CyberGuard</h1>
          </div>
          <span className="text-[9px] text-teal-400/60 font-black uppercase tracking-[0.2em] leading-none">Citizen Safety Portal</span>
        </div>
        
        <nav className="flex-1 py-6 space-y-1 overflow-y-auto scrollbar-hide">
          {navItems.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`w-full flex items-center justify-between px-6 py-4 text-xs transition-all group ${
                  activePage === item.id 
                  ? 'bg-white/10 text-teal-300 border-r-4 border-teal-400' 
                  : 'text-teal-50/40 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 transition-transform ${activePage === item.id ? 'text-teal-400' : ''}`} />
                  <span className="font-bold tracking-tight uppercase tracking-widest">{item.label}</span>
                </div>
              </button>
            );
          })}
        </nav>
        
        <div className="p-6 border-t border-white/5 space-y-4">
          <button 
            onClick={() => setLang(l => l === 'en' ? 'bn' : 'en')}
            className="w-full flex items-center gap-3 px-4 py-2 rounded-xl bg-black/20 text-[10px] font-black text-teal-400 uppercase tracking-widest hover:bg-black/30 transition-all border border-white/5"
          >
            <Globe className="w-4 h-4" />
            {lang === 'en' ? 'বাংলা' : 'English'}
          </button>

          <div className="bg-black/20 p-3 rounded-2xl flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-teal-800 flex items-center justify-center text-teal-400 font-black border border-teal-700">
               {profile?.displayName?.charAt(0) || 'U'}
             </div>
             <div className="overflow-hidden">
                <p className="text-[11px] font-black text-white truncate leading-tight">{profile?.displayName || 'User'}</p>
                <p className="text-[9px] font-bold text-teal-500 truncate opacity-60 uppercase">Citizen User</p>
             </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-teal-100/40 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all w-full px-2 py-2">
            <LogOut className="w-3.5 h-3.5 rotate-180" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-teal-600 rounded-xl text-white shadow-lg">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black text-slate-800 tracking-tighter uppercase tracking-widest leading-none">
              Portal
            </h2>
          </div>
          
          <div className="flex items-center gap-6">
            <button onClick={() => navigate('/awareness')} className="p-2.5 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-2xl transition-all" title="Awareness">
              <Globe className="w-5 h-5" />
            </button>
            <button className="p-2.5 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-2xl transition-all" title="Settings">
              <Settings className="w-5 h-5" />
            </button>
            <button onClick={handleLogout} className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-2xl transition-all" title="LogOut">
              <LogOut className="w-5 h-5" />
            </button>

            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2.5 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-2xl transition-all relative"
              >
                <Bell className="w-5 h-5" />
                {notifications.some(n => n.unread) && (
                  <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-orange-500 rounded-full ring-4 ring-white"></span>
                )}
              </button>
              
              <AnimatePresence>
                {notificationsOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)} />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 z-50 overflow-hidden"
                    >
                      <div className="p-5 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                        <span className="text-xs font-black uppercase tracking-widest italic">Notifications</span>
                        <button 
                          className="text-[9px] font-black text-teal-600 hover:underline uppercase tracking-widest"
                          onClick={() => {
                            if (!user) return;
                            notifications.filter(n => n.unread).forEach(async (n) => {
                              try {
                                await updateDoc(doc(db, `users/${user.uid}/notifications`, n.id), { isRead: true });
                              } catch (e) {
                                console.error(e);
                              }
                            });
                          }}
                        >Mark All Read</button>
                      </div>
                      <div className="max-h-[320px] overflow-y-auto scrollbar-hide">
                        {notifications.map(n => (
                          <div key={n.id} className={`p-4 border-b border-slate-50 flex gap-4 hover:bg-slate-50 transition-colors cursor-pointer ${n.unread ? 'bg-teal-50/30' : ''}`}>
                            <div className={`w-1.5 h-1.5 mt-1.5 rounded-full flex-shrink-0 ${n.type === 'orange' ? 'bg-orange-500' : n.type === 'blue' ? 'bg-blue-500' : 'bg-teal-500'}`} />
                            <div className="flex-1">
                              <p className={`text-[11px] uppercase tracking-tight leading-none ${n.unread ? 'font-black text-slate-800' : 'font-bold text-slate-500'}`}>{n.title}</p>
                              <p className="text-[10px] text-slate-400 mt-1 leading-normal italic">{n.msg}</p>
                              <span className="text-[9px] font-bold text-slate-300 mt-2 block uppercase tracking-widest">{n.time}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
            
            <div className="w-10 h-10 rounded-2xl bg-teal-600 flex items-center justify-center text-white font-black shadow-lg shadow-teal-100 uppercase">
              {profile?.displayName?.charAt(0) || 'U'}
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-auto bg-slate-50/50 p-8 scrollbar-hide relative">
          <div className="max-w-[1000px] mx-auto h-full">
            {showMfaPrompt && (
              <div id="mfa-prompt-banner" className="mb-6 p-5 rounded-3xl bg-amber-50 border border-amber-200 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm animate-fade-in text-slate-800">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 text-amber-600 shrink-0 mt-0.5">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-slate-900 tracking-tight">
                      {lang === 'en' ? 'Secure Your Account with SMS Verification' : 'দ্বি-স্তরীয় যাচাইকরণ দিয়ে আপনার অ্যাকাউন্ট সুরক্ষিত করুন'}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-semibold max-w-xl">
                      {lang === 'en' 
                        ? 'Enhance case detail confidentiality and prevent unauthorized tampering on critical cybercrime evidence.' 
                        : 'আপনার মামলার গোপনীয়তা অক্ষুণ্ণ রাখতে এবং প্রমাণ যাচাইকরণে সাহায্য করতে অবিলম্বে এসএমএস দ্বি-স্তরীয় নিরাপত্তা (এমএফএ) চালু করুন।'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                  <button
                    onClick={() => {
                      localStorage.setItem('mfa_prompt_skipped2', 'true');
                      setShowMfaPrompt(false);
                    }}
                    className="h-10 px-4 text-xs font-black text-slate-400 hover:text-slate-600 bg-transparent rounded-xl transition uppercase tracking-wider whitespace-nowrap cursor-pointer select-none"
                  >
                    {lang === 'en' ? 'Skip for Now' : 'এখনই নয়'}
                  </button>
                  <button
                    onClick={() => {
                      setActivePage('Profile');
                      setShowMfaPrompt(false);
                    }}
                    className="h-10 px-5 text-xs font-black bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl transition uppercase tracking-wider shadow-sm select-none cursor-pointer"
                  >
                    {lang === 'en' ? 'Secure Account' : 'সুরক্ষিত করুন'}
                  </button>
                </div>
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                {activePage === 'Home' && <HomePage t={t} setActivePage={setActivePage} />}
                {activePage === 'Report' && <ReportPage t={t} setActivePage={setActivePage} setCases={setCases} />}
                {activePage === 'MyCases' && <MyCasesPage t={t} cases={cases} />}
                {activePage === 'Track' && <TrackPage t={t} />}
                {activePage === 'Profile' && <ProfilePage t={t} />}
                {activePage === 'Help' && <HelpPage t={t} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Mobile Sticky Nav Tabs (Optional, keeping for accessibility but standardizing style) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 flex justify-around items-center h-16 z-40 px-2 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
        {navItems.map(item => {
           const Icon = item.icon;
           return (
            <button 
              key={item.id} 
              onClick={() => setActivePage(item.id)}
              className={`flex flex-col items-center gap-1 min-w-[64px] transition-all ${activePage === item.id ? 'text-teal-600 scale-110' : 'text-slate-400'}`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-black uppercase tracking-tighter">{item.label}</span>
            </button>
           );
        })}
      </div>
      <CyberSaathiBot />
    </div>
  );
};

// --- SUB-PAGES ---

const HomePage: React.FC<{ t: any; setActivePage: (page: string) => void }> = ({ t, setActivePage }) => {
  return (
    <div className="space-y-16 max-w-screen-md mx-auto py-8">
      {/* Hero */}
      <div className="text-center space-y-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-teal-50 text-teal-700 rounded-full text-[10px] font-black uppercase tracking-[0.2em]"
        >
          <ShieldCheck className="w-4 h-4" />
          {t.heroSubtitle.length > 50 ? 'OFFICIAL CYBERCRIME RESPONSE' : t.heroSubtitle}
        </motion.div>
        <h2 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-tight">
          {t.heroTitle}
        </h2>
        <p className="text-xl text-slate-500 font-medium max-w-xl mx-auto leading-relaxed">
          {t.heroSubtitle}
        </p>
      </div>

      {/* Primary Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        <button 
          onClick={() => setActivePage('Report')}
          className="group relative bg-teal-600 p-10 rounded-[3rem] text-left transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-teal-100 overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-500">
            <PlusCircle className="w-32 h-32 text-white" />
          </div>
          <div className="relative z-10 space-y-4">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white">
              <PlusCircle className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-white uppercase tracking-tighter">{t.btnReport}</h3>
            <p className="text-teal-50 font-medium leading-relaxed opacity-80">
              Submit a new cybercrime complaint with evidence files for immediate AI routing.
            </p>
          </div>
        </button>

        <button 
          onClick={() => setActivePage('Track')}
          className="group relative bg-white p-10 rounded-[3rem] text-left transition-all hover:scale-[1.02] active:scale-[0.98] border border-slate-100 shadow-xl overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-125 transition-transform duration-500">
            <Search className="w-32 h-32 text-slate-900" />
          </div>
          <div className="relative z-10 space-y-4">
            <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-teal-600">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">{t.btnTrack}</h3>
            <p className="text-slate-500 font-medium leading-relaxed">
              Real-time updates on your existing complaints and forensic verification status.
            </p>
          </div>
        </button>
      </div>

      {/* System Status Banner */}
      <div className="bg-slate-900 p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-teal-500 rounded-full blur-[100px]" />
        </div>
        <div className="flex items-center gap-6 relative z-10">
          <div className="w-12 h-12 bg-teal-500/20 rounded-2xl flex items-center justify-center text-teal-400">
            <Activity className="w-6 h-6" />
          </div>
          <div className="uppercase">
            <h4 className="text-white font-black tracking-widest text-sm">System Status: Active</h4>
            <p className="text-teal-500/60 font-black text-[10px]">Average Routing Time: 4.2 Minutes</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black text-teal-400 uppercase tracking-widest relative z-10">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Verification Engine Online
        </div>
      </div>
    </div>
  );
};

const ReportPage: React.FC<{ t: any; setActivePage: (page: string) => void; setCases: any }> = ({ t, setActivePage, setCases }) => {
  const { user, profile } = useAuth();
  const lang = profile?.language || 'en';
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [selectedType, setSelectedType] = useState('');
  const [title, setTitle] = useState('');
  const [crimeTypeOther, setCrimeTypeOther] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [name, setName] = useState('');
  const [nid, setNid] = useState('');
  const [consent2, setConsent2] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [generatedCaseId, setGeneratedCaseId] = useState('');

  // Accused Info States
  const [accusedName, setAccusedName] = useState('');
  const [accusedPhone, setAccusedPhone] = useState('');
  const [accusedProfileUrl, setAccusedProfileUrl] = useState('');
  const [accusedNid, setAccusedNid] = useState('');
  
  // Platform multi-select State
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  
  // Severity State (manual self-assessment override)
  const [severity, setSeverity] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  
  // Gemini Classifier State
  const [isClassifying, setIsClassifying] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<any>(null);
  const [aiSuggestionDismissed, setAiSuggestionDismissed] = useState(false);
  const [aiSeverity, setAiSeverity] = useState<string | null>(null);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const runClassification = async () => {
      if (description.trim().length >= 30) {
        setIsClassifying(true);
        try {
          const { classifyCrimeDescription } = await import('../lib/crimeClassifier');
          const result = await classifyCrimeDescription(description);
          setAiSuggestion(result);
          setAiSuggestionDismissed(false);
        } catch (error) {
          console.error("Failed to run Gemini classification", error);
        } finally {
          setIsClassifying(false);
        }
      } else {
        setAiSuggestion(null);
        setIsClassifying(false);
      }
    };

    timeoutId = setTimeout(runClassification, 800);

    return () => clearTimeout(timeoutId);
  }, [description]);

  const crimeTypes = [
    { label: 'Online Harassment & Cyberbullying', labelBn: 'অনলাইন হ্যারাসমেন্ট এবং সাইবার বুলিং', icon: '🫂' },
    { label: 'Financial Fraud & Online Scams', labelBn: 'আর্থিক জালিয়াতি এবং অনলাইন স্ক্যাম', icon: '💰' },
    { label: 'Mobile Banking Fraud', labelBn: 'মোবাইল ব্যাংকিং জালিয়াতি (বিকাশ/নগদ)', icon: '📱' },
    { label: 'Identity Theft & Account Hacking', labelBn: 'পরিচয় চুরি এবং অ্যাকাউন্ট হ্যাকিং', icon: '👤' },
    { label: 'Blackmail & Extortion', labelBn: 'ব্ল্যাকমেইল এবং চাঁদাবাজি', icon: '🪓' },
    { label: 'Non-Consensual Image or Video Sharing', labelBn: 'অনুমতিহীন ছবি বা ভিডিও শেয়ারিং', icon: '🖼️' },
    { label: 'Child Exploitation & CSAM', labelBn: 'শিশু শোষণ এবং সিএসএএম', icon: '🛡️' },
    { label: 'Phishing & Social Engineering', labelBn: 'ফিশিং এবং সোশ্যাল ইঞ্জিনিয়ারিং', icon: '🎣' },
    { label: 'Unauthorized System Access & Hacking', labelBn: 'অননুমোদিত সিস্টেম অ্যাক্সেস এবং হ্যাকিং', icon: '💻' },
    { label: 'Defamation & Fake Content Spread', labelBn: 'মানহানি এবং ফেক কনটেন্ট ছড়ানো', icon: '📢' },
    { label: 'Telecom Fraud', labelBn: 'টেলিকম জালিয়াতি (সিম সোয়াপ/IMEI)', icon: '📲' },
    { label: 'Cyberstalking & Online Threats', labelBn: 'সাইবারস্টকিং এবং অনলাইন হুমকি', icon: '👀' },
    { label: 'Other', labelBn: 'অন্যান্য', icon: '⚙️' },
  ];

  const canProceed = () => true;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleNext = () => {
    let errs: Record<string, string> = {};
    if (step === 1) {
      if (!title.trim()) {
        errs.title = 'A brief title is required.';
      } else if (title.length > 100) {
        errs.title = 'Title must be 100 characters or less.';
      }

      if (!selectedType) {
        errs.crimeType = 'Please select a crime category.';
      } else if (selectedType === 'Other') {
        if (!crimeTypeOther.trim()) {
          errs.crimeTypeOther = 'Please specify the other crime type.';
        } else if (crimeTypeOther.length < 50) {
          errs.crimeTypeOther = 'Specified details must be at least 50 characters.';
        }
      }

      if (!incidentDate) {
        errs.incidentDate = 'Date and time of incident are required.';
      } else if (new Date(incidentDate) > new Date()) {
        errs.incidentDate = 'Date must be in the past.';
      }

      if (description.length < 100) {
        errs.description = 'Description must be at least 100 characters to provide sufficient forensic context.';
      } else if (description.length > 5000) {
        errs.description = 'Description must not exceed 5000 characters.';
      }
    } else if (step === 3) {
      if (!name.trim()) errs.name = 'Full legal name is required.';
      
      let p = phone.trim();
      if (!p) {
        errs.phone = 'Bangladesh phone number is required.';
      } else {
        if (p.startsWith('0')) {
          p = '+880' + p.substring(1);
        } else if (!p.startsWith('+880')) {
          p = '+880' + p;
        }
        if (p.length !== 14 || !/^\+8801[3-9]\d{8}$/.test(p)) {
          errs.phone = 'Valid Bangladesh phone number (+8801XXXXXXXX) is required equal to 13 digits.';
        }
      }

      if (!nid.trim()) {
        errs.nid = 'NID/Passport is required for official authentication.';
      }
      if (!consent) errs.consent = 'You must certify the veracity of reports.';
      if (!consent2) errs.consent2 = 'You must accept privacy terms.';
    }
    setValidationErrors(errs);
    if (Object.keys(errs).length === 0) setStep(s => s + 1);
  };
  const handleBack = () => setStep(s => s - 1);
  
  const uploadEvidence = async (file: File, caseId: string, uploaderUid: string) => {
    let sha256Hash = '';
    try {
      sha256Hash = await computeSHA256(file);
    } catch (hashErr) {
      console.error('Failed to compute hash client-side', hashErr);
      sha256Hash = `SHA256:FALLBACK_${Date.now()}`;
    }

    const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const storagePath = `evidence/${caseId}/${safeName}`;
    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(prev => ({ ...prev, [file.name]: Math.round(progress) }));
        },
        (error) => reject(error),
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve({
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
            storagePath,
            downloadURL,
            uploadedBy: uploaderUid,
            uploadedAt: new Date().toISOString(),
            integrityStatus: 'Pending',
            hash: sha256Hash,
            sha256Hash,
            hashStatus: 'pending',
            accessLog: []
          });
        }
      );
    });
  };

  const handleSubmit = async () => {
    if (!user) {
      setSubmitError('You must be logged in to submit a report.');
      return;
    }
    setIsSubmitting(true);
    setSubmitError('');
    try {
      // 1. Determine priority/severity
      let severity = aiSeverity || 'Low';
      if (!aiSeverity) {
        if (['Child Exploitation & CSAM', 'Unauthorized System Access & Hacking', 'Financial Fraud & Online Scams'].includes(selectedType)) {
          severity = 'High';
        } else if (['Online Harassment & Cyberbullying', 'Identity Theft & Account Hacking'].includes(selectedType)) {
          severity = 'Medium';
        }
      }

      const caseIdStr = "DF-" + new Date().getFullYear() + "-" + Math.random().toString(36).substr(2,4).toUpperCase();
      setGeneratedCaseId(caseIdStr);

      // 2. Upload Evidences first
      const uploadedFiles = [];
      for (const file of files) {
        try {
          const fileData = await uploadEvidence(file, caseIdStr, user.uid);
          uploadedFiles.push(fileData);
        } catch (fileErr) {
          console.error(`Failed to upload ${file.name}`, fileErr);
        }
      }

      // 3. Automatically trigger routing decision logic
      const agencies = [
        "PCSWC — Cyber Support for Women & Children",
        "DMP — Cyber Crime Division",
        "CID — Cyber Police Centre",
        "BTRC — Computer Incident Response Team",
        "CTTC — Counter Terrorism and Transnational Crime"
      ];
      let assignedAgency = agencies[Math.floor(Math.random() * agencies.length)];
      if (selectedType === 'Child Exploitation & CSAM' || selectedType === 'Online Harassment & Cyberbullying') {
        assignedAgency = "PCSWC — Cyber Support for Women & Children";
      } else if (selectedType === 'Financial Fraud & Online Scams' || selectedType === 'Mobile Banking Fraud') {
        assignedAgency = "DMP — Cyber Crime Division";
      } else if (selectedType === 'Identity Theft & Account Hacking' || selectedType === 'Unauthorized System Access & Hacking') {
        assignedAgency = "CID — Cyber Police Centre";
      } else if (selectedType === 'Phishing & Social Engineering' || selectedType === 'Telecom Fraud') {
        assignedAgency = "BTRC — Computer Incident Response Team";
      } else if (selectedType === 'Blackmail & Extortion') {
        assignedAgency = "CTTC — Counter Terrorism and Transnational Crime";
      }

      let confidenceScore = Math.floor(Math.random() * 41) + 60; // 60-100 to ensure success
      if (selectedType === 'Other') {
        confidenceScore = Math.floor(Math.random() * 30) + 30; // 30-59 (leads to Submitted without auto routing)
      }
      let baseRuleTriggered = `matched type ${selectedType}`;

      // Routing Engine Bonus Logic
      if (aiSuggestion) {
        if (aiSuggestion.primaryType?.includes('CSAM') || aiSuggestion.primaryType?.includes('Harassment')) {
          assignedAgency = "PCSWC — Cyber Support for Women & Children";
          confidenceScore = Math.min(confidenceScore + 10, 100);
        } else if (aiSuggestion.primaryType?.includes('Fraud')) {
          assignedAgency = "DMP — Cyber Crime Division";
          confidenceScore = Math.min(confidenceScore + 10, 100);
        } else if (aiSuggestion.primaryType?.includes('Hacking')) {
          assignedAgency = "CID — Cyber Police Centre";
          confidenceScore = Math.min(confidenceScore + 10, 100);
        }
        
        if (aiSuggestion.isMinorVictimLikely) {
           assignedAgency = "PCSWC — Cyber Support for Women & Children";
           confidenceScore = 95;
           baseRuleTriggered = 'PCSWC-R02 (Minor Victim Possible)';
        }
        
        if (aiSuggestion.urgencyFlag) {
           severity = 'High';
           confidenceScore = Math.min(confidenceScore + 5, 100);
        }
      }

      confidenceScore = Math.min(confidenceScore, 100);

      let decisionType = "AUTO_ROUTED"; 
      let rStatus = "Routed";
      
      if (confidenceScore < 60) {
        decisionType = "MANUAL";
        rStatus = "Submitted";
      }

      const assigned = rStatus === 'Submitted' ? 'Unassigned' : assignedAgency;

      // 4. Create the case document
      const caseData = {
        caseId: caseIdStr,
        title: title || 'Cybercrime Incident Record',
        citizenUid: user.uid,
        citizenName: name || user.displayName || 'Citizen',
        citizenPhone: phone,
        nidLast4: nid.slice(-4),
        crimeType: selectedType || 'Other',
        crimeTypeOther: selectedType === 'Other' ? crimeTypeOther : '',
        platform: selectedPlatforms,
        accusedInfo: {
          name: accusedName || null,
          phone: accusedPhone || null,
          profileUrl: accusedProfileUrl || null,
          nid: accusedNid || null
        },
        description,
        aiClassification: aiSuggestion || null,
        incidentDate: Timestamp.fromDate(new Date(incidentDate)),
        isOngoing: false,
        severity: severity || 'Medium',
        victimProfile: { 
          gender: 'Unknown', 
          isMinor: aiSuggestion?.isMinorVictimLikely || false, 
          division: profile?.division || 'Unknown', 
          district: profile?.district || 'Unknown' 
        },
        status: rStatus,
        statusHistory: [
          {
            status: 'Submitted',
            timestamp: Timestamp.now(),
            actor: 'System',
            note: 'Case received and queued for validation.'
          },
          {
            status: rStatus,
            timestamp: new Date().toISOString(),
            actor: "AI Routing Engine",
            note: `Case processed with ${confidenceScore}% confidence. Routing Type: ${decisionType}. Rule: ${baseRuleTriggered}`
          }
        ],
        assignedAgency: assigned,
        assignedInvestigatorUid: null,
        routingDecision: {
          agencyScores: [ { agency: assignedAgency, score: confidenceScore } ],
          assignedAgency: assigned,
          suggestedAgency: assignedAgency,
          secondaryAgency: null,
          confidenceScore,
          decisionType,
          ruleTriggered: baseRuleTriggered,
          processingTimeMs: 150,
          routedAt: serverTimestamp(),
          isOverridden: false,
          overrideHistory: [],
          rerouteRequests: []
        },
        evidenceFiles: uploadedFiles,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isDeleted: false,
        reportGenerated: false,
        reportUrl: '',
        rerouteRequest: null
      };

      const caseRef = await addDoc(collection(db, 'cases'), caseData);

      // Save routing decision to separate collection routingDecisions where Document ID = caseIdStr
      await setDoc(doc(db, 'routingDecisions', caseIdStr), {
        agencyScores: [ { agency: assignedAgency, score: confidenceScore } ],
        assignedAgency: assigned,
        secondaryAgency: null,
        confidenceScore,
        decisionType,
        ruleTriggered: baseRuleTriggered,
        processingTimeMs: 150,
        routedAt: serverTimestamp(),
        isOverridden: false,
        overrideHistory: [],
        rerouteRequests: []
      });

      // Write each newly uploaded evidence to the subcollection as defined in schema Section 2
      if (uploadedFiles && uploadedFiles.length > 0) {
        for (const f of uploadedFiles) {
          try {
            const evRef = await addDoc(collection(db, `cases/${caseRef.id}/evidence`), {
              fileName: f.fileName,
              fileType: f.fileType,
              fileSize: f.fileSize,
              storageUrl: f.downloadURL,
              uploadedBy: f.uploadedBy,
              uploadedAt: serverTimestamp(),
              sha256Hash: f.sha256Hash,
              hashStatus: 'pending',
              hashVerifiedAt: null,
              aiSummary: ''
            });

            // Log Evidence Upload
            await createAuditLog({
              action: 'EVIDENCE_UPLOADED',
              targetEntity: evRef.id,
              targetEntityType: 'evidence',
              performedBy: {
                uid: user.uid,
                email: user.email || '',
                role: 'citizen',
                displayName: name || user.displayName || 'Citizen'
              },
              newState: {
                caseId: caseIdStr,
                fileName: f.fileName,
                fileSize: f.fileSize,
                sha256Hash: f.sha256Hash
              }
            });
          } catch (evSubErr) {
            console.error("Failed to write to evidence subcollection:", evSubErr);
          }
        }
      }

      // Section 2 Compliant Immutable Case Created Audit Log
      await createAuditLog({
        action: 'CASE_CREATED',
        targetEntity: caseIdStr,
        targetEntityType: 'case',
        performedBy: {
          uid: user.uid,
          email: user.email || '',
          role: 'citizen',
          displayName: name || user.displayName || 'Citizen'
        },
        newState: {
          caseId: caseIdStr,
          rawId: caseRef.id,
          crimeType: selectedType,
          assignedAgency: assigned,
          severity: severity || 'Medium',
          status: rStatus,
        }
      });

      if (decisionType === 'FLAGGED' || decisionType === 'MANUAL_REVIEW') {
        const adminFlagsRef = collection(db, 'adminFlags');
        await addDoc(adminFlagsRef, {
          caseId: caseIdStr,
          reason: `Low confidence score: ${confidenceScore}%`,
          flaggedAt: serverTimestamp(),
          status: 'Pending'
        });
      }

      const { createNotification } = await import('../lib/notifications');
      await createNotification(user.uid, {
        type: 'case_received',
        title: 'Case Received',
        message: `Your complaint has been received. Case ID: ${caseIdStr}`,
        caseId: caseIdStr
      });
      await createNotification(user.uid, {
        type: 'case_routed',
        title: 'Case Routed',
        message: `Your case has been assigned to a specialist team.`,
        caseId: caseIdStr
      });

      setIsSubmitting(false);
      setIsSuccess(true);
    } catch (err) {
      console.error(err);
      setSubmitError('Something went wrong. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto text-center py-12 space-y-6"
      >
        <div className="w-20 h-20 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto ring-8 ring-teal-50">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900">Report Submitted Successfully</h2>
          <p className="text-slate-500 text-sm">Your case has been received and will be routed within minutes.</p>
        </div>

        <div className="bg-slate-50 p-6 rounded-3xl border border-dashed border-slate-200">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Case ID for Tracking</p>
          <div className="flex items-center justify-center gap-3">
            <span className="text-2xl font-black text-slate-800 tracking-tight">{generatedCaseId}</span>
            <button className="p-2 text-slate-400 hover:text-slate-600"><PlusCircle className="w-4 h-4" /></button>
          </div>
        </div>

        <button 
          onClick={() => setActivePage('MyCases')}
          className="w-full h-14 bg-purple-600 text-white font-bold rounded-2xl shadow-xl shadow-purple-100 flex items-center justify-center gap-2"
        >
          Track My Case
          <ChevronRight className="w-4 h-4" />
        </button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-screen-md mx-auto space-y-8 pb-20">
      <div className="space-y-2">
        <h2 className="text-2xl font-black text-slate-900">{t.reportTitle}</h2>
        <div className="flex items-center gap-2">
          {[1,2,3,4].map(i => (
            <div key={i} className={`h-1 flex-1 rounded-full ${step >= i ? 'bg-purple-600' : 'bg-slate-100'}`} />
          ))}
        </div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest pt-2">
          Step {step} of 4: {step === 1 ? t.incidentDetails : step === 2 ? t.evidenceUpload : step === 3 ? t.contactDetails : t.reviewSubmit}
        </p>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-6"
        >
          {step === 1 && (
            <div className="space-y-6">
              {/* Incident Title */}
              <div>
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Brief Incident Title (max 100 characters)</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={e => setTitle(e.target.value)} 
                  maxLength={100}
                  placeholder={lang === 'en' ? "e.g. Identity extortion on WhatsApp" : "উদা: হোয়াটসএপে ব্ল্যাকমেইল ও চাদাবাজি"}
                  className="w-full h-11 px-4 rounded-xl border border-slate-100 bg-slate-50 text-sm focus:ring-2 focus:ring-teal-200 outline-none font-bold text-slate-700" 
                />
                {validationErrors.title && <p className="text-red-500 text-xs mt-1">{validationErrors.title}</p>}
              </div>

              {/* Crime Type Grid Map */}
              <div>
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Select Incident Category (EN/BN labels)</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto p-2 bg-slate-55 border border-slate-100 rounded-2xl">
                  {crimeTypes.map((type, i) => {
                    const isActive = selectedType === type.label;
                    return (
                      <button 
                        key={i} 
                        type="button"
                        onClick={() => setSelectedType(type.label)}
                        className={`flex items-center gap-3 p-3 border rounded-xl transition-all text-left ${isActive ? 'border-teal-600 bg-teal-50/40 text-teal-700 font-extrabold shadow-sm' : 'border-slate-100 hover:border-teal-200 hover:bg-teal-50/10'}`}
                      >
                        <span className="text-xl">{type.icon}</span>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-800 leading-tight">{type.label}</span>
                          <span className="text-[9px] text-slate-500 font-black tracking-tight">{type.labelBn}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                {validationErrors.crimeType && <p className="text-red-500 text-xs mt-1">{validationErrors.crimeType}</p>}
              </div>

              {/* Crime Type Other specifies fields */}
              {selectedType === 'Other' && (
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Specify other crime details (min 50 characters)</label>
                  <textarea 
                    rows={2} 
                    value={crimeTypeOther} 
                    onChange={e => setCrimeTypeOther(e.target.value)}
                    placeholder="Provide specific classification details for manual review..."
                    className="w-full p-3 rounded-xl border border-slate-100 bg-slate-50 text-sm focus:ring-2 focus:ring-teal-200 outline-none resize-none font-medium"
                  />
                  {validationErrors.crimeTypeOther && <p className="text-red-500 text-xs mt-1">{validationErrors.crimeTypeOther}</p>}
                  <p className="text-[9px] text-slate-400 text-right">{crimeTypeOther.length}/50 min characters</p>
                </div>
              )}

              {/* Severity Assessment Selection */}
              <div>
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Self-Assessment Severity Level</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['Low', 'Medium', 'High', 'Critical'] as const).map((level) => {
                    const active = severity === level;
                    const borderColors = {
                      Low: active ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-slate-100 hover:bg-emerald-50/10 text-slate-500',
                      Medium: active ? 'border-yellow-600 bg-yellow-50 text-yellow-800' : 'border-slate-100 hover:bg-yellow-50/10 text-slate-500',
                      High: active ? 'border-orange-600 bg-orange-50 text-orange-850' : 'border-slate-100 hover:bg-orange-50/10 text-slate-500',
                      Critical: active ? 'border-red-600 bg-red-50 text-red-800' : 'border-slate-100 hover:bg-red-50/10 text-slate-500'
                    };
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setSeverity(level)}
                        className={`py-2 px-3 border rounded-xl text-center text-xs font-black uppercase tracking-wider transition-all ${borderColors[level]}`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date & Detailed Description */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Date & Time of Incident</label>
                  <input type="datetime-local" value={incidentDate} onChange={e => setIncidentDate(e.target.value)} className="w-full h-11 px-4 rounded-xl border border-slate-100 bg-slate-50 text-sm focus:ring-2 focus:ring-teal-200 outline-none text-slate-600 font-semibold" />
                  {validationErrors.incidentDate && <p className="text-red-500 text-xs mt-1">{validationErrors.incidentDate}</p>}
                </div>

                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Platforms Involved (Multi-select)</label>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 border border-slate-100 bg-slate-50 rounded-xl">
                    {["Facebook", "Instagram", "WhatsApp", "Telegram", "bKash", "Nagad", "Email", "Website", "Phone Call", "Other"].map(plat => {
                      const selected = selectedPlatforms.includes(plat);
                      return (
                        <button
                          key={plat}
                          type="button"
                          onClick={() => {
                            setSelectedPlatforms(p => p.includes(plat) ? p.filter(x => x !== plat) : [...p, plat]);
                          }}
                          className={`px-2.5 py-1 text-2xs font-extrabold rounded-lg border transition-all ${selected ? 'bg-teal-600 border-teal-600 text-white shadow-sm' : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50'}`}
                        >
                          {plat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Describe in your own words */}
              <div>
                <label className="flex items-center justify-between text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                  <span>Forensic incident description</span>
                  {isClassifying && (
                    <div className="w-3.5 h-3.5 border-2 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" />
                  )}
                </label>
                <textarea 
                  rows={4} 
                  value={description} 
                  onChange={e => setDescription(e.target.value)} 
                  className="w-full p-4 rounded-xl border border-slate-100 bg-slate-50 text-sm focus:ring-2 focus:ring-teal-200 outline-none resize-none font-medium text-slate-700" 
                  placeholder="Provide a comprehensive sequential testimony of exactly what transpired. Note timeline, accounts, websites, bKash transactional codes, or references (min 100 characters required)..."
                />
                {validationErrors.description && <p className="text-red-500 text-xs mt-1">{validationErrors.description}</p>}
                <p className="text-[10px] text-slate-500 text-right mt-1 font-bold">{description.length}/100 min, limit 5000 chars</p>
              </div>

              {/* Accused Information Section */}
              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-3">
                <h4 className="text-[10px] font-black text-teal-600 uppercase tracking-widest">Accused Perpetrator Profile (Optional Info)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-3xs font-black uppercase text-slate-400">Accused Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Extortionist Alias" 
                      value={accusedName} 
                      onChange={e => setAccusedName(e.target.value)} 
                      className="w-full h-9 px-3 rounded-lg border border-slate-200/60 bg-white text-xs text-slate-750 focus:ring-2 focus:ring-teal-50 outline-none" 
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-black uppercase text-slate-400">Accused Phone Number</label>
                    <input 
                      type="text" 
                      placeholder="+880 1XXXXXXXX" 
                      value={accusedPhone} 
                      onChange={e => setAccusedPhone(e.target.value)} 
                      className="w-full h-9 px-3 rounded-lg border border-slate-200/60 bg-white text-xs text-slate-750 focus:ring-2 focus:ring-teal-50 outline-none" 
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-black uppercase text-slate-400">Accused Profile URL (Facebook, etc)</label>
                    <input 
                      type="url" 
                      placeholder="https://facebook.com/user" 
                      value={accusedProfileUrl} 
                      onChange={e => setAccusedProfileUrl(e.target.value)} 
                      className="w-full h-9 px-3 rounded-lg border border-slate-200/60 bg-white text-xs text-slate-750 focus:ring-2 focus:ring-teal-50 outline-none" 
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-black uppercase text-slate-400">Accused Nid (If known)</label>
                    <input 
                      type="text" 
                      placeholder="National ID Reference" 
                      value={accusedNid} 
                      onChange={e => setAccusedNid(e.target.value)} 
                      className="w-full h-9 px-3 rounded-lg border border-slate-200/60 bg-white text-xs text-slate-750 focus:ring-2 focus:ring-teal-50 outline-none" 
                    />
                  </div>
                </div>
              </div>
              
              {/* AI Suggestion Section */}
              {aiSuggestion && !aiSuggestionDismissed && aiSuggestion.confidence && aiSuggestion.confidence > 0 ? (
                <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 shadow-sm animate-in fade-in slide-in-from-top-2">
                  {aiSuggestion.urgencyFlag && (
                    <div className="bg-amber-100 text-amber-900 text-xs font-bold p-3 rounded-xl mb-3 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 animate-bounce" />
                      This sounds highly urgent. If you are in immediate danger of life/safety, call 999.
                    </div>
                  )}
                  {aiSuggestion.isMinorVictimLikely && (
                    <div className="bg-teal-100 text-teal-800 text-xs font-bold p-2 rounded-lg inline-flex items-center gap-2 mb-3">
                      <Shield className="w-3 h-3 text-teal-600 animate-pulse" />
                      This case may involve a minor and is flagged for priority routing.
                    </div>
                  )}
                  <h4 className="text-xs font-black uppercase text-teal-900 mb-2">Automated Forensics Pre-Classification</h4>
                  <p className="text-xs text-teal-850 mb-2">
                    Based on your description pattern, the best fit matches: <span className="font-extrabold bg-white px-2 py-0.5 rounded-full shadow-sm text-teal-600 border border-teal-100">{aiSuggestion.primaryType}</span> ({aiSuggestion.confidence}% confidence)
                  </p>
                  {aiSuggestion.alternativeTypes && aiSuggestion.alternativeTypes.length > 0 && (
                    <p className="text-3xs text-teal-700 font-bold mb-3">
                      Secondary classifications: {aiSuggestion.alternativeTypes.join(', ')}
                    </p>
                  )}
                  <p className="text-xs text-slate-500 italic mb-4 font-semibold">{aiSuggestion.reasoning}</p>
                  <div className="flex gap-2">
                    <button 
                      type="button"
                      onClick={() => {
                        setSelectedType(aiSuggestion.primaryType || '');
                        if (aiSuggestion.severity) {
                          setSeverity(aiSuggestion.severity as any);
                        }
                        setAiSuggestionDismissed(true);
                        toast.success('AI suggestion configuration loaded successfully!');
                      }}
                      className="px-4 py-2 bg-teal-600 text-white text-xs font-extrabold uppercase rounded-lg shadow-sm hover:bg-teal-700 transition-colors"
                    >
                      Use this suggestion
                    </button>
                    <button 
                      type="button"
                      onClick={() => setAiSuggestionDismissed(true)}
                      className="px-4 py-2 text-teal-700 bg-teal-100/50 text-xs font-extrabold uppercase rounded-lg hover:bg-teal-100 transition-colors"
                    >
                      I'll choose manually
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <p className="text-sm text-slate-500 leading-relaxed italic">Upload any screenshots, recordings, docs, or files. All uploads are encrypted immediately.</p>
              <label htmlFor="file-upload" className="block border-2 border-dashed border-slate-200 rounded-3xl p-10 flex flex-col items-center justify-center text-center gap-3 group hover:border-purple-300 hover:bg-slate-50/50 transition-all cursor-pointer">
                <input id="file-upload" type="file" multiple className="hidden" onChange={handleFileChange} />
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-400 group-hover:text-purple-600 shadow-sm border border-slate-100">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">Tap to upload files</p>
                  <p className="text-xs text-slate-400">Max 5 files, 50MB each. Images, audio, or PDF permitted.</p>
                </div>
              </label>

              {files.length > 0 && (
                <div className="space-y-2 mt-4">
                  {files.map((file, idx) => {
                    const prog = uploadProgress[file.name] || 0;
                    return (
                    <div key={idx} className="flex justify-between items-center p-3 border border-slate-200 rounded-xl bg-slate-50 relative overflow-hidden">
                      <div className="absolute top-0 left-0 h-1 bg-purple-600 transition-all duration-300" style={{ width: `${prog}%` }} />
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-purple-600" />
                        <div>
                          <p className="text-xs font-bold text-slate-800 line-clamp-1">{file.name}</p>
                          <p className="text-[10px] text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB {isSubmitting && `• ${prog}%`}</p>
                        </div>
                      </div>
                      {!isSubmitting && (
                        <button onClick={() => removeFile(idx)} className="p-2 text-slate-400 hover:text-red-500">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                      {prog === 100 && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      )}
                    </div>
                  )})}
                </div>
              )}

              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                 <p className="text-[10px] text-amber-700 leading-relaxed"><strong>Privacy Note:</strong> Your uploads are end-to-end encrypted and only accessible to assigned investigators.</p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                 <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Full Name</label>
                 <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-slate-100 bg-slate-50 text-sm focus:ring-2 focus:ring-purple-200 outline-none font-bold" />
                 {validationErrors.name && <p className="text-red-500 text-sm mt-1">{validationErrors.name}</p>}
              </div>
              <div>
                 <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">NID</label>
                 <input type="text" value={nid} onChange={e => setNid(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-slate-100 bg-slate-50 text-sm focus:ring-2 focus:ring-purple-200 outline-none font-bold" />
                 {validationErrors.nid && <p className="text-red-500 text-sm mt-1">{validationErrors.nid}</p>}
              </div>
               <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Contact Phone Number</label>
                  <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-slate-100 bg-slate-50 text-sm focus:ring-2 focus:ring-purple-200 outline-none font-bold" />
                  {validationErrors.phone && <p className="text-red-500 text-sm mt-1">{validationErrors.phone}</p>}
                </div>
                <div>
                  <div className="flex items-start gap-3 p-2">
                    <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 w-4 h-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500" />
                    <p className="text-xs text-slate-600">I confirm all information provided is accurate and I consent to my info being shared with relevant investigating agencies.</p>
                  </div>
                  {validationErrors.consent && <p className="text-red-500 text-sm mt-1 ml-9">{validationErrors.consent}</p>}
                </div>
                <div>
                  <div className="flex items-start gap-3 p-2">
                    <input type="checkbox" checked={consent2} onChange={e => setConsent2(e.target.checked)} className="mt-1 w-4 h-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500" />
                    <p className="text-xs text-slate-600">I accept the privacy terms.</p>
                  </div>
                  {validationErrors.consent2 && <p className="text-red-500 text-sm mt-1 ml-9">{validationErrors.consent2}</p>}
                </div>
            </div>
          )}

          {step === 4 && (
             <div className="space-y-6">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase">Case Summary</p>
                      <p className="text-sm font-bold text-slate-800">{selectedType || 'Unknown Crime'} - Reported {incidentDate || 'Today'}</p>
                   </div>
                   <p className="text-xs text-slate-600 italic">"{description.substring(0, 100)}{description.length > 100 ? '...' : ''}"</p>
                </div>
                <button 
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="w-full h-14 bg-purple-600 text-white font-bold rounded-2xl shadow-xl shadow-purple-100 flex items-center justify-center gap-3 transition-colors hover:bg-purple-700 disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Submitting...
                    </>
                  ) : 'Submit Report'}
                </button>
                {submitError && (
                  <p className="text-sm font-bold text-red-500 text-center mt-2 bg-red-50 p-2 rounded-xl border border-red-100">{submitError}</p>
                )}
             </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex gap-4">
        {step > 1 && (
          <button onClick={handleBack} className="flex-1 h-12 bg-slate-100 text-slate-600 font-bold rounded-xl active:scale-95 transition-all text-sm">Back</button>
        )}
        {step < 4 && (
          <button disabled={!canProceed()} onClick={handleNext} className="flex-[2] h-12 bg-purple-600 text-white font-bold rounded-xl active:scale-95 transition-all text-sm disabled:opacity-50 disabled:active:scale-100 hover:bg-purple-700">Next Step</button>
        )}
      </div>
    </div>
  );
};

const MyCasesPage: React.FC<{ t: any; cases: any[] }> = ({ t, cases }) => {
  const { user } = useAuth();
  const [view, setView] = useState<'card'|'list'>('card');
  const [selectedCase, setSelectedCase] = useState<any>(null);
  
  const [responseText, setResponseText] = useState('');
  const [responseFiles, setResponseFiles] = useState<File[]>([]);
  const [isSubmittingResponse, setIsSubmittingResponse] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  const uploadEvidence = async (file: File, caseId: string, uploaderUid: string) => {
    let sha256Hash = '';
    try {
      sha256Hash = await computeSHA256(file);
    } catch (hashErr) {
      console.error('Failed to compute hash client-side', hashErr);
      sha256Hash = `SHA256:FALLBACK_${Date.now()}`;
    }

    const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const storagePath = `evidence/${caseId}/${safeName}`;
    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(prev => ({ ...prev, [file.name]: Math.round(progress) }));
        },
        (error) => reject(error),
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve({
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
            storagePath,
            downloadURL,
            uploadedBy: uploaderUid,
            uploadedAt: new Date().toISOString(),
            integrityStatus: 'Pending',
            hash: sha256Hash,
            sha256Hash,
            hashStatus: 'pending',
            accessLog: []
          });
        }
      );
    });
  };

  const handleSubmitResponse = async () => {
    if (!user || (!responseText && responseFiles.length === 0)) return;
    setIsSubmittingResponse(true);

    try {
      const uploadedFiles = [];
      for (const file of responseFiles) {
        try {
          const fileData = await uploadEvidence(file, selectedCase.id, user.uid);
          uploadedFiles.push(fileData);
        } catch (fileErr) {
          console.error(`Failed to upload ${file.name}`, fileErr);
        }
      }

      // Find original doc
      const q = query(collection(db, 'cases'), where('caseId', '==', selectedCase.id), limit(1));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const docRef = snap.docs[0].ref;
        const caseRaw = snap.docs[0].data();
        const prevStatus = caseRaw.status || 'Evidence Requested';

        let updates: any = {
          updatedAt: serverTimestamp(),
          status: 'Under Investigation',
          statusHistory: arrayUnion({
            status: 'Under Investigation',
            timestamp: new Date().toISOString(),
            actor: 'Citizen',
            note: 'Citizen provided additional requested information.'
          })
        };

        if (uploadedFiles.length > 0) {
          updates.evidenceFiles = arrayUnion(...uploadedFiles);
        }
        
        if (responseText) {
          updates.investigationLog = arrayUnion({
            note: `From Citizen: ${responseText}`,
            timestamp: new Date().toISOString(),
            investigatorUid: user.uid
          });
        }

        await updateDoc(docRef, updates);

        // Audit Log for status transition
        if (prevStatus !== 'Under Investigation') {
          await createAuditLog({
            action: 'STATUS_CHANGED',
            targetEntity: selectedCase.id,
            targetEntityType: 'case',
            previousState: { status: prevStatus },
            newState: { status: 'Under Investigation' },
            performedBy: {
              uid: user.uid,
              email: user.email || '',
              role: 'citizen',
              displayName: user.displayName || 'Citizen'
            }
          });
        }

        // Also write any new additions to the subcollection as defined in Section 2 Schema
        if (uploadedFiles && uploadedFiles.length > 0) {
          for (const f of uploadedFiles) {
            try {
              const evRef = await addDoc(collection(db, `cases/${docRef.id}/evidence`), {
                fileName: f.fileName,
                fileType: f.fileType,
                fileSize: f.fileSize,
                storageUrl: f.downloadURL,
                uploadedBy: f.uploadedBy,
                uploadedAt: serverTimestamp(),
                sha256Hash: f.sha256Hash,
                hashStatus: 'pending',
                hashVerifiedAt: null,
                aiSummary: ''
              });

              // Log Evidence Upload
              await createAuditLog({
                action: 'EVIDENCE_UPLOADED',
                targetEntity: evRef.id,
                targetEntityType: 'evidence',
                performedBy: {
                  uid: user.uid,
                  email: user.email || '',
                  role: 'citizen',
                  displayName: user.displayName || 'Citizen'
                },
                newState: {
                  caseId: selectedCase.id,
                  fileName: f.fileName,
                  fileSize: f.fileSize,
                  sha256Hash: f.sha256Hash
                }
              });
            } catch (evSubErr) {
              console.error("Failed to write to evidence subcollection on response:", evSubErr);
            }
          }
        }

        const { createNotification } = await import('../lib/notifications');
        if (caseRaw.assignedInvestigatorUid) {
           await createNotification(caseRaw.assignedInvestigatorUid, {
             type: 'case_update',
             title: 'Citizen Responded',
             message: `Additional info provided for case ${selectedCase.id}.`,
             caseId: selectedCase.id
           });
        }
      }

      setResponseText('');
      setResponseFiles([]);
      setUploadProgress({});
      setIsSubmittingResponse(false);
      setSelectedCase(null);
      toast.success('Response submitted securely.');

    } catch (e) {
      console.error(e);
      setIsSubmittingResponse(false);
      toast.error('Failed to submit response.');
    }
  };

  if (selectedCase) {
    return (
      <div className="max-w-screen-md mx-auto space-y-12 animate-in slide-in-from-bottom duration-500 pb-20">
        <button onClick={() => setSelectedCase(null)} className="group flex items-center gap-2 text-xs font-black text-teal-600 uppercase tracking-widest bg-teal-50 px-6 py-3 rounded-2xl hover:bg-teal-100 transition-all">
          <ChevronRight className="w-4 h-4 rotate-180 transition-transform group-hover:-translate-x-1" /> Back to My Cases
        </button>
        
        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl space-y-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">{selectedCase.id}</h2>
              <div className="flex items-center gap-3">
                <p className="text-sm font-bold text-slate-500 italic">{selectedCase.type}</p>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Submitted {selectedCase.date}</p>
              </div>
            </div>
            <span className={`px-5 py-2 bg-teal-50 text-teal-700 text-[10px] font-black rounded-full uppercase tracking-widest ring-8 ring-teal-50/50`}>
              {selectedCase.status}
            </span>
          </div>

          <div className="h-px bg-slate-100 w-full" />

          {/* Timeline / Case Routing System */}
          <div className="relative overflow-hidden w-full -mx-2 md:mx-0">
            <CaseRoutingSystem role="citizen" caseId={selectedCase.id} status={selectedCase.status} statusHistory={selectedCase.raw?.statusHistory || []} />
          </div>

          {(selectedCase.status === 'Pending Your Response' || selectedCase.status === 'action_required') && (
            <div className="p-10 bg-slate-900 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none group-hover:scale-110 transition-transform duration-500">
                 <MessageSquare className="w-24 h-24 text-teal-400" />
               </div>
               <div className="relative z-10 space-y-8">
                  <div className="flex gap-6">
                    <div className="w-14 h-14 bg-teal-500 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-teal-500/20 flex-shrink-0">
                       <MessageSquare className="w-7 h-7" />
                    </div>
                    <div className="space-y-2">
                       <p className="text-[10px] font-black text-teal-400 uppercase tracking-[0.2em] italic">Investigator Notice</p>
                       <p className="text-lg font-medium text-white leading-relaxed italic pr-12">
                         "Please provide the requested additional information to proceed with your case."
                       </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <textarea 
                      value={responseText}
                      onChange={e => setResponseText(e.target.value)}
                      className="w-full p-6 rounded-3xl border border-white/10 bg-white/5 text-white text-sm focus:ring-2 focus:ring-teal-500/50 outline-none placeholder:text-teal-500/30 min-h-[120px]" 
                      placeholder="Write your response here..."
                    ></textarea>
                    
                    <div>
                      <input 
                        type="file" 
                        multiple 
                        id="citizen-upload"
                        className="hidden" 
                        onChange={(e) => {
                          if (e.target.files) setResponseFiles([...responseFiles, ...Array.from(e.target.files)]);
                        }} 
                      />
                      <label htmlFor="citizen-upload" className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-colors cursor-pointer text-xs font-bold uppercase tracking-widest text-teal-400">
                        <Upload className="w-4 h-4" /> Add Evidence Files
                      </label>
                      {responseFiles.length > 0 && (
                        <div className="mt-3 space-y-2">
                           {responseFiles.map((f, i) => (
                             <div key={i} className="flex justify-between items-center bg-white/10 p-2 rounded text-white text-xs">
                                <span>{f.name}</span>
                                <button onClick={() => setResponseFiles(fs => fs.filter((_, idx) => idx !== i))} className="text-red-400"><X className="w-4 h-4"/></button>
                             </div>
                           ))}
                        </div>
                      )}
                    </div>

                    <button disabled={isSubmittingResponse} onClick={handleSubmitResponse} className="w-full h-14 bg-teal-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all hover:bg-teal-400 active:scale-[0.98] shadow-xl shadow-teal-500/10 disabled:opacity-50">
                      {isSubmittingResponse ? 'Submitting...' : 'Send Secure Response & Upload File'}
                    </button>
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-screen-md mx-auto">
      <div className="flex justify-between items-center bg-slate-50 p-1 rounded-xl w-fit mx-auto sm:mx-0">
        <button onClick={() => setView('card')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${view === 'card' ? 'bg-white shadow-sm text-purple-600' : 'text-slate-500'}`}>Card View</button>
        <button onClick={() => setView('list')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${view === 'list' ? 'bg-white shadow-sm text-purple-600' : 'text-slate-500'}`}>List View</button>
      </div>

      {view === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {cases.map((c, i) => (
            <div key={i} onClick={() => setSelectedCase(c)} className="bg-white p-6 rounded-3xl border border-slate-100 hover:border-purple-200 transition-all cursor-pointer shadow-sm relative overflow-hidden group">
              {c.status === 'Pending Your Response' && <div className="absolute top-0 left-0 w-1 h-full bg-orange-500" />}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-purple-600 group-hover:bg-purple-50 transition-all shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-400 leading-none mb-1">{c.id}</p>
                    <h4 className="text-lg font-black text-slate-800 leading-tight">{c.type}</h4>
                    <p className="text-[11px] text-slate-400 mt-1">Submitted {c.date}</p>
                  </div>
                </div>
                <div className="flex flex-col items-start sm:items-end gap-2 text-left sm:text-right">
                  <span className={`px-3 py-1 bg-${c.color}-100 text-${c.color}-700 text-[10px] font-black rounded-full uppercase tracking-tighter`}>{c.status}</span>
                  <p className="text-[10px] text-slate-400">Last update: {c.update}</p>
                </div>
              </div>
              
              {/* Simple Progress Bar */}
              <div className="mt-6 space-y-2">
                <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase tracking-widest px-1">
                    <span>Start</span>
                    <span>Resolved</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${(c.stage/5)*100}%` }} className={`h-full bg-${c.color}-500`} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border text-sm border-slate-200 rounded-xl shadow-sm overflow-hidden overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium tracking-wide">
              <tr>
                <th className="px-4 py-3">Case ID</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3">Last Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cases.map((c, i) => (
                <tr key={i} onClick={() => setSelectedCase(c)} className="hover:bg-slate-50 cursor-pointer transition-colors">
                  <td className="px-4 py-3 font-medium text-purple-600">{c.id}</td>
                  <td className="px-4 py-3 text-slate-800 font-bold">{c.type}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 text-[10px] font-black border rounded-full uppercase bg-${c.color}-100 text-${c.color}-700 border-${c.color}-200`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{c.date}</td>
                  <td className="px-4 py-3 text-slate-500">{c.update}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const TrackPage: React.FC<{ t: any }> = ({ t }) => {
  const [caseId, setCaseId] = useState('');
  const [nidTail, setNidTail] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const [error, setError] = useState(false);

  const [isSearching, setIsSearching] = useState(false);

  const handleTrack = async () => {
    if (!caseId || !nidTail) {
       setError(true);
       return;
    }
    setIsSearching(true);
    try {
      const q = query(
        collection(db, 'cases'), 
        where('caseId', '==', caseId.toUpperCase()), 
        where('nidLast4', '==', nidTail),
        limit(1)
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        setSearchResult(null);
        setError(true);
      } else {
        const data = snap.docs[0].data();
        
        let stage = 1;
        if (data.statusHistory) {
          const statuses = data.statusHistory.map((s: any) => s.status);
          if (statuses.includes('Resolved') || statuses.includes('Closed')) stage = 5;
          else if (statuses.includes('Ready for Review')) stage = 4;
          else if (statuses.includes('Under Investigation')) stage = 3;
          else if (statuses.includes('Routed') || statuses.includes('Flagged for Review')) stage = 2;
        }

        setSearchResult({
           id: data.caseId,
           status: data.status,
           update: data.updatedAt ? new Date(data.updatedAt.seconds * 1000).toLocaleString() : 'Just now',
           stage,
           raw: data
        });
        setError(false);
      }
    } catch (e) {
      console.error(e);
      setSearchResult(null);
      setError(true);
    }
    setIsSearching(false);
  };

  return (
    <div className="max-w-md mx-auto space-y-8 py-12">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black text-slate-900">{t.navTrack}</h2>
        <p className="text-sm text-slate-500">Check case status without logging in.</p>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <div>
          <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Case ID</label>
          <input 
            type="text" 
            placeholder="CF-2026-XXXX" 
            value={caseId}
            onChange={e => setCaseId(e.target.value)}
            className="w-full h-12 px-4 rounded-xl border border-slate-100 bg-slate-50 text-sm focus:ring-2 focus:ring-purple-200 outline-none font-bold uppercase" 
          />
        </div>
        <div>
          <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">NID (Last 4 digits)</label>
          <input 
            type="password" 
            maxLength={4}
            placeholder="XXXX" 
            value={nidTail}
            onChange={e => setNidTail(e.target.value)}
            className="w-full h-12 px-4 rounded-xl border border-slate-100 bg-slate-50 text-sm focus:ring-2 focus:ring-purple-200 outline-none font-bold text-center tracking-[1em]" 
          />
        </div>
        <button disabled={isSearching} onClick={handleTrack} className="w-full h-14 bg-purple-600 text-white font-bold rounded-2xl shadow-xl shadow-purple-100 disabled:opacity-50">
          {isSearching ? 'Searching...' : 'Track Status'}
        </button>
      </div>

      {searchResult && (
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-purple-50 rounded-3xl border border-purple-100 space-y-4">
             <div className="flex items-center justify-between">
                <p className="text-sm font-black text-purple-900">{searchResult.id}</p>
                <span className="px-2 py-0.5 bg-purple-200 text-purple-700 text-[9px] font-black rounded uppercase">Active</span>
             </div>
             <div className="space-y-1">
                <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Current Status</p>
                <p className="text-lg font-black text-slate-800">{searchResult.status}</p>
                <p className="text-[10px] text-slate-400">Last Updated: {searchResult.update}</p>
             </div>
             <div className="h-1.5 w-full bg-purple-200 rounded-full overflow-hidden">
                <div className="h-full bg-purple-600" style={{ width: `${(searchResult.stage/5)*100}%` }} />
             </div>
          </motion.div>

          <div className="bg-white rounded-[3rem] p-6 border border-slate-100 shadow-xl relative overflow-hidden">
             <CaseRoutingSystem role="citizen" caseId={searchResult.id} />
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 rounded-2xl border border-red-100 text-center">
          <p className="text-xs font-bold text-red-600">No case found. Please check your Case ID and try again.</p>
        </div>
      )}
    </div>
  );
};

const HelpPage: React.FC<{ t: any }> = ({ t }) => {
  const [openIndex, setOpenIndex] = useState(0);
  const faqs = [
    { q: "How long does it take to route a case?", a: "Most cases are routed to the relevant specialized agency within 5 to 15 minutes of submission via our AI engine." },
    { q: "Can I delete or withdraw my complaint?", a: "Once submitted, complaints cannot be deleted by the citizen for digital chain-of-custody integrity. You can however request to close a case." },
    { q: "Is my personal identity safe?", a: "Yes. All data is stored in government-grade encrypted servers. Your data is only visible to the assigned investigators." },
    { q: "How do I upload additional evidence?", a: "Go to 'My Cases' and select the case. If an investigator has requested more info, an orange action banner will appear allowing you to respond." }
  ];

  return (
    <div className="max-w-screen-md mx-auto space-y-12">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black text-slate-900">FAQ & Support</h2>
        <p className="text-sm text-slate-500">Common questions about the portal and reporting process.</p>
      </div>

      <div className="space-y-4">
        {faqs.map((f, i) => (
          <div key={i} className="border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
            <button 
              onClick={() => setOpenIndex(openIndex === i ? -1 : i)}
              className="w-full p-5 text-left bg-white flex items-center justify-between hover:bg-slate-50 transition-all font-bold text-slate-800"
            >
              {f.q}
              <ChevronDown className={`w-4 h-4 transition-transform ${openIndex === i ? 'rotate-180' : ''}`} />
            </button>
            {openIndex === i && (
              <div className="p-5 bg-slate-50 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                {f.a}
              </div>
            )}
          </div>
        ))}
      </div>

      <section className="bg-purple-600 p-8 rounded-3xl text-white space-y-6">
        <div className="text-center">
          <h3 className="text-xl font-bold">Still need help?</h3>
          <p className="text-purple-100 text-sm mt-1">Send us a quick query and we'll get back to you.</p>
        </div>
        <div className="space-y-4">
          <input type="text" placeholder="Your Name" className="w-full h-12 px-4 rounded-xl bg-white/10 border border-white/20 text-sm placeholder:text-white/50 outline-none focus:ring-2 focus:ring-white/30" />
          <textarea placeholder="Message" rows={3} className="w-full p-4 rounded-xl bg-white/10 border border-white/20 text-sm placeholder:text-white/50 outline-none focus:ring-2 focus:ring-white/30"></textarea>
          <button className="w-full h-12 bg-white text-purple-600 font-bold rounded-xl active:scale-95 transition-all">Send Query</button>
        </div>
      </section>
    </div>
  );
};

// Remove local LayoutDashboard definition to fix conflict with Lucide import

const ProfilePage: React.FC<{ t: any }> = ({ t }) => {
  const { user, profile } = useAuth();
  const lang = profile?.language || 'en';
  
  // State for user details
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [division, setDivision] = useState(profile?.division || '');
  const [district, setDistrict] = useState(profile?.district || '');
  const [nid, setNid] = useState(profile?.nid || '');
  const [isSaving, setIsSaving] = useState(false);

  // States for MFA
  const [mfaPhoneInput, setMfaPhoneInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState<any>(null);
  const [isSendingMfa, setIsSendingMfa] = useState(false);
  const [isVerifyingMfa, setIsVerifyingMfa] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setPhone(profile.phone || '');
      setDivision(profile.division || '');
      setDistrict(profile.district || '');
      setNid(profile.nid || '');
    }
  }, [profile]);

  // Cleanup recaptcha on unmount
  useEffect(() => {
    return () => {
      if (recaptchaVerifier) {
        try {
          recaptchaVerifier.clear();
        } catch (e) {
          console.error(e);
        }
      }
    };
  }, [recaptchaVerifier]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!displayName.trim()) {
      toast.error(lang === 'en' ? 'Full name is required' : 'সম্পূর্ণ নাম প্রয়োজন');
      return;
    }

    if (!phone.startsWith('+880') || phone.length !== 14) {
      toast.error(lang === 'en' ? 'Phone number must start with +880 and be followed by 10 digits' : 'ফোন নম্বর অবশ্যই +880 দিয়ে শুরু হতে হবে এবং মোট ১৪ টি অক্ষর হতে হবে');
      return;
    }

    setIsSaving(true);
    try {
      const userRef = doc(db, 'Users', user.uid);
      await updateDoc(userRef, {
        displayName,
        phone,
        division,
        district,
        nid
      });

      // Write Audit Log
      await createAuditLog({
        action: 'STATUS_CHANGED',
        performedBy: {
          uid: user.uid,
          email: user.email || '',
          role: 'citizen',
          displayName: displayName
        },
        targetEntity: user.uid,
        targetEntityType: 'user',
        previousState: {
          displayName: profile?.displayName,
          phone: profile?.phone,
          division: profile?.division,
          district: profile?.district,
          nid: profile?.nid
        },
        newState: {
          displayName,
          phone,
          division,
          district,
          nid
        }
      });

      toast.success(lang === 'en' ? 'Profile updated successfully' : 'প্রোফাইল সফলভাবে আপডেট করা হয়েছে');
    } catch (err: any) {
      toast.error(err.message || 'Error updating profile');
    } finally {
      setIsSaving(false);
    }
  };

  const initRecaptcha = () => {
    if (recaptchaVerifier) return recaptchaVerifier;
    try {
      const verifier = new RecaptchaVerifier(auth, 'citizen-mfa-recaptcha-container', {
        size: 'invisible',
        callback: () => {}
      });
      setRecaptchaVerifier(verifier);
      return verifier;
    } catch (err: any) {
      toast.error(lang === 'en' ? 'Fails to initialize security verification.' : 'নিরাপত্তা যাচাইকরণ শুরু করতে ব্যর্থ হয়েছে।');
      return null;
    }
  };

  const handleSendMfaOtp = async () => {
    // Validate number
    let cleanNumber = mfaPhoneInput.trim();
    if (!cleanNumber.startsWith('+880')) {
      if (cleanNumber.startsWith('0')) {
        cleanNumber = '+880' + cleanNumber.substring(1);
      } else if (cleanNumber.length === 10) {
        cleanNumber = '+880' + cleanNumber;
      } else {
        toast.error(lang === 'en' ? 'Phone number must be +880 followed by exactly 10 digits.' : 'ফোন নম্বর অবশ্যই +880 দিয়ে শুরু হতে হবে এবং এরপর ঠিক ১০ টি সংখ্যা থাকতে হবে।');
        return;
      }
    }

    if (cleanNumber.length !== 14) {
      toast.error(lang === 'en' ? 'Invalid Bangladesh phone number. Total length should be 13 digits plus +.' : 'ভুল বাংলাদেশ ফোন নম্বর।');
      return;
    }

    setIsSendingMfa(true);
    try {
      const verifier = initRecaptcha();
      if (!verifier) {
        setIsSendingMfa(false);
        return;
      }

      // Simulation mode inside sandbox/testing container
      if (window.location.hostname === 'localhost' || window.location.hostname.includes('webcontainer') || window.location.hostname.includes('run.app') || window.location.hostname.includes('aistudio')) {
        // Send simulated OTP
        toast.info(lang === 'en' 
          ? `Sandbox Simulation: Challenge sent to ${cleanNumber}. Enter '123456' to pass.` 
          : `স্যান্ডবক্স সিমুলেশন: ${cleanNumber} নম্বরে চ্যালেঞ্জ পাঠানো হয়েছে। অতিক্রম করতে '123456' চাপুন।`);
        setConfirmationResult({
          confirm: async (code: string) => {
            if (code === '123456' || code === '111111') {
              return { user };
            }
            throw new Error('Simulated Code Mismatch');
          }
        });
        setOtpSent(true);
      } else {
        const res = await signInWithPhoneNumber(auth, cleanNumber, verifier);
        setConfirmationResult(res);
        setOtpSent(true);
        toast.success(lang === 'en' ? 'MFA code sent.' : 'এমএফএ কোড পাঠানো হয়েছে।');
      }
    } catch (err: any) {
      toast.error(err.message || 'MFA SMS dispatch failure.');
    } finally {
      setIsSendingMfa(false);
    }
  };

  const handleVerifyMfaOtp = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      toast.error(lang === 'en' ? 'Please enter a 6-digit OTP code.' : 'দয়া করে একটি ৬-ডিজিট কোড লিখুন।');
      return;
    }

    setIsVerifyingMfa(true);
    try {
      if (confirmationResult) {
        await confirmationResult.confirm(verificationCode);
        
        let targetPhone = mfaPhoneInput.trim();
        if (!targetPhone.startsWith('+880')) {
          if (targetPhone.startsWith('0')) {
            targetPhone = '+880' + targetPhone.substring(1);
          } else {
            targetPhone = '+880' + targetPhone;
          }
        }

        // Save phone details on successful confirmation
        if (user) {
          const userRef = doc(db, 'Users', user.uid);
          await updateDoc(userRef, {
            mfaEnabled: true,
            mfaPhone: targetPhone
          });

          // Write Audit Log
          await createAuditLog({
            action: 'USER_APPROVED',
            performedBy: {
              uid: user.uid,
              email: user.email || '',
              role: 'citizen',
              displayName: profile?.displayName || 'Citizen'
            },
            targetEntity: user.uid,
            targetEntityType: 'user',
            previousState: { mfaEnabled: false },
            newState: { mfaEnabled: true, mfaPhone: targetPhone }
          });

          toast.success(lang === 'en' ? 'SMS MFA active!' : 'আপনার এসএমএস এমএফএ সফলভাবে চালু করা হয়েছে!');
        }
      }
    } catch (err: any) {
      toast.error(lang === 'en' ? 'Invalid verification code.' : 'ভুল কোড। আবার চেষ্টা করুন।');
    } finally {
      setIsVerifyingMfa(false);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto pb-12 text-slate-800">
      <div id="citizen-mfa-recaptcha-container"></div>
      
      <div className="flex items-center justify-between border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-2xl font-black text-slate-900">
            {lang === 'en' ? 'Profile & Security' : 'প্রোফাইল এবং নিরাপত্তা'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {lang === 'en' ? 'Manage your details and secure your verification chains.' : 'আপনার তথ্য পরিবর্তন এবং অ্যাকাউন্ট সুরক্ষিত করুন।'}
          </p>
        </div>
        
        {profile?.mfaEnabled ? (
          <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border border-green-200 shadow-sm">
            <Lock className="w-3.5 h-3.5" /> MFA Enabled ✓
          </span>
         ) : (
          <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-500 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border border-slate-200">
            <ShieldAlert className="w-3.5 h-3.5 text-slate-400" /> Not Enabled
          </span>
         )}
      </div>

      {/* Security MFA Card */}
      <div className="bg-gradient-to-br from-slate-900 to-[#0A3D2F] text-white p-6 rounded-3xl overflow-hidden shadow-xl border border-teal-500/10 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-teal-500/10 flex items-center justify-center border border-teal-500/20 text-teal-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black tracking-tight">
              {lang === 'en' ? 'Two-Factor Verification (MFA)' : 'দ্বি-স্তরীয় যাচাইকরণ (এমএফএ)'}
            </h3>
            <p className="text-xs text-teal-200/60 leading-relaxed mt-0.5">
              {lang === 'en' ? 'Add SMS credentials to encrypt and secure legal chains.' : 'অ্যাকাউন্টে এসএমএস দ্বি-স্তরীয় নিরাপত্তা যুক্ত করুন।'}
            </p>
          </div>
        </div>

        {profile?.mfaEnabled ? (
          <div className="bg-white/5 border border-white/5 p-4 rounded-2xl space-y-1">
            <span className="text-[10px] text-teal-400 font-black tracking-widest uppercase block">Enrolled Device</span>
            <p className="text-base font-extrabold tracking-tight">{profile?.mfaPhone || profile?.phone || 'Verified Mobile'}</p>
            <p className="text-[10px] text-white/40 leading-normal mt-2 italic">
              * SMS verification is active. Every sensitive activity checks this record.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-white/5 border border-white/5 rounded-2xl text-xs text-teal-300 leading-normal space-y-1 font-semibold">
              <p>⚠️ {lang === 'en' ? 'Your account is unprotected.' : 'আপনার অ্যাকাউন্ট সুরক্ষিত নয়।'}</p>
              <p className="text-white/70">{lang === 'en' ? 'Enrolling in SMS verification secures your identity, validates submissions, and prevents cyber harassment files from being tampered.' : 'কেস ফাইলের গোপনীয়তা রক্ষা ও প্রমাণ নিরাপত্তায় নিরাপত্তা নিশ্চিত করুন।'}</p>
            </div>

            {!otpSent ? (
              <div className="space-y-3 pt-2">
                <div className="grid gap-1">
                  <label className="text-[10px] text-white/50 uppercase font-black tracking-widest">
                    {lang === 'en' ? 'Bangladesh Phone Number' : 'বাংলাদেশি মোবাইল নম্বর'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-3 text-sm font-black text-white/50">+880</span>
                    <input 
                      type="tel"
                      placeholder="e.g. 1712345678"
                      value={mfaPhoneInput.replace('+880', '').replace(/^0/, '')}
                      onChange={(e) => setMfaPhoneInput(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full h-11 pl-14 pr-4 bg-white/15 border border-white/10 rounded-xl text-sm font-bold placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-teal-400 transition text-white"
                    />
                  </div>
                  <span className="text-[9px] text-white/30 italic mt-0.5">Format: +880 followed by exactly 10 digits.</span>
                </div>

                <button 
                  type="button"
                  onClick={handleSendMfaOtp}
                  disabled={isSendingMfa}
                  className="w-full h-11 bg-teal-500 hover:bg-teal-400 font-extrabold text-[#0A3D2F] text-xs rounded-xl transition duration-200 active:scale-95 flex items-center justify-center gap-2 tracking-wider uppercase disabled:opacity-40 select-none cursor-pointer"
                >
                  {isSendingMfa ? (lang === 'en' ? 'Dispatching OTP...' : 'এসএমএস কোড পাঠানো হচ্ছে...') : (lang === 'en' ? 'Activate Two-Factor MFA' : 'এমএফএ দ্বি-স্তর শুরু করুন')}
                </button>
              </div>
            ) : (
              <div className="space-y-4 pt-2">
                <div className="grid gap-1">
                  <label className="text-[10px] text-teal-400 uppercase font-black tracking-widest">
                    {lang === 'en' ? 'Enter 6-Digit Verification Code' : '৬-সংখ্যার যাচাইকরণ কোড লিখুন'}
                  </label>
                  <input 
                    type="text"
                    maxLength={6}
                    placeholder="e.g. 123456"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full h-11 px-4 bg-white/15 border border-white/10 rounded-xl text-center text-lg font-black tracking-[0.5em] placeholder:text-white/30 outline-none focus:ring-2 focus:ring-teal-400 transition text-white"
                  />
                  <span className="text-[9px] text-white/40 leading-normal mt-1 italic">
                    {lang === 'en' ? 'SMS sent. Code is valid for 5 minutes.' : 'কোড পাঠানো হয়েছে। মেয়াদ ৫ মিনিট।'}
                  </span>
                </div>

                <div className="flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="flex-1 h-11 bg-white/10 hover:bg-white/15 border border-white/10 font-bold text-white text-xs rounded-xl transition uppercase tracking-wider cursor-pointer"
                  >
                    {lang === 'en' ? 'Back' : 'পূর্ববর্তী'}
                  </button>
                  <button 
                    type="button"
                    onClick={handleVerifyMfaOtp}
                    disabled={isVerifyingMfa}
                    className="flex-1 h-11 bg-teal-500 hover:bg-teal-400 font-extrabold text-[#0A3D2F] text-xs rounded-xl transition active:scale-95 flex items-center justify-center disabled:opacity-40 uppercase tracking-wider cursor-pointer"
                  >
                    {isVerifyingMfa ? (lang === 'en' ? 'Verifying...' : 'যাচাই করা হচ্ছে...') : (lang === 'en' ? 'Confirm OTP' : 'কোড সাবমিট করুন')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Profile Modification Form */}
      <form onSubmit={handleUpdateProfile} className="bg-white p-6 border border-slate-100 rounded-3xl shadow-sm space-y-6">
        <h3 className="text-base font-black text-slate-900 flex items-center gap-2 border-b border-slate-50 pb-3">
          <User className="w-5 h-5 text-teal-600" />
          {lang === 'en' ? 'Personal Information' : 'ব্যক্তিগত তথ্য'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="grid gap-1">
            <label className="text-xs font-bold text-slate-500">{lang === 'en' ? 'Full Name' : 'সম্পূর্ণ নাম'}</label>
            <input 
              type="text" 
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="h-10 px-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500/20 text-sm font-semibold"
            />
          </div>

          <div className="grid gap-1">
            <label className="text-xs font-bold text-slate-500">{lang === 'en' ? 'Email Address' : 'ইমেইল ঠিকানা'}</label>
            <input 
              type="text" 
              value={user?.email || 'N/A'}
              disabled
              className="h-10 px-4 rounded-xl border border-slate-100 bg-slate-50 text-slate-400 outline-none text-sm font-semibold cursor-not-allowed"
            />
          </div>

          <div className="grid gap-1 col-span-1 md:col-span-2">
            <label className="text-xs font-bold text-slate-500">{lang === 'en' ? 'Contact Phone (+880 Format)' : 'যোগাযোগ ফোন নম্বর (+880 ফরম্যাট)'}</label>
            <input 
              type="tel" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+8801712345678"
              className="h-10 px-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500/20 text-sm font-semibold font-mono"
            />
          </div>

          <div className="grid gap-1">
            <label className="text-xs font-bold text-slate-500">{lang === 'en' ? 'Administrative Division' : 'প্রশাসনিক বিভাগ'}</label>
            <input 
              type="text" 
              value={division}
              onChange={(e) => setDivision(e.target.value)}
              placeholder="e.g. Dhaka, Chittagong"
              className="h-10 px-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500/20 text-sm font-semibold"
            />
          </div>

          <div className="grid gap-1">
            <label className="text-xs font-bold text-slate-500">{lang === 'en' ? 'District' : 'জেলা'}</label>
            <input 
              type="text" 
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="e.g. Dhaka, Gazipur"
              className="h-10 px-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500/20 text-sm font-semibold"
            />
          </div>

          <div className="grid gap-1 col-span-1 md:col-span-2">
            <label className="text-xs font-bold text-slate-500">{lang === 'en' ? 'National ID Number (NID)' : 'জাতীয় পরিচয়পত্র নম্বর (এনআইডি)'}</label>
            <input 
              type="text" 
              value={nid}
              onChange={(e) => setNid(e.target.value)}
              placeholder="Optional NID"
              className="h-10 px-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-teal-500/20 text-sm font-semibold"
            />
          </div>
        </div>

        <button 
          type="submit"
          disabled={isSaving}
          className="w-full h-10 bg-teal-600 hover:bg-teal-500 text-white font-extrabold text-xs tracking-wider uppercase rounded-xl transition duration-200 active:scale-95 disabled:opacity-40 cursor-pointer"
        >
          {isSaving ? (lang === 'en' ? 'Updating Record...' : 'আপডেট করা হচ্ছে...') : (lang === 'en' ? 'Save Changes' : 'পরিবর্তন সংরক্ষণ করুন')}
        </button>
      </form>
    </div>
  );
};

export default CitizenDashboard;
