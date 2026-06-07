import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db, auth } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { LiquidGlassCard } from '@/components/ui/liquid-glass';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { User, Building2, FileCheck, Shield, Save, Lock, Smartphone, KeyRound, ShieldCheck, ShieldAlert } from 'lucide-react';

const Settings: React.FC = () => {
  const { profile, user } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [agency, setAgency] = useState('');
  const [idProofUrl, setIdProofUrl] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setAgency(profile.agency || '');
      setIdProofUrl(profile.idProofUrl || '');
      setPhoneNumber(profile.phoneNumber || '');
      setIs2FAEnabled(profile.is2FAEnabled || false);
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    setIsSaving(true);
    try {
      const updateData: any = {
        displayName: displayName.trim(),
        phoneNumber: phoneNumber.trim(),
        is2FAEnabled: is2FAEnabled,
      };

      if (profile.role === 'investigator') {
        updateData.agency = agency.trim();
        updateData.idProofUrl = idProofUrl.trim();
      }

      await updateDoc(doc(db, 'users', user.uid), updateData);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || user.providerData.some(p => p.providerId === 'google.com')) {
      toast.error('Password change is not available for Google Sign-In users.');
      return;
    }

    if (!currentPassword || !newPassword) {
      toast.error('Please enter both current and new passwords.');
      return;
    }

    setIsChangingPassword(true);
    try {
      const credential = EmailAuthProvider.credential(user.email!, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      toast.success('Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
    } catch (error: any) {
      console.error('Error changing password:', error);
      if (error.code === 'auth/invalid-credential') {
        toast.error('Incorrect current password.');
      } else {
        toast.error('Failed to update password');
      }
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (!profile) return (
    <div className="flex items-center justify-center p-12 text-white">
       <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );

  const isGoogleUser = user?.providerData?.some(p => p.providerId === 'google.com');

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Settings</h1>
        <p className="text-white/60">Manage your account settings and personal information.</p>
      </div>

      <LiquidGlassCard className="p-8 border-white/10 bg-black/40">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-white/10">
              <User className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold text-white">Personal Information</h2>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="email" className="text-white/70">Email Address (Cannot be changed)</Label>
              <Input 
                id="email" 
                value={profile?.email || ''} 
                disabled 
                className="bg-white/5 border-white/10 text-white/50 cursor-not-allowed"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="displayName" className="text-white">Display Name</Label>
              <Input 
                id="displayName" 
                value={displayName} 
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your full name"
                className="bg-white/5 border-white/10 text-white"
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="phoneNumber" className="text-white">Mobile Number (For Verification)</Label>
              <div className="relative">
                <Smartphone className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                <Input 
                  id="phoneNumber" 
                  value={phoneNumber} 
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="pl-10 bg-white/5 border-white/10 text-white"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label className="text-white/70">Account Role</Label>
              <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-white/5 border border-white/10 text-white/80">
                <Shield className="w-4 h-4 text-primary" />
                <span className="capitalize">{profile.role}</span>
                {profile.role === 'investigator' && (
                  <span className={`ml-auto text-xs font-bold px-2 py-1 rounded-full ${profile.isVerified ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                    {profile.isVerified ? 'Verified' : 'Pending Verification'}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-6">
            <div className="flex items-center gap-2 pb-2 border-b border-white/10">
              <KeyRound className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold text-white">Security & MFA Settings</h2>
            </div>
            
            <div className="flex flex-col gap-4 p-5 rounded-2xl border border-white/10 bg-white/5">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-white text-base font-extrabold tracking-tight">Multi-Factor Authentication (SMS OTP)</Label>
                  <p className="text-xs text-white/50 max-w-md">
                    Require SMS physical device confirmation to verify sensitive legal transactions and access roles.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {profile?.mfaEnabled ? (
                    <span id="mfa-enabled-badge" className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-black text-emerald-400 uppercase tracking-wider">
                      <ShieldCheck className="w-3.5 h-3.5" /> MFA Enabled ✓
                    </span>
                  ) : (
                    <span id="mfa-disabled-badge" className="inline-flex items-center gap-1.5 rounded-full bg-slate-500/10 border border-white/10 px-3 py-1 text-xs font-black text-slate-400 uppercase tracking-wider">
                      <ShieldAlert className="w-3.5 h-3.5" /> Not Enabled
                    </span>
                  )}
                </div>
              </div>

              {profile?.mfaEnabled && (profile?.mfaPhone || profile?.phone) && (
                <div className="text-xs text-teal-400/80 font-black tracking-wider uppercase border-t border-white/5 pt-3">
                  Enrolled Phone: <strong className="text-white font-extrabold">{profile.mfaPhone || profile.phone}</strong>
                </div>
              )}

              {!profile?.mfaEnabled && (
                <div className="border-t border-white/5 pt-3 flex justify-end">
                  <Button 
                    type="button"
                    variant="outline"
                    className="border-primary/20 text-teal-400 hover:bg-teal-500/10 hover:text-white text-[10px] font-black uppercase tracking-wider transition-all"
                    onClick={() => {
                      const signupPath = profile?.role === 'admin' 
                        ? '/admin/mfa-setup' 
                        : profile?.role === 'investigator' 
                          ? '/investigator/mfa-setup' 
                          : '/citizen/profile';
                      navigate(signupPath);
                    }}
                  >
                    Setup SMS MFA
                  </Button>
                </div>
              )}
            </div>
          </div>

          {profile.role === 'investigator' && (
            <div className="space-y-4 pt-6">
              <div className="flex items-center gap-2 pb-2 border-b border-white/10">
                <Building2 className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold text-white">Investigator Details</h2>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="agency" className="text-white">Agency Name</Label>
                <Input 
                  id="agency" 
                  value={agency} 
                  onChange={(e) => setAgency(e.target.value)}
                  placeholder="e.g. CID, DMP, BTRC"
                  className="bg-white/5 border-white/10 text-white"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="idProofUrl" className="text-white">ID Proof (Badge Number/URL)</Label>
                <div className="relative">
                  <FileCheck className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                  <Input 
                    id="idProofUrl" 
                    value={idProofUrl} 
                    onChange={(e) => setIdProofUrl(e.target.value)}
                    placeholder="Official ID or Verification Link"
                    className="pl-10 bg-white/5 border-white/10 text-white"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="pt-6 flex justify-end">
            <Button type="submit" disabled={isSaving} className="gap-2">
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save Profile Changes'}
            </Button>
          </div>
        </form>
      </LiquidGlassCard>

      {!isGoogleUser && (
        <LiquidGlassCard className="p-8 border-white/10 bg-black/40 mt-8">
          <form onSubmit={handlePasswordChange} className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-white/10">
                <Lock className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold text-white">Change Password</h2>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="currentPassword" className="text-white">Current Password</Label>
                <Input 
                  id="currentPassword" 
                  type="password"
                  value={currentPassword} 
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-white/5 border-white/10 text-white"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="newPassword" className="text-white">New Password</Label>
                <Input 
                  id="newPassword" 
                  type="password"
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-white/5 border-white/10 text-white"
                  required
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" disabled={isChangingPassword} variant="secondary" className="gap-2">
                {isChangingPassword ? 'Updating...' : 'Update Password'}
              </Button>
            </div>
          </form>
        </LiquidGlassCard>
      )}
    </div>
  );
};

export default Settings;
