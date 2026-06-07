import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { Clock, LogOut, PhoneCall } from 'lucide-react';
import { motion } from 'motion/react';

export default function InvestigatorPendingPage() {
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
        <div className="w-20 h-20 bg-teal-50 rounded-[2rem] text-teal-600 mx-auto flex items-center justify-center shadow-inner animate-pulse">
          <Clock className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-black text-slate-950 uppercase tracking-tighter leading-tight">
            Awaiting Admin Approval
          </h1>
          <p className="text-xs font-black text-teal-650 tracking-wider uppercase">
            Official Investigator Signup under review
          </p>
        </div>

        <div className="text-sm font-medium text-slate-500 italic max-w-sm mx-auto leading-relaxed space-y-4">
          <p>
            Your official investigator registration is currently under active credentials audit review.
          </p>
          <p className="font-semibold text-slate-600">
            "Your registration is under review. You will be notified when your account is activated."
          </p>
        </div>

        {profile && (
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-left space-y-1">
            <p className="text-2xs font-black text-slate-400 uppercase tracking-wide">Submitted Profile Credentials:</p>
            <p className="text-xs font-bold text-slate-800"><span className="text-slate-400 font-medium">Name:</span> {profile.displayName}</p>
            <p className="text-xs font-bold text-slate-800"><span className="text-slate-400 font-medium">Agency:</span> {profile.agency}</p>
            <p className="text-xs font-bold text-slate-800"><span className="text-slate-400 font-medium">Badge ID:</span> {profile.badgeId}</p>
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="mailto:approvals@cyberguard.gov.bd"
            className="flex-1 px-5 h-12 border border-slate-200 text-slate-600 rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
          >
            <PhoneCall className="w-4 h-4" /> Credentials Desk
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
