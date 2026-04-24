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
import { signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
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
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [agency, setAgency] = useState('');
  const [idProof, setIdProof] = useState('');

  const createOrSetupProfile = async (user: any, authMethod: 'google' | 'email') => {
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    
    if (!userDoc.exists()) {
      if (mode === 'login' && authMethod === 'google') {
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
        displayName: user.displayName || displayName || 'Anonymous',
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
      
      if (mode === 'signup' && authMethod === 'google') {
        toast.info("Account already exists. Logging you in.");
      }
      toast.success("Logged in successfully.");
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in both email and password.");
      return;
    }
    
    setIsLoading(true);
    try {
      if (mode === 'signup') {
        if (!displayName) {
          toast.error("Please enter a display name.");
          setIsLoading(false);
          return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName });
        await createOrSetupProfile(userCredential.user, 'email');
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        await createOrSetupProfile(userCredential.user, 'email');
      }
    } catch (error: any) {
      console.error('Email Auth error:', error);
      toast.error(error.message || "Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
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

        <form onSubmit={handleEmailAuth} className="grid gap-4 py-4">
          {mode === 'signup' && (
            <div className="grid gap-2">
              <Label htmlFor="displayName" className="text-white">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                <Input
                  id="displayName"
                  placeholder="John Doe"
                  className="pl-10 bg-white/5 border-white/10 text-white"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="email" className="text-white">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-white/40" />
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                className="pl-10 bg-white/5 border-white/10 text-white"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="password" className="text-white">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-white/40" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="pl-10 bg-white/5 border-white/10 text-white"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div className="grid gap-4 mt-2">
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
            type="submit"
            disabled={isLoading}
            className="w-full h-10 mt-2"
          >
            {isLoading ? 'Processing...' : (mode === 'login' ? 'Log In' : 'Sign Up')}
          </Button>

          <div className="relative my-2 text-center">
            <span className="relative z-10 bg-background px-2 text-xs text-white/40">
              OR CONTINUE WITH
            </span>
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
          </div>

          <Button 
            type="button"
            variant="outline"
            onClick={handleGoogleAuth} 
            disabled={isLoading}
            className="w-full h-10 border-white/10 bg-white/5"
          >
            <Mail className="w-4 h-4 mr-2" />
            Google
          </Button>

          <div className="text-center mt-4">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'signup' : 'login');
              }}
              className="font-bold border px-3 py-1 rounded-md transition-colors"
            >
              {mode === 'login' 
                ? <span className="text-white/70">Don't have an account? <span className="text-primary font-bold ml-1">Create an Account</span></span>
                : <span className="text-white/70">Already have an account? <span className="text-primary font-bold ml-1">Log in</span></span>}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
