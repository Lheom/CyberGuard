import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LiquidGlassCard } from '@/components/ui/liquid-glass';
import { toast } from 'sonner';
import { User, Building2, FileCheck, Shield, Save } from 'lucide-react';

const Settings: React.FC = () => {
  const { profile, user } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [agency, setAgency] = useState('');
  const [idProofUrl, setIdProofUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setAgency(profile.agency || '');
      setIdProofUrl(profile.idProofUrl || '');
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    setIsSaving(true);
    try {
      const updateData: any = {
        displayName: displayName.trim(),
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

  if (!profile) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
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
                value={profile.email} 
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
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </LiquidGlassCard>
    </div>
  );
};

export default Settings;
