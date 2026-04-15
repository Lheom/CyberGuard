import React from 'react';
import CybercrimeAwareness from '../components/CybercrimeAwareness';
import { motion } from 'motion/react';
import { Shield, Info, BookOpen, ShieldCheck } from 'lucide-react';
import { LiquidGlassCard } from '@/components/ui/liquid-glass';

const AwarenessPortal: React.FC = () => {
  return (
    <div className="space-y-12 pb-20">
      {/* Hero Section */}
      <section className="relative h-[400px] rounded-[2rem] overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=2070&auto=format&fit=crop" 
            alt="Cyber Security Awareness"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        </div>
        
        <div className="relative z-10 text-center px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 border border-primary/30 text-primary text-sm font-bold mb-6"
          >
            <Shield className="w-4 h-4" />
            CITIZEN PROTECTION
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl font-bold text-white mb-6 tracking-tight"
          >
            Cyber Awareness Portal
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-white/70 max-w-2xl mx-auto"
          >
            Empowering the citizens of Bangladesh with knowledge and tools to stay safe in the digital world.
          </motion.p>
        </div>
      </section>

      {/* Quick Actions / Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <LiquidGlassCard className="p-8 border-white/5 bg-black/20">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-6">
            <Info className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Stay Informed</h3>
          <p className="text-white/40 text-sm leading-relaxed">Learn about the latest tactics used by cyber criminals in Bangladesh.</p>
        </LiquidGlassCard>
        
        <LiquidGlassCard className="p-8 border-white/5 bg-black/20">
          <div className="w-12 h-12 rounded-xl bg-green-500/10 text-green-400 flex items-center justify-center mb-6">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Protect Yourself</h3>
          <p className="text-white/40 text-sm leading-relaxed">Step-by-step guides on securing your social media and financial accounts.</p>
        </LiquidGlassCard>

        <LiquidGlassCard className="p-8 border-white/5 bg-black/20">
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center mb-6">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Legal Rights</h3>
          <p className="text-white/40 text-sm leading-relaxed">Understand your rights under the Cyber Security Act 2023.</p>
        </LiquidGlassCard>
      </div>

      {/* Main Content Component */}
      <CybercrimeAwareness />
    </div>
  );
};

export default AwarenessPortal;
