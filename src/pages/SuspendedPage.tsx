import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { ShieldAlert, LogOut, PhoneCall } from 'lucide-react';
import { motion } from 'motion/react';

export default function SuspendedPage() {
  const { profile } = useAuth();

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="max-w-md w-full bg-white border border-slate-100 rounded-3xl p-10 shadow-xl space-y-6"
      >
        <div className="w-20 h-20 bg-rose-50 rounded-[2rem] text-rose-500 mx-auto flex items-center justify-center shadow-inner">
          <ShieldAlert className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-black text-slate-950 uppercase tracking-tighter">
            Account Suspended
          </h1>
          <p className="text-xs font-black text-rose-600 tracking-wider uppercase">
            Security Restriction Active
          </p>
        </div>

        <p className="text-sm font-medium text-slate-500 italic max-w-sm mx-auto leading-relaxed">
          Your CyberGuard official account has been suspended by the platform administrator. 
          Suspensions are imposed to maintain evidence integrity and chain-of-custody compliance.
        </p>

        {profile?.statusReason && (
          <div className="p-4 bg-rose-50/50 border border-rose-100 rounded-2xl text-left">
            <p className="text-2xs font-black text-rose-700 uppercase tracking-wide mb-1">
              Suspension Justification:
            </p>
            <p className="text-xs font-semibold text-rose-955 italic">
              "{profile.statusReason}"
            </p>
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="mailto:support@cyberguard.gov.bd"
            className="flex-1 px-5 h-12 border border-slate-200 text-slate-600 rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
          >
            <PhoneCall className="w-4 h-4" /> Contact Admin
          </a>
          <Button
            onClick={handleLogout}
            variant="destructive"
            className="flex-1 h-12 rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" /> Log Out
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
