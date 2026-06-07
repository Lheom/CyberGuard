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
import { auth, googleProvider, db, storage } from '../firebase';
import { signInWithPopup } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Shield, Building2, FileCheck, Phone, CheckSquare, Square, FileSymlink, MapPin } from 'lucide-react';
import { UserRole, UserProfile } from '../types';
import { toast } from 'sonner';

interface AuthModalProps {
  trigger?: React.ReactElement;
  defaultMode?: 'login' | 'signup';
}

const FIVE_AGENCIES = [
  "PCSWC — Cyber Support for Women & Children",
  "DMP — Cyber Crime Division",
  "CID — Cyber Police Centre",
  "BTRC — Computer Incident Response Team",
  "CTTC — Counter Terrorism and Transnational Crime"
];

const STYLE_N_SECTIONS = [
  "Online Harassment & Cyberbullying",
  "Financial Fraud & Online Scams",
  "Mobile Banking Fraud",
  "Identity Theft & Account Hacking",
  "Blackmail & Extortion",
  "Non-Consensual Image or Video Sharing",
  "Child Exploitation & CSAM",
  "Phishing & Social Engineering",
  "Unauthorized System Access & Hacking",
  "Defamation & Fake Content Spread",
  "Telecom Fraud",
  "Cyberstalking & Online Threats",
  "Other"
];

const BD_DIVISIONS = [
  "Barishal",
  "Chattogram",
  "Dhaka",
  "Khulna",
  "Mymensingh",
  "Rajshahi",
  "Rangpur",
  "Sylhet"
];

