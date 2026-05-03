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
  Layout
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

// --- TRANSLATIONS ---
const translations = {
  en: {
    navHome: "Home",
    navReport: "Report a Crime",
    navCases: "My Cases",
    navTrack: "Track a Case",
    navHelp: "Help & FAQ",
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
    reviewSubmit: "Review & Submit"
  },
  bn: {
    navHome: "হোম",
    navReport: "অভিযোগ করুন",
    navCases: "আমার মামলাগুলো",
    navTrack: "ট্র্যাক করুন",
    navHelp: "সাহায্য ও জিজ্ঞাসা",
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
    reviewSubmit: "পর্যালোচনা ও জমা দিন"
  }
};

const CitizenDashboard: React.FC = () => {
  const { profile } = useAuth();
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [activePage, setActivePage] = useState('Home');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const t = translations[lang];

  // Mock Notifications
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Case Update', msg: 'Your case DF-2026-0712 has been routed to CID.', time: '10m ago', type: 'blue', unread: true },
    { id: 2, title: 'Action Required', msg: 'Please upload the additional screenshot for case DF-2026-0891.', time: '2h ago', type: 'orange', unread: true },
    { id: 3, title: 'Evidence Verified', msg: 'Evidence for case DF-2026-0712 has been successfully verified.', time: '1d ago', type: 'teal', unread: false },
  ]);

  const navItems = [
    { id: 'Home', label: t.navHome },
    { id: 'Report', label: t.navReport },
    { id: 'MyCases', label: t.navCases },
    { id: 'Track', label: t.navTrack },
    { id: 'Help', label: t.navHelp },
  ];

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 pb-20">
      {/* --- TOP NAVIGATION --- */}
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-100 shadow-sm px-4 h-16 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex flex-col">
          <span className="text-xl font-black text-purple-600 tracking-tighter leading-none">DiForeCaMS</span>
          <span className="text-[9px] text-slate-400 font-medium uppercase tracking-widest hidden sm:block">Bangladesh's Unified Cybercrime Portal</span>
        </div>

        <div className="flex items-center gap-2 sm:gap-6">
          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-6">
            {navItems.map(item => (
              <button 
                key={item.id} 
                onClick={() => setActivePage(item.id)}
                className={`text-sm font-semibold transition-colors ${activePage === item.id ? 'text-purple-600' : 'text-slate-500 hover:text-purple-500'}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {/* Lang Toggle */}
            <button 
              onClick={() => setLang(l => l === 'en' ? 'bn' : 'en')}
              className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-50 text-[10px] font-bold text-slate-600 border border-slate-200 hover:bg-slate-100 transition-all uppercase"
            >
              <Globe className="w-3 h-3" />
              {lang === 'en' ? 'বাংলা' : 'English'}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-all relative"
              >
                <Bell className="w-5 h-5" />
                {notifications.some(n => n.unread) && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full ring-2 ring-white"></span>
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
                      className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden"
                    >
                      <div className="p-4 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                        <span className="text-sm font-bold">Notifications</span>
                        <button className="text-[10px] font-bold text-purple-600 hover:underline">Mark all as read</button>
                      </div>
                      <div className="max-h-[320px] overflow-y-auto">
                        {notifications.map(n => (
                          <div key={n.id} className={`p-4 border-b border-slate-50 flex gap-3 hover:bg-slate-50 transition-colors cursor-pointer ${n.unread ? 'bg-purple-50/30 border-l-4 border-l-purple-500' : ''}`}>
                            <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${n.type === 'orange' ? 'bg-orange-500' : n.type === 'blue' ? 'bg-blue-500' : 'bg-teal-500'}`} />
                            <div className="flex-1">
                              <p className={`text-xs ${n.unread ? 'font-bold text-slate-800' : 'text-slate-600'}`}>{n.title}</p>
                              <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{n.msg}</p>
                              <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Profile */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold text-xs">
                {profile?.displayName?.charAt(0) || 'F'}
              </div>
              <span className="text-xs font-bold text-slate-700 hidden sm:block">{profile?.displayName?.split(' ')[0] || 'Fahmida'}</span>
            </div>
          </div>
        </div>
      </nav>

      {/* --- CONTENT AREA --- */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activePage === 'Home' && <HomePage t={t} setActivePage={setActivePage} />}
        {activePage === 'Report' && <ReportPage t={t} setActivePage={setActivePage} />}
        {activePage === 'MyCases' && <MyCasesPage t={t} />}
        {activePage === 'Track' && <TrackPage t={t} />}
        {activePage === 'Help' && <HelpPage t={t} />}
      </main>

      {/* Mobile Sticky Nav Tabs */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 flex justify-around items-center h-16 z-40 px-2">
        {navItems.map(item => (
          <button 
            key={item.id} 
            onClick={() => setActivePage(item.id)}
            className={`flex flex-col items-center gap-1 min-w-[64px] ${activePage === item.id ? 'text-purple-600' : 'text-slate-400'}`}
          >
            {item.id === 'Home' && <LayoutDashboard className="w-5 h-5" />}
            {item.id === 'Report' && <PlusCircle className="w-5 h-5" />}
            {item.id === 'MyCases' && <Clock className="w-5 h-5" />}
            {item.id === 'Track' && <Search className="w-5 h-5" />}
            {item.id === 'Help' && <MessageSquare className="w-5 h-5" />}
            <span className="text-[10px] font-medium leading-none">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// --- SUB-PAGES ---

const HomePage: React.FC<{ t: any; setActivePage: (page: string) => void }> = ({ t, setActivePage }) => {
  return (
    <div className="space-y-12 max-w-screen-md mx-auto">
      {/* Hero */}
      <section className="text-center py-12 space-y-6">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight"
        >
          {t.heroTitle}
        </motion.h1>
        <p className="text-lg text-slate-500 max-w-lg mx-auto leading-relaxed">
          {t.heroSubtitle}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button 
            onClick={() => setActivePage('Report')}
            className="w-full sm:w-auto px-10 h-14 bg-purple-600 text-white font-bold rounded-xl shadow-xl shadow-purple-200 hover:bg-purple-700 active:scale-95 transition-all"
          >
            {t.btnReport}
          </button>
          <button 
            onClick={() => setActivePage('Track')}
            className="w-full sm:w-auto px-10 h-14 border-2 border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 active:scale-95 transition-all"
          >
            {t.btnTrack}
          </button>
        </div>
      </section>

      {/* Feature Steps */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { icon: <MessageSquare className="w-6 h-6" />, title: t.step1 },
          { icon: <ShieldCheck className="w-6 h-6" />, title: t.step2 },
          { icon: <Clock className="w-6 h-6" />, title: t.step3 },
        ].map((f, i) => (
          <div key={i} className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex flex-col items-center text-center gap-4">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-purple-600 shadow-sm border border-slate-100">
              {f.icon}
            </div>
            <p className="text-sm font-bold text-slate-800 leading-snug">{f.title}</p>
          </div>
        ))}
      </section>

      {/* Active Cases Summary */}
      <section className="space-y-4">
        <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">{t.activeCases}</h3>
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group cursor-pointer hover:border-purple-200 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 border border-amber-100">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-slate-400">DF-2026-0891</p>
                <p className="text-sm font-bold text-slate-900">Financial Fraud</p>
              </div>
            </div>
            <div className="text-right">
              <span className="px-3 py-1 bg-orange-100 text-orange-600 text-[10px] font-black rounded-full uppercase tracking-tighter">Action Required</span>
              <p className="text-[10px] text-slate-400 mt-1">2 days ago</p>
            </div>
          </div>
        </div>
      </section>

      {/* Helpline */}
      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-center">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{t.helpline}</p>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-bold text-slate-600">
          <span>PCSWC: 01730-336622</span>
          <span>DMP CCD: 01769-691522</span>
          <span>CID: 02-9330064</span>
          <span>BTRC: 100</span>
        </div>
      </div>
    </div>
  );
};

const ReportPage: React.FC<{ t: any; setActivePage: (page: string) => void }> = ({ t, setActivePage }) => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const crimeTypes = [
    { label: 'Financial Fraud', icon: '💰' },
    { label: 'Harassment & Threats', icon: '🫂' },
    { label: 'Identity Theft', icon: '👤' },
    { label: 'Hacking & Unauthorized Access', icon: '💻' },
    { label: 'CSAM (Child Safety)', icon: '🛡️' },
    { label: 'SIM Swap', icon: '📲' },
    { label: 'Mobile Banking Fraud', icon: '📱' },
    { label: 'Other', icon: '⚙️' },
  ];

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 1500);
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
            <span className="text-2xl font-black text-slate-800 tracking-tight">DF-2026-9821</span>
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
              <div className="grid grid-cols-2 gap-3">
                {crimeTypes.map((type, i) => (
                  <button key={i} className="flex flex-col items-center gap-2 p-4 border border-slate-100 rounded-2xl hover:border-purple-200 hover:bg-purple-50/30 transition-all text-center">
                    <span className="text-2xl">{type.icon}</span>
                    <span className="text-[11px] font-bold text-slate-600 leading-tight">{type.label}</span>
                  </button>
                ))}
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Incident Date</label>
                  <input type="date" className="w-full h-12 px-4 rounded-xl border border-slate-100 bg-slate-50 text-sm focus:ring-2 focus:ring-purple-200 outline-none" />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Describe in your own words</label>
                  <textarea rows={4} className="w-full p-4 rounded-xl border border-slate-100 bg-slate-50 text-sm focus:ring-2 focus:ring-purple-200 outline-none resize-none" placeholder="Min 50 characters required..."></textarea>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <p className="text-sm text-slate-500 leading-relaxed italic">Upload any screenshots, recordings, docs, or files. All uploads are encrypted immediately.</p>
              <div className="border-2 border-dashed border-slate-200 rounded-3xl p-10 flex flex-col items-center justify-center text-center gap-3 group hover:border-purple-300 hover:bg-slate-50/50 transition-all cursor-pointer">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-slate-400 group-hover:text-purple-600 shadow-sm border border-slate-100">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">Tap to upload files</p>
                  <p className="text-xs text-slate-400">Max 5 files, 50MB each</p>
                </div>
              </div>
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                 <p className="text-[10px] text-amber-700 leading-relaxed"><strong>Privacy Note:</strong> Your uploads are end-to-end encrypted and only accessible to assigned investigators.</p>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
               <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Contact Phone Number</label>
                  <input type="tel" defaultValue="+880 1711223344" className="w-full h-12 px-4 rounded-xl border border-slate-100 bg-slate-50 text-sm focus:ring-2 focus:ring-purple-200 outline-none font-bold" />
                </div>
                <div className="flex items-start gap-3 p-2">
                  <input type="checkbox" className="mt-1 w-4 h-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500" />
                  <p className="text-xs text-slate-600">I confirm all information provided is accurate and I consent to my info being shared with relevant investigating agencies.</p>
                </div>
            </div>
          )}

          {step === 4 && (
             <div className="space-y-6">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase">Case Summary</p>
                      <p className="text-sm font-bold text-slate-800">Financial Fraud - Reported 28 Apr 2026</p>
                   </div>
                   <p className="text-xs text-slate-600 italic">"Unauthorized transaction of 50,000 BDT through my mobile banking app..."</p>
                </div>
                <button 
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="w-full h-14 bg-purple-600 text-white font-bold rounded-2xl shadow-xl shadow-purple-100 flex items-center justify-center gap-3 transition-colors hover:bg-purple-700"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Submitting...
                    </>
                  ) : 'Submit Report'}
                </button>
             </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex gap-4">
        {step > 1 && (
          <button onClick={handleBack} className="flex-1 h-12 bg-slate-100 text-slate-600 font-bold rounded-xl active:scale-95 transition-all text-sm">Back</button>
        )}
        {step < 4 && (
          <button onClick={handleNext} className="flex-[2] h-12 bg-purple-600 text-white font-bold rounded-xl active:scale-95 transition-all text-sm">Next Step</button>
        )}
      </div>
    </div>
  );
};

const MyCasesPage: React.FC<{ t: any }> = ({ t }) => {
  const [view, setView] = useState<'card'|'list'>('card');
  const [selectedCase, setSelectedCase] = useState<any>(null);

  const cases = [
    { id: 'DF-2026-0891', type: 'Financial Fraud', date: '2 days ago', status: 'Pending Your Response', color: 'orange', stage: 4, update: 'Today, 09:12 AM' },
    { id: 'DF-2026-0712', type: 'Hacking', date: '5 days ago', status: 'Under Investigation', color: 'amber', stage: 3, update: 'Yesterday, 14:20 PM' },
    { id: 'DF-2026-0544', type: 'Harassment', date: '3 weeks ago', status: 'Resolved', color: 'teal', stage: 5, update: '12 Apr 2026' },
  ];

  if (selectedCase) {
    return (
      <div className="max-w-screen-md mx-auto space-y-8 animate-in slide-in-from-bottom duration-300">
        <button onClick={() => setSelectedCase(null)} className="text-sm font-bold text-purple-600 flex items-center gap-1">
          <ChevronRight className="w-4 h-4 rotate-180" /> Back to My Cases
        </button>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-900">{selectedCase.id}</h2>
            <span className={`px-3 py-1 bg-${selectedCase.color}-100 text-${selectedCase.color}-600 text-[10px] font-black rounded-full uppercase tracking-tighter`}>{selectedCase.status}</span>
          </div>
          <p className="text-sm font-bold text-slate-500">{selectedCase.type}</p>
        </div>

        {/* Timeline */}
        <div className="space-y-6">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Case Lifecycle</h3>
          <div className="relative border-l-2 border-slate-100 ml-4 space-y-8">
            {[
              { label: 'Complaint Received', done: true, time: '26 Apr 10:00 AM' },
              { label: 'Under Review', done: true, time: '26 Apr 14:00 PM' },
              { label: 'Routed to Agency', done: true, time: '27 Apr 09:42 AM', desc: 'Routed to CID Cyber Police Centre.' },
              { label: 'Investigation Opened', done: selectedCase.stage >= 4, time: selectedCase.stage >= 4 ? 'Today' : 'Pending' },
              { label: 'Evidence Review', done: selectedCase.stage >= 5, time: 'Pending' }
            ].map((s, i) => (
              <div key={i} className="relative pl-8">
                <div className={`absolute w-4 h-4 rounded-full -left-[9px] top-1 ${s.done ? 'bg-purple-600 ring-4 ring-purple-100' : 'bg-slate-100 ring-4 ring-white'}`} />
                <p className={`text-sm font-bold ${s.done ? 'text-slate-900' : 'text-slate-400'}`}>{s.label}</p>
                {s.time && <p className="text-[10px] text-slate-400">{s.time}</p>}
                {s.desc && <p className="text-[11px] text-slate-500 mt-1">{s.desc}</p>}
              </div>
            ))}
          </div>
        </div>

        {selectedCase.id === 'DF-2026-0891' && (
          <div className="p-6 bg-orange-50 rounded-3xl border border-orange-100 space-y-4">
             <div className="flex gap-4">
                <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-orange-600 shadow-sm flex-shrink-0">
                   <MessageSquare className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                   <p className="text-xs font-black text-orange-700 uppercase">Message from Investigator</p>
                   <p className="text-sm text-orange-800 leading-relaxed italic">"Could you please provide the full screenshot of the bank transaction SMS you received? The one provided is partially cropped."</p>
                </div>
             </div>
             <textarea className="w-full p-4 rounded-2xl border border-orange-200 bg-white text-sm focus:ring-2 focus:ring-orange-200 outline-none placeholder:text-orange-300" rows={3} placeholder="Write your response..."></textarea>
             <button className="w-full h-12 bg-orange-600 text-white font-bold rounded-2xl transition-colors hover:bg-orange-700">Send Response & File</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-screen-md mx-auto">
      <div className="flex justify-between items-center bg-slate-50 p-1 rounded-xl w-fit mx-auto sm:mx-0">
        <button onClick={() => setView('card')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${view === 'card' ? 'bg-white shadow-sm text-purple-600' : 'text-slate-500'}`}>Card View</button>
        <button onClick={() => setView('list')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${view === 'list' ? 'bg-white shadow-sm text-purple-600' : 'text-slate-500'}`}>List View</button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {cases.map((c, i) => (
          <div key={i} onClick={() => setSelectedCase(c)} className="bg-white p-6 rounded-3xl border border-slate-100 hover:border-purple-200 transition-all cursor-pointer shadow-sm relative overflow-hidden group">
            {c.status === 'Pending Your Response' && <div className="absolute top-0 left-0 w-1 h-full bg-orange-500" />}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-purple-600 group-hover:bg-purple-50 transition-all">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                   <p className="text-xs font-black text-slate-400 leading-none mb-1">{c.id}</p>
                   <h4 className="text-lg font-black text-slate-800 leading-tight">{c.type}</h4>
                   <p className="text-[11px] text-slate-400 mt-1">Submitted {c.date}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2 text-right">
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
    </div>
  );
};

const TrackPage: React.FC<{ t: any }> = ({ t }) => {
  const [caseId, setCaseId] = useState('');
  const [nidTail, setNidTail] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const [error, setError] = useState(false);

  const handleTrack = () => {
    if (caseId === 'DF-2026-0712') {
      setSearchResult({
         id: 'DF-2026-0712',
         status: 'Under Investigation',
         update: 'Yesterday, 14:20 PM',
         stage: 3
      });
      setError(false);
    } else {
      setSearchResult(null);
      setError(true);
    }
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
            placeholder="DF-2026-XXXX" 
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
        <button onClick={handleTrack} className="w-full h-14 bg-purple-600 text-white font-bold rounded-2xl shadow-xl shadow-purple-100">Track Status</button>
      </div>

      {searchResult && (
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

const LayoutDashboard = ({ className }: any) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
);

export default CitizenDashboard;
