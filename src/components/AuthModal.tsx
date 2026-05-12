import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { auth, googleProvider, db } from '../firebase';
import { signInWithPopup } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Shield, Building2, FileCheck } from 'lucide-react';
import { UserRole, UserProfile } from '../types';
import { toast } from 'sonner';

interface AuthModalProps {
  trigger?: React.ReactElement;
  defaultMode?: 'login' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({ trigger, defaultMode = 'login' }) => {
  const [mode, setMode] = useState<'login' | 'signup'>(defaultMode);
  const [role, setRole] = useState<UserRole>('citizen');
  const [isLoading, setIsLoading] = useState(false);
  
  // Form fields
  const [agency, setAgency] = useState('');
  const [idProof, setIdProof] = useState('');

  const createOrSetupProfile = async (user: any, authMethod: 'google' | 'email') => {
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    
    if (!userDoc.exists()) {
      const isAdminUser = [
        'leomeehal@gmail.com',
        'mchowdhurywork@gmail.com',
        'msakib203042@bscse.uiu.ac.bd'
      ].includes((user.email || '').toLowerCase());

      // Create new profile
      const newProfile: UserProfile = {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || 'Anonymous',
        role: isAdminUser ? 'admin' : (mode === 'signup' ? role : 'citizen'),
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        ...((role === 'investigator' && mode === 'signup') && !isAdminUser && {
          agency,
          idProofUrl: idProof,
          isVerified: false
        })
      };

      await setDoc(doc(db, 'users', user.uid), newProfile);
      toast.success(`Welcome to CyberGuard, ${newProfile.displayName}!`);
    } else {
      const existingProfile = userDoc.data() as UserProfile;
      
      const isAdminUser = [
        'leomeehal@gmail.com',
        'mchowdhurywork@gmail.com',
        'msakib203042@bscse.uiu.ac.bd'
      ].includes((user.email || '').toLowerCase());

      // Auto-upgrade to admin if email matches and not already admin
      if (isAdminUser && existingProfile.role !== 'admin') {
        await setDoc(doc(db, 'users', user.uid), { ...existingProfile, role: 'admin' }, { merge: true });
      }
      
      if (mode === 'signup') {
        toast.info("Account already exists. Logging you in.");
      }
      toast.success("Logged in successfully.");
    }
  };

  const handleGoogleAuth = async () => {
    if (mode === 'signup' && role === 'investigator') {
      if (!agency || !idProof) {
        toast.error("Please fill in agency and ID proof for investigator role.");
        return;
      }
    }
    
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await createOrSetupProfile(result.user, 'google');
    } catch (error: any) {
      console.error('Google Auth error:', error);
      if (error.code === 'auth/popup-blocked') {
        toast.error("Popup blocked. Please allow popups for this site.");
      } else if (error.code === 'auth/unauthorized-domain') {
        toast.error("Unauthorized domain.");
      } else {
        toast.error(error.message || "Authentication failed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger render={trigger || <Button>Get Started</Button>} />
      <DialogContent className="sm:max-w-[400px] bg-background border-white/10">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            {mode === 'login' ? 'Welcome Back' : 'Create an Account'}
          </DialogTitle>
          <DialogDescription className="text-white/60">
            {mode === 'login' 
              ? 'Access your secure forensics dashboard.' 
              : 'Create your account to start reporting or investigating.'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {mode === 'signup' && (
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="role" className="text-white">Account Type</Label>
                <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
                  <SelectTrigger className="bg-white/5 border-white/10 text-white">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent className="bg-background border-white/10 text-white">
                    <SelectItem value="citizen">Citizen</SelectItem>
                    <SelectItem value="investigator">Investigator</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {role === 'investigator' && (
                <>
                  <div className="grid gap-2">
                    <Label htmlFor="agency" className="text-white">Agency Name</Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                      <Input
                        id="agency"
                        placeholder="e.g. CID, DMP, BTRC"
                        className="pl-10 bg-white/5 border-white/10 text-white"
                        value={agency}
                        onChange={(e) => setAgency(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="idProof" className="text-white">ID Proof (Badge Number/URL)</Label>
                    <div className="relative">
                      <FileCheck className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                      <Input
                        id="idProof"
                        placeholder="Official ID or Verification Link"
                        className="pl-10 bg-white/5 border-white/10 text-white"
                        value={idProof}
                        onChange={(e) => setIdProof(e.target.value)}
                      />
                    </div>
                    <p className="text-[10px] text-white/40">Investigators require admin verification before full access.</p>
                  </div>
                </>
              )}
            </div>
          )}

          <Button 
            type="button"
            onClick={handleGoogleAuth}
            disabled={isLoading}
            className="w-full h-12 mt-2 gap-2 text-md"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </Button>

          <div className="text-center mt-4">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'signup' : 'login');
              }}
              className="font-bold px-3 py-1 rounded-md transition-colors w-full"
            >
              {mode === 'login' 
                ? <span className="text-white/70">Don't have an account? <span className="text-primary font-bold ml-1 hover:underline">Create an Account</span></span>
                : <span className="text-white/70">Already have an account? <span className="text-primary font-bold ml-1 hover:underline">Log in</span></span>}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