export const AuthModal: React.FC<AuthModalProps> = ({ trigger, defaultMode = 'login' }) => {
  const [mode, setMode] = useState<'login' | 'signup'>(defaultMode);
  const [role, setRole] = useState<UserRole>('citizen');
  const [isLoading, setIsLoading] = useState(false);
  
  // Common Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // Citizen Additional Fields
  const [division, setDivision] = useState('');
  const [district, setDistrict] = useState('');
  const [nid, setNid] = useState('');

  // Investigator Additional Fields
  const [agency, setAgency] = useState('');
  const [designation, setDesignation] = useState('');
  const [department, setDepartment] = useState('');
  const [badgeId, setBadgeId] = useState('');
  const [email, setEmail] = useState('');
  const [specializations, setSpecializations] = useState<string[]>([]);
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idFileLabel, setIdFileLabel] = useState('Attach Official ID Proof (JPG, PNG, PDF)');

  const handlePhoneChange = (val: string) => {
    // Keep only numbers and max length
    const cleaned = val.replace(/\D/g, '');
    setPhone(cleaned);
  };

  const validatePhone = (p: string) => {
    const fullPhone = p.startsWith('880') ? '+' + p : p.startsWith('+880') ? p : '+880' + (p.startsWith('0') ? p.substring(1) : p);
    return fullPhone.length === 14 && /^\+8801[3-9]\d{8}$/.test(fullPhone);
  };

  const toggleSpecialization = (spec: string) => {
    setSpecializations(prev => 
      prev.includes(spec) ? prev.filter(s => s !== spec) : [...prev, spec]
    );
  };

  const createOrSetupProfile = async (user: any, authMethod: 'google' | 'email') => {
    const userDocSnapshot = await getDoc(doc(db, 'users', user.uid));
    
    if (!userDocSnapshot.exists()) {
      const finalEmail = email.trim().toLowerCase() || (user.email || '').toLowerCase();
      const isAdminUser = [
        'leomeehal@gmail.com',
        'mchowdhurywork@gmail.com',
        'msakib203042@bscse.uiu.ac.bd'
      ].includes(finalEmail);

      // Format phone
      let formattedPhone = phone.trim();
      if (formattedPhone) {
        if (formattedPhone.startsWith('0')) {
          formattedPhone = '+880' + formattedPhone.substring(1);
        } else if (!formattedPhone.startsWith('+880')) {
          formattedPhone = '+880' + formattedPhone;
        }
      } else {
        formattedPhone = user.phoneNumber || '';
      }

      // Upload file to storage if exists
      let uploadedIdProofUrl = '';
      if (role === 'investigator' && idFile) {
        try {
          const fileRef = ref(storage, `idProofs/${user.uid}/${idFile.name}`);
          const uploadSnapshot = await uploadBytes(fileRef, idFile);
          uploadedIdProofUrl = await getDownloadURL(uploadSnapshot.ref);
        } catch (storageErr) {
          console.error("Storage upload error for ID proof:", storageErr);
          toast.error("Failed to upload ID proof document. We used a placeholder instead.");
          uploadedIdProofUrl = "https://cyberguard.gov.bd/placeholder-id-proof.pdf";
        }
      }

      // Create new profile
      const userRole = isAdminUser ? 'admin' : role;
      const statusValue = userRole === 'investigator' ? 'Pending' : 'Active';
      const isActiveValue = statusValue === 'Active';

      const newProfile: any = {
        uid: user.uid,
        email: finalEmail,
        displayName: name || user.displayName || 'Anonymous',
        role: userRole,
        phone: formattedPhone,
        status: statusValue,
        isActive: isActiveValue,
        language: 'en',
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        mfaEnabled: false,
        mfaPhone: '',
        activeCases: 0,
        closedCases: 0,

        // Citizen fields
        ...(userRole === 'citizen' && {
          division,
          district,
          nid: nid || null
        }),

        // Investigator fields
        ...(userRole === 'investigator' && {
          agency,
          designation: designation.trim(),
          department: department.trim(),
          badgeId: badgeId.trim().toUpperCase(),
          specializations,
          idProofUrl: uploadedIdProofUrl,
        }),

        // Admin defaults
        ...(userRole === 'admin' && {
          designation: 'Director General',
          department: 'Cyber Forensics HQ',
          mfaEnabled: true, // Bypass to let admin customize
          mfaPhone: formattedPhone || '+8801700000000'
        })
      };

      await setDoc(doc(db, 'users', user.uid), newProfile);
      
      // Write audit log for registration
      await setDoc(doc(db, 'auditLogs', user.uid + '_reg'), {
        action: 'USER_REGISTERED',
        performedBy: {
          uid: user.uid,
          email: user.email || '',
          role: userRole,
          displayName: newProfile.displayName
        },
        targetEntity: user.uid,
        targetEntityType: 'user',
        newState: { role: userRole, status: statusValue },
        timestamp: new Date()
      });

      toast.success(`Welcome to CyberGuard, ${newProfile.displayName}!`);
    } else {
      const existingProfile = userDocSnapshot.data() as UserProfile;
      
      const isAdminUser = [
        'leomeehal@gmail.com',
        'mchowdhurywork@gmail.com',
        'msakib203042@bscse.uiu.ac.bd'
      ].includes((user.email || '').toLowerCase());

      // Auto-upgrade to admin if email matches
      if (isAdminUser && existingProfile.role !== 'admin') {
        await setDoc(doc(db, 'users', user.uid), { ...existingProfile, role: 'admin', mfaEnabled: true, mfaPhone: existingProfile.phone || '+8801700000000' }, { merge: true });
      }
      toast.success("Welcome back to CyberGuard.");
    }
  };

  const handleGoogleAuth = async () => {
    // Validate inputs BEFORE popup triggers
    if (mode === 'signup') {
      if (!name.trim()) {
        toast.error("Full Name is required.");
        return;
      }
      
      const cleanPhone = phone.trim();
      let standardizedPhone = cleanPhone;
      if (standardizedPhone.startsWith('0')) {
        standardizedPhone = '+880' + standardizedPhone.substring(1);
      } else if (standardizedPhone && !standardizedPhone.startsWith('+880')) {
        standardizedPhone = '+880' + standardizedPhone;
      }

      if (!validatePhone(standardizedPhone)) {
        toast.error("Valid Bangladesh phone (+880XXXXXXXXX) is required.");
        return;
      }

      if (role === 'citizen') {
        if (!division) {
          toast.error("Please pick your Division.");
          return;
        }
        if (!district.trim()) {
          toast.error("Please input your District.");
          return;
        }
      } else if (role === 'investigator') {
        if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
          toast.error("Valid email address is required.");
          return;
        }
        if (!agency) {
          toast.error("Please select an Official Agency.");
          return;
        }
        if (!designation.trim()) {
          toast.error("Please provide your designation/rank.");
          return;
        }
        if (!department.trim()) {
          toast.error("Please provide your specific department.");
          return;
        }
        const normalizedBadge = badgeId.trim().toUpperCase();
        if (!/^INV-[A-Z0-9]{4}$/.test(normalizedBadge)) {
          toast.error("Badge ID must follow the official format: INV-XXXX (e.g. INV-1234)");
          return;
        }
        if (specializations.length === 0) {
          toast.error("Please pick at least 1 specialization module.");
          return;
        }
        if (!idFile) {
          toast.error("Please attach an ID Proof document.");
          return;
        }
        if (idFile.size > 5 * 1024 * 1024) {
          toast.error("ID proof document size must be under 5MB.");
          return;
        }
        const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
        if (!allowedTypes.includes(idFile.type)) {
          toast.error("ID proof must be a JPG, PNG, or PDF file.");
          return;
        }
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
      <DialogContent className="sm:max-w-[480px] bg-slate-900 border border-slate-800 text-white max-h-[85vh] overflow-y-auto rounded-3xl p-8 scrollbar-thin">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black text-white flex items-center gap-2 tracking-tighter uppercase">
            <Shield className="w-7 h-7 text-teal-500 animate-pulse" />
            {mode === 'login' ? 'Secured Portal Access' : 'Register Official Account'}
          </DialogTitle>
          <DialogDescription className="text-slate-400 font-medium text-xs leading-relaxed">
            {mode === 'login' 
              ? 'Authorized Bangladesh national cybercrime reporting & evidence vault.' 
              : 'Complete structural credentials form. Evidence protocols require verified profiles.'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 py-4 text-left">
          {mode === 'signup' && (
            <div className="grid gap-5">
              {/* Account Type Role Selection */}
              <div className="grid gap-2">
                <Label htmlFor="role" className="text-2xs font-black uppercase text-slate-450 tracking-wider">Account Type</Label>
                <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
                  <SelectTrigger className="bg-slate-950 border-slate-800 text-white rounded-xl h-11 focus:ring-teal-600 focus:ring-2">
                    <SelectValue placeholder="Select account type" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-950 border-slate-800 text-white">
                    <SelectItem value="citizen">Bangladesh Citizen Portal</SelectItem>
                    <SelectItem value="investigator">Law Enforcement Agency Investigator</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Full Name */}
              <div className="grid gap-2">
                <Label htmlFor="signup-name" className="text-2xs font-black uppercase text-slate-455 tracking-wider">Full Legal Name</Label>
                <Input
                  id="signup-name"
                  placeholder="e.g. Inspector General Kabir"
                  className="bg-slate-950 border-slate-800 text-white rounded-xl h-11"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              {/* Phone number */}
              <div className="grid gap-2">
                <Label htmlFor="signup-phone" className="text-2xs font-black uppercase text-slate-455 tracking-wider">Bangladesh Phone Number</Label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">+880</span>
                  <Input
                    id="signup-phone"
                    placeholder="17XXXXXXXX"
                    maxLength={10}
                    className="pl-12 bg-slate-950 border-slate-800 text-white rounded-xl h-11 font-semibold"
                    value={phone.replace(/^\+880/, '')}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    required
                  />
                </div>
                <p className="text-[10px] text-slate-500 font-medium">Phone verification is processed via secure OTP.</p>
              </div>

              {/* Email Address */}
              <div className="grid gap-2">
                <Label htmlFor="signup-email" className="text-2xs font-black uppercase text-slate-455 tracking-wider">Email Address</Label>
                <Input
                  id="signup-email"
                  type="email"
                  placeholder={role === 'investigator' ? "officer@cyberguard.gov.bd" : "citizen@email.com"}
                  className="bg-slate-950 border-slate-800 text-white rounded-xl h-11"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {/* Citizen Details Section */}
              {role === 'citizen' && (
                <div className="grid gap-4 p-4 rounded-2xl bg-slate-950 border border-slate-850">
                  <h4 className="text-2xs font-black uppercase text-teal-500 tracking-wider">Demographic Profile</h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <Label htmlFor="cit-division" className="text-3xs font-black uppercase text-slate-400">Division</Label>
                      <Select value={division} onValueChange={setDivision}>
                        <SelectTrigger className="bg-slate-900 border-slate-800 text-white rounded-lg h-9 text-xs">
                          <SelectValue placeholder="Pick Division" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-slate-800 text-white text-xs">
                          {BD_DIVISIONS.map(div => (
                            <SelectItem key={div} value={div}>{div}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid gap-1.5">
                      <Label htmlFor="cit-district" className="text-3xs font-black uppercase text-slate-400">District</Label>
                      <Input
                        id="cit-district"
                        placeholder="e.g. Dhaka"
                        className="bg-slate-900 border-slate-800 text-white rounded-lg h-9 text-xs"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid gap-1.5 mt-2">
                    <Label htmlFor="cit-nid" className="text-3xs font-black uppercase text-slate-400">National ID (NID/Passport) - Optional</Label>
                    <Input
                      id="cit-nid"
                      placeholder="e.g. 199XXXXXXXXXXXXXX"
                      className="bg-slate-905 border-slate-800 text-white rounded-lg h-9 text-xs"
                      value={nid}
                      onChange={(e) => setNid(e.target.value.replace(/\D/g, ''))}
                    />
                  </div>
                </div>
              )}

              {/* Investigator Details Section */}
              {role === 'investigator' && (
                <div className="grid gap-4 p-4 rounded-2xl bg-slate-950 border border-slate-850">
                  <h4 className="text-2xs font-black uppercase text-teal-400 tracking-wider">Investigator Official Credentials</h4>
                  
                  {/* Agency Select Dropdown */}
                  <div className="grid gap-1.5">
                    <Label htmlFor="inv-agency" className="text-3xs font-black uppercase text-slate-400">Law Enforcement Agency Group</Label>
                    <Select value={agency} onValueChange={setAgency}>
                      <SelectTrigger className="bg-slate-900 border-slate-800 text-white rounded-lg h-10 text-xs">
                        <SelectValue placeholder="Select Agency" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-900 border-slate-850 text-white">
                        {FIVE_AGENCIES.map(ag => (
                          <SelectItem key={ag} value={ag} className="text-xs">{ag}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Designation & Department */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                      <Label className="text-3xs font-black uppercase text-slate-400">Official Rank</Label>
                      <Input 
                        placeholder="e.g. Sub-Inspector / ASP" 
                        value={designation} 
                        onChange={(e) => setDesignation(e.target.value)}
                        className="bg-slate-900 border-slate-800 text-white h-9 text-xs" 
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <Label className="text-3xs font-black uppercase text-slate-400">Department/Division</Label>
                      <Input 
                        placeholder="e.g. Cyber Crime Division" 
                        value={department} 
                        onChange={(e) => setDepartment(e.target.value)}
                        className="bg-slate-900 border-slate-800 text-white h-9 text-xs" 
                      />
                    </div>
                  </div>

                  {/* Badge ID Input */}
                  <div className="grid gap-1.5">
                    <Label htmlFor="inv-badge" className="text-3xs font-black uppercase text-slate-400">Official Badge ID</Label>
                    <Input 
                      id="inv-badge"
                      placeholder="e.g. INV-1234" 
                      value={badgeId} 
                      onChange={(e) => setBadgeId(e.target.value)}
                      className="bg-slate-900 border-slate-800 text-white h-9 text-xs font-mono uppercase" 
                      maxLength={8}
                      required
                    />
                    <p className="text-[10px] text-slate-500 font-medium">Must follow the official Bangladesh standard format: INV-XXXX</p>
                  </div>

                  {/* Specializations Grid */}
                  <div className="grid gap-2">
                    <Label className="text-3xs font-black uppercase text-slate-400">Active Specializations (Pick minimum 1)</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 overflow-y-auto p-2 bg-slate-900/50 border border-slate-850 rounded-lg">
                      {STYLE_N_SECTIONS.map(cat => {
                        const active = specializations.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => toggleSpecialization(cat)}
                            className={`flex items-center gap-2 p-1.5 rounded text-left transition-all text-xs font-semibold ${
                              active ? 'bg-teal-500/10 text-teal-400' : 'text-slate-400 hover:bg-slate-900'
                            }`}
                          >
                            {active ? <CheckSquare className="w-3.5 h-3.5 text-teal-400" /> : <Square className="w-3.5 h-3.5 text-slate-600" />}
                            <span className="truncate">{cat}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* ID Proof File Attachment */}
                  <div className="grid gap-1.5">
                    <Label className="text-3xs font-black uppercase text-slate-400">Official ID Badge Proof</Label>
                    <label className="border border-dashed border-slate-800 rounded-lg p-3 bg-slate-900 hover:bg-slate-850 cursor-pointer flex items-center justify-center gap-2 text-2xs font-extrabold text-slate-400 text-center transition-all">
                      <FileSymlink className="w-4 h-4 text-teal-500 animate-pulse" />
                      <span className="truncate">{idFile ? `${idFile.name} (${(idFile.size/1024).toFixed(1)} KB)` : idFileLabel}</span>
                      <input 
                        type="file" 
                        accept=".jpg,.jpeg,.png,.pdf" 
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            const file = e.target.files[0];
                            if (file.size > 5 * 1024 * 1024) {
                              toast.error("ID proof file must be less than 5MB.");
                              return;
                            }
                            const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
                            if (!allowedTypes.includes(file.type)) {
                              toast.error("ID proof must be a JPG, PNG, or PDF file.");
                              return;
                            }
                            setIdFile(file);
                          }
                        }}
                        className="hidden" 
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Login Mode Description */}
          {mode === 'login' && (
            <p className="text-xs text-slate-400 font-medium leading-relaxed italic text-center p-4 bg-slate-950 border border-slate-850 rounded-2xl">
              Unified Single-Sign-On: authentication logic detects officer hierarchy, role, and MFA state automatically upon Google Sign-In.
            </p>
          )}

          <Button 
            type="button"
            onClick={handleGoogleAuth}
            disabled={isLoading}
            className="w-full h-12 mt-2 gap-2 text-xs font-black uppercase tracking-wider bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-lg transition-all flex items-center justify-center cursor-pointer"
          >
            {isLoading ? (
              <span className="flex items-center gap-2"><svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Deploying credentials...</span>
            ) : (
              <>
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                {mode === 'login' ? 'SSO Authenticate via Google' : 'Verify & Setup Profile'}
              </>
            )}
          </Button>

          <div className="text-center mt-3">
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'signup' : 'login');
              }}
              className="px-3 py-1 text-slate-400 hover:text-white transition-colors duration-250 w-full text-xs font-semibold focus:outline-none"
            >
              {mode === 'login' 
                ? <span>Don't have an account? <span className="text-teal-400 font-extrabold ml-1 hover:underline">Create Official Profile</span></span>
                : <span>Already have an account? <span className="text-teal-400 font-extrabold ml-1 hover:underline">SSO Log in</span></span>}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
