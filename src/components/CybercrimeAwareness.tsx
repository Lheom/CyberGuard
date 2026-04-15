import React from 'react';
import { 
  HelpCircle, 
  BookOpen, 
  AlertTriangle, 
  ShieldCheck, 
  ChevronRight,
  MessageSquare,
  Smartphone,
  UserX,
  Globe
} from 'lucide-react';
import { LiquidGlassCard } from '@/components/ui/liquid-glass';
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const CybercrimeAwareness: React.FC = () => {
  const faqs = [
    {
      question: "How do I report a hacked Facebook account?",
      answer: "Immediately visit facebook.com/hacked. If you can't access your email, use the 'Identify' feature. Simultaneously, file a report here on CyberGuard to involve the CID Cyber Police Centre."
    },
    {
      question: "What should I do if I'm a victim of bKash/Nagad fraud?",
      answer: "1. Call the MFS provider hotline (16247 for bKash) to block your account. 2. Collect the transaction ID and mobile number. 3. File a GD at your local police station and report it on CyberGuard."
    },
    {
      question: "Is online harassment a punishable offense in Bangladesh?",
      answer: "Yes, under the Cyber Security Act 2023, online harassment, cyberbullying, and defamation are serious offenses punishable by imprisonment and fines."
    }
  ];

  const commonCrimes = [
    {
      title: "MFS Fraud",
      icon: <Smartphone className="w-5 h-5" />,
      description: "Fraudsters posing as agents to steal OTPs/PINs.",
      fix: "Never share your PIN/OTP. Official agents will never ask for them."
    },
    {
      title: "Identity Theft",
      icon: <UserX className="w-5 h-5" />,
      description: "Fake profiles using your photos and information.",
      fix: "Report the profile on the platform and file a CyberGuard report."
    },
    {
      title: "Phishing",
      icon: <Globe className="w-5 h-5" />,
      description: "Fake websites designed to steal login credentials.",
      fix: "Always check the URL. Use two-factor authentication (2FA)."
    }
  ];

  return (
    <section className="container mx-auto py-20 px-4">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold mb-4 text-white">Cybercrime Awareness Portal</h2>
        <p className="text-white/50 max-w-2xl mx-auto">
          Stay informed about the latest cyber threats in Bangladesh and learn how to protect yourself and your digital assets.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* FAQs and How-To's */}
        <div className="space-y-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-white/5 text-primary/70 border border-white/10">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-white">Frequently Asked Questions</h3>
          </div>
          
          <Accordion className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border-white/5">
                <AccordionTrigger className="text-left text-white/80 hover:no-underline hover:text-primary transition-colors py-4">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-white/50 leading-relaxed pb-4">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div className="pt-8">
            <LiquidGlassCard className="p-8 border-white/10 bg-white/5">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-primary/5 text-primary/60 border border-white/10">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold mb-2 text-white">Pro Tip: Enable 2FA</h4>
                  <p className="text-sm text-white/50 leading-relaxed">
                    99% of account hacks can be prevented by enabling Two-Factor Authentication (2FA) on your social media and email accounts.
                  </p>
                </div>
              </div>
            </LiquidGlassCard>
          </div>
        </div>

        {/* Common Crimes and Fixes */}
        <div className="space-y-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-white/5 text-primary/70 border border-white/10">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-white">Common Threats & Fixes</h3>
          </div>

          <div className="grid gap-4">
            {commonCrimes.map((crime, index) => (
              <LiquidGlassCard key={index} className="p-6 border-white/5 bg-black/20 hover:border-white/20 transition-all">
                <div className="flex gap-5">
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-primary/60 shrink-0 border border-white/5">
                    {crime.icon}
                  </div>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-bold text-white">{crime.title}</h4>
                      <p className="text-sm text-white/40">{crime.description}</p>
                    </div>
                    <div className="flex items-start gap-2 p-4 rounded-2xl bg-black/20 border border-white/5 text-xs">
                      <span className="font-bold text-primary/60 shrink-0">FIX:</span>
                      <span className="text-white/70 leading-relaxed">{crime.fix}</span>
                    </div>
                  </div>
                </div>
              </LiquidGlassCard>
            ))}
          </div>

          <div className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md">
            <div className="flex items-center gap-2 text-primary/80 mb-4">
              <BookOpen className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-widest">Latest Security Update</span>
            </div>
            <p className="text-sm leading-relaxed text-white/70">
              <strong className="text-primary/60">Alert:</strong> A new wave of "Job Offer" scams via WhatsApp is targeting students in Dhaka and Chittagong. Do not click on suspicious links or provide personal details.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CybercrimeAwareness;
