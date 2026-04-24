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
import { Shield, Mail, Lock, User, Building2, FileCheck } from 'lucide-react';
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
  const [agency, setAgency] = useState('');
  const [idProof, setIdProof] = useState('');

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        if (mode === 'login') {
          toast.error("Account not found. Please sign up first.");
          await auth.signOut();
          return;
        }

        const isAdminUser = [
          'LeoMeehal@gmail.com',
          'mchowdhurywork@gmail.com',
          'msakib203042@bscse.uiu.ac.bd'
        ].includes(user.email || '');

        // Create new profile
        const newProfile: UserProfile = {
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || 'Anonymous',
          role: isAdminUser ? 'admin' : role,
          createdAt: new Date().toISOString(),
          ...(role === 'investigator' && !isAdminUser && {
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
          'LeoMeehal@gmail.com',
          'mchowdhurywork@gmail.com',
          'msakib203042@bscse.uiu.ac.bd'
        ].includes(user.email || '');

        // Auto-upgrade to admin if email matches and not already admin
        if (isAdminUser && existingProfile.role !== 'admin') {
          await setDoc(doc(db, 'users', user.uid), { ...existingProfile, role: 'admin' }, { merge: true });
        }
        
        if (mode === 'signup') {
          toast.info("Account already exists. Logging you in.");
        }
        toast.success("Logged in successfully.");
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      if (error.code === 'auth/popup-blocked') {
        toast.error("Popup blocked. Please allow popups for this site, or try logging in from the main window instead of Incognito/Iframe.");
      } else if (error.code === 'auth/unauthorized-domain') {
        toast.error("Unauthorized domain. Please add this domain to Firebase Console -> Authentication -> Settings -> Authorized Domains.");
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
            {mode === 'login' ? 'Welcome Back' : 'Join CyberGuard'}
          </DialogTitle>
          <DialogDescription className="text-white/60">
            {mode === 'login' 
              ? 'Access your secure forensics dashboard.' 
              : 'Create your account to start reporting or investigating.'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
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
            onClick={handleGoogleAuth} 
            disabled={isLoading}
            className="w-full h-12 text-lg font-bold"
          >
            {isLoading ? 'Processing...' : (
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Continue with Google
              </div>
            )}
          </Button>

          <div className="text-center">
            <button
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="text-sm text-primary hover:underline"
            >
              {mode === 'login' 
                ? "Don't have an account? Sign up" 
                : "Already have an account? Log in"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
