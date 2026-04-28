import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';
import { Shield, FileText, Search, BarChart3, Lock, Users, ArrowRight, MousePointer2, Smartphone, HelpCircle, ChevronLeft, ChevronRight, BrainCircuit, Network } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LiquidGlassCard } from '@/components/ui/liquid-glass';

import SidebarMenu from '../components/SidebarMenu';
import Footer from '../components/Footer';

import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

import { AuthModal } from '../components/AuthModal';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentSlide, setCurrentSlide] = useState(0);

  const carouselSlides = [
    {
      icon: <Shield className="w-12 h-12 text-primary" />,
      title: "Secure Investigation Hub",
      description: "Real-time digital forensics and case management for modern law enforcement."
    },
    {
      icon: <BrainCircuit className="w-12 h-12 text-primary" />,
      title: "AI-Powered Analysis",
      description: "Automated threat detection and intelligent case routing capabilities."
    },
    {
      icon: <Network className="w-12 h-12 text-primary" />,
      title: "Agency Collaboration",
      description: "Seamless secure data sharing between CID, DMP, and BTRC."
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [carouselSlides.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length);

  const features = [
    {
      icon: <FileText className="w-6 h-6" />,
      title: "Unified Reporting",
      description: "Single entry point for all cybercrime complaints in Bangladesh."
    },
    {
      icon: <Lock className="w-6 h-6" />,
      title: "Secure Evidence",
      description: "Encrypted storage with cryptographic integrity verification."
    },
    {
      icon: <Search className="w-6 h-6" />,
      title: "Intelligent Routing",
      description: "Auto-assignment based on case type and jurisdiction."
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Real-time Tracking",
      description: "Transparent status visibility for citizens and investigators."
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Chain of Custody",
      description: "Immutable audit trails for every action taken on a case."
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Agency Collaboration",
      description: "Seamless integration between PCSWC, CID, DMP, and BTRC."
    }
  ];

  return (
    <div className="flex flex-col gap-20 pb-20">
      {/* Hero Section */}
      <section className="relative pt-20 flex flex-col items-center text-center gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl flex flex-col gap-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium self-center">
            <Shield className="w-4 h-4" />
            <span>Official Cybercrime Response Platform</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white">
            CyberGuard: <span className="text-primary">Unified Forensics</span> System
          </h1>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            CyberGuard: A Unified Digital Forensics Case Management System for reporting, evidence management, and investigation tracking.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            {user ? (
              <Button size="lg" className="px-8 h-14 text-lg rounded-xl shadow-lg shadow-primary/20" onClick={() => navigate('/dashboard?new_case=true')}>
                Report a Cybercrime
              </Button>
            ) : (
              <AuthModal 
                defaultMode="signup"
                trigger={
                  <Button size="lg" className="px-8 h-14 text-lg rounded-xl shadow-lg shadow-primary/20">
                    Report a Cybercrime
                  </Button>
                } 
              />
            )}
            {user ? (
              <Button size="lg" variant="outline" className="px-8 h-14 text-lg rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-white" onClick={() => navigate('/dashboard')}>
                Track Complaint
              </Button>
            ) : (
              <AuthModal 
                defaultMode="login"
                trigger={
                  <Button size="lg" variant="outline" className="px-8 h-14 text-lg rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-white">
                    Track Complaint
                  </Button>
                } 
              />
            )}
          </div>
        </motion.div>

        {/* Hero Image/Illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="w-full max-w-5xl aspect-video rounded-3xl overflow-hidden relative group"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
          <img 
            src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop" 
            alt="Cyber Security Hub"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 flex items-center justify-center z-20 px-4">
            <div className="relative max-w-[90%] md:max-w-md w-full flex items-center">
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute -left-12 z-30 text-white/50 hover:text-white hover:bg-white/10 hidden md:flex"
                onClick={prevSlide}
              >
                <ChevronLeft className="w-8 h-8" />
              </Button>

              <LiquidGlassCard
                glowIntensity="lg"
                shadowIntensity="lg"
                borderRadius="32px"
                blurIntensity="lg"
                className="p-6 md:p-12 border-white/20 bg-black/40 backdrop-blur-2xl w-full overflow-hidden"
              >
                <div className="flex flex-col items-center gap-6 w-full">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentSlide}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                      className="flex flex-col items-center gap-6 w-full"
                    >
                      <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30">
                        {carouselSlides[currentSlide].icon}
                      </div>
                      <div className="text-center">
                        <h3 className="text-2xl font-bold text-white mb-2">{carouselSlides[currentSlide].title}</h3>
                        <p className="text-white/60 text-sm max-w-xs mx-auto">{carouselSlides[currentSlide].description}</p>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <div className="flex gap-2 mt-2">
                    {carouselSlides.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentSlide(idx)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          currentSlide === idx ? 'w-16 bg-primary' : 'w-8 bg-white/20 hover:bg-white/40'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </LiquidGlassCard>

              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute -right-12 z-30 text-white/50 hover:text-white hover:bg-white/10 hidden md:flex"
                onClick={nextSlide}
              >
                <ChevronRight className="w-8 h-8" />
              </Button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-white">Core Capabilities</h2>
          <p className="text-white/50 max-w-2xl mx-auto">Comprehensive tools for modern digital forensics and investigation, built for the digital age.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <LiquidGlassCard
                glowIntensity="sm"
                shadowIntensity="md"
                borderRadius="24px"
                blurIntensity="md"
                className="p-8 h-full border-white/5 hover:border-primary/30 transition-all duration-300 group bg-black/20"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-all shadow-lg">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3 text-white group-hover:text-primary transition-colors">{feature.title}</h3>
                <p className="text-white/50 leading-relaxed text-sm">
                  {feature.description}
                </p>
              </LiquidGlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Citizen Use Cases Section */}
      <section className="container mx-auto px-4 py-20 bg-primary/5 rounded-[3rem]">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-white">How Citizens Can Use CyberGuard</h2>
          <p className="text-white/50 max-w-2xl mx-auto">Simple, guided workflows for non-technical users to ensure justice is accessible to everyone.</p>
        </div>
        
        {/* Visual Flow Diagram */}
        <div className="max-w-5xl mx-auto mb-20 relative">
          <div className="hidden lg:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-primary/20 to-transparent -translate-y-1/2 z-0" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
            {[
              { step: "01", title: "Report", icon: <MousePointer2 />, desc: "Report the incident in 5 mins" },
              { step: "02", title: "Track", icon: <Smartphone />, desc: "Get your unique tracking ID" },
              { step: "03", title: "Investigate", icon: <Shield />, desc: "Assigned to an investigator" },
              { step: "04", title: "Resolve", icon: <HelpCircle />, desc: "Case closed with integrity" }
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center text-center group">
                <div className="w-20 h-20 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center mb-6 group-hover:border-primary/50 transition-all relative">
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-lg bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shadow-lg">
                    {item.step}
                  </div>
                  <div className="text-primary w-8 h-8">
                    {item.icon}
                  </div>
                </div>
                <h4 className="text-xl font-bold text-white mb-2">{item.title}</h4>
                <p className="text-white/40 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-8 rounded-3xl bg-black/20 border border-white/5 space-y-4 hover:border-primary/30 transition-colors group">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary/70 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all">
              <MousePointer2 className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white">Easy Reporting</h4>
            <p className="text-white/40 text-sm leading-relaxed">Report financial fraud or harassment in under 5 minutes with our guided form.</p>
          </div>
          <div className="p-8 rounded-3xl bg-black/20 border border-white/5 space-y-4 hover:border-primary/30 transition-colors group">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary/70 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all">
              <Smartphone className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white">Track Anywhere</h4>
            <p className="text-white/40 text-sm leading-relaxed">Check your case status from your phone using your unique tracking ID.</p>
          </div>
          <div className="p-8 rounded-3xl bg-black/20 border border-white/5 space-y-4 hover:border-primary/30 transition-colors group">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary/70 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all">
              <Shield className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white">Secure Evidence</h4>
            <p className="text-white/40 text-sm leading-relaxed">Upload screenshots and documents securely. We ensure they are admissible in court.</p>
          </div>
          <div className="p-8 rounded-3xl bg-black/20 border border-white/5 space-y-4 hover:border-primary/30 transition-colors group">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary/70 flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-all">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white">Expert Guidance</h4>
            <p className="text-white/40 text-sm leading-relaxed">Access our Awareness Portal to learn how to protect yourself from future threats.</p>
          </div>
        </div>
      </section>


      {/* Cybercrime Awareness Portal Call to Action */}
      <section className="container mx-auto py-20">
        <LiquidGlassCard className="p-12 border-white/10 bg-black/40 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-transparent opacity-30" />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/80 text-sm font-bold">
                <Shield className="w-4 h-4 text-primary/60" />
                AWARENESS PORTAL
              </div>
              <h2 className="text-4xl font-bold text-white tracking-tight">Stay One Step Ahead of Cyber Criminals</h2>
              <p className="text-white/70 text-lg leading-relaxed">
                Our dedicated Awareness Portal provides you with the latest information on common cyber threats in Bangladesh, step-by-step security guides, and legal resources.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <Button 
                  size="lg" 
                  className="rounded-full px-8 h-14 text-lg font-bold shadow-xl shadow-primary/10"
                  onClick={() => navigate('/awareness')}
                >
                  Visit Awareness Portal
                </Button>
                <div className="flex -space-x-3 items-center">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-background bg-muted flex items-center justify-center overflow-hidden">
                      <img src={`https://picsum.photos/seed/user${i}/40/40`} alt="User" referrerPolicy="no-referrer" />
                    </div>
                  ))}
                  <span className="pl-6 text-sm text-white/50 font-medium">Joined by 10k+ citizens</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 bg-primary/10 blur-3xl rounded-full opacity-30 animate-pulse" />
              <img 
                src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop" 
                alt="Awareness" 
                className="rounded-2xl shadow-2xl relative z-10 border border-white/10 grayscale-[0.2] group-hover:grayscale-0 transition-all duration-500"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </LiquidGlassCard>
      </section>

      {/* Impact Section */}
      <section className="bg-white/5 rounded-[3rem] p-12 md:p-20 border border-white/5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl font-bold mb-8 text-white">Transforming Cybercrime Response</h2>
            <div className="space-y-8">
              <div className="flex gap-5">
                <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold shadow-lg shadow-primary/20">1</div>
                <div>
                  <h4 className="font-bold text-white mb-1 text-lg">For Citizens</h4>
                  <p className="text-white/50">Simplified reporting with guided workflows and 24/7 accessibility from any device.</p>
                </div>
              </div>
              <div className="flex gap-5">
                <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold shadow-lg shadow-primary/20">2</div>
                <div>
                  <h4 className="font-bold text-white mb-1 text-lg">For Investigators</h4>
                  <p className="text-white/50">50% faster case assignment and centralized evidence access with AI-assisted analysis.</p>
                </div>
              </div>
              <div className="flex gap-5">
                <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold shadow-lg shadow-primary/20">3</div>
                <div>
                  <h4 className="font-bold text-white mb-1 text-lg">For Legal System</h4>
                  <p className="text-white/50">Admissible digital evidence with 100% integrity verification and immutable audit trails.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="p-8 bg-black/20 rounded-3xl border border-white/5 text-center space-y-2">
              <p className="text-5xl font-bold text-primary">90%</p>
              <p className="text-xs font-bold text-white/30 uppercase tracking-widest">Reduction in Misrouting</p>
            </div>
            <div className="p-8 bg-black/20 rounded-3xl border border-white/5 text-center space-y-2">
              <p className="text-5xl font-bold text-primary">100%</p>
              <p className="text-xs font-bold text-white/30 uppercase tracking-widest">Evidence Integrity</p>
            </div>
            <div className="p-8 bg-black/20 rounded-3xl border border-white/5 text-center space-y-2">
              <p className="text-5xl font-bold text-primary">&lt;5s</p>
              <p className="text-xs font-bold text-white/30 uppercase tracking-widest">Response Time</p>
            </div>
            <div className="p-8 bg-black/20 rounded-3xl border border-white/5 text-center space-y-2">
              <p className="text-5xl font-bold text-primary">0%</p>
              <p className="text-xs font-bold text-white/30 uppercase tracking-widest">Tampering Risk</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
