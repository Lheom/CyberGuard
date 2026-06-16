import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, ShieldAlert, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

interface Message {
  role: 'user' | 'model';
  text: string;
  isEscalation?: boolean;
}

export const CyberSaathiBot: React.FC = () => {
  const { user, profile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: 'আসসালামু আলাইকুম! আমি সাইবারসাথী (CyberSaathi) AI। সাইবার অপরাধ প্রতিরোধ ও সুরক্ষায় আমি আপনাকে বাংলায় বা ইংরেজিতে তথ্য দিয়ে সাহায্য করতে পারি।\n\nHello! I am CyberSaathi AI, your bilingual companion. Ask me any questions about cybercrime in Bangladesh, safety guidance, or reporting procedures!'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const detectEmergencyAndEscalate = async (text: string) => {
    const lower = text.toLowerCase();
    const emergencyKeywords = [
      'suicide', 'self harm', 'kill myself', 'threaten murder', 'threatened to murder', 
      'gobliz', 'rape', 'sextortion', 'blackmail', 'leaked photos', 'leaked nudes', 
      'cyberterrorism', 'extremist', 'kill me', 'atm hack', 'bank fraud', 'ransomware',
      'আত্মহত্যা', 'যৌন হয়রানি', 'ব্ল্যাকমেইল', 'হুমকি'
    ];

    const hasMatch = emergencyKeywords.some(kw => lower.includes(kw));
    if (hasMatch) {
      try {
        await addDoc(collection(db, 'escalationFlags'), {
          caseId: null,
          flaggedBy: user?.uid || 'anonymous_visitor',
          flaggedReason: `CyberSaathi dynamic query flag: "${text.substring(0, 100)}"`,
          timestamp: serverTimestamp(),
          flaggedInput: text
        });
        return true;
      } catch (err) {
        console.error('Failed to log escalation event:', err);
      }
    }
    return false;
  };

  const handleSendMessage = async (textToSend?: string) => {
    const rawText = textToSend || inputText;
    if (!rawText.trim()) return;

    if (!textToSend) setInputText('');

    const newMsg: Message = { role: 'user', text: rawText };
    setMessages(prev => [...prev, newMsg]);
    setLoading(true);

    // Dynamic emergency detection
    const isEscalation = await detectEmergencyAndEscalate(rawText);
    if (isEscalation) {
      toast.info('Emergency detected. National support hotlines displayed.');
    }

    try {
      // API call
      const response = await fetch('/api/chat-saathi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, newMsg].map(m => ({
            role: m.role,
            text: m.text
          }))
        })
      });

      if (!response.ok) {
        throw new Error('Faced communication issue');
      }

      const data = await response.json();
      let botResponse = data.text || 'দুঃখিত, কোনো উত্তর পাওয়া যায়নি। Please try again later.';

      // Ensure emergency helplines are prominently displayable if any escalation keyword was hit
      if (isEscalation) {
        botResponse += `\n\n⚠️ **জরুরি সহায়তা হেল্পলাইনসমূহ / Emergency Helplines:**\n📞 **999** - National Emergency/জাতীয় জরুরি সেবা\n📞 **01730-336622** - Police Women & Children Support (PCSWC)\n📞 **10921** - National Child/Women Helpline`;
      }

      setMessages(prev => [...prev, { role: 'model', text: botResponse, isEscalation }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'model',
        text: 'দুঃখিত, প্রযুক্তিগত সমস্যার কারণে আপনার অনুরোধটি সাড়াদান সম্ভব হচ্ছে না। Please verify connection and retry.'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const executeFaq = (faqText: string) => {
    handleSendMessage(faqText);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Chat Trigger button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-xl hover:bg-teal-600 hover:scale-[1.05] active:scale-95 transition-all outline-none border border-slate-700/50"
      >
        {isOpen ? <X className="w-6 h-6 animate-fadeIn" /> : <MessageSquare className="w-6 h-6 animate-fadeIn" />}
      </button>

      {/* Chat Drawer UI */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 220 }}
            className="absolute bottom-20 right-0 w-[420px] max-w-[calc(100vw-3rem)] h-[620px] bg-slate-50 border border-slate-200 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col font-sans"
          >
            {/* Header */}
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-teal-500/20 flex items-center justify-center border border-teal-500/30 text-teal-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-slate-100">CyberSaathi (সাইবারসাথী)</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-slate-400 capitalize">Bilingual AI Guard</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Messages Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-5 rounded-[1.8rem] max-w-[85%] text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-slate-900 text-slate-100 rounded-tr-sm'
                      : m.isEscalation
                        ? 'bg-rose-50 border border-rose-200 text-rose-950 rounded-tl-sm shadow-sm'
                        : 'bg-white border border-slate-200/50 text-slate-800 rounded-tl-sm shadow-sm'
                  }`}>
                    {m.isEscalation && (
                      <div className="flex items-center gap-1.5 text-rose-700 font-extrabold text-xs uppercase tracking-wider mb-2">
                        <ShieldAlert className="w-4 h-4" /> HELPLINES ACTIVATED
                      </div>
                    )}
                    <p className="whitespace-pre-line font-medium">{m.text}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="p-5 bg-white border border-slate-150 rounded-[1.8rem] rounded-tl-sm text-xs font-semibold text-slate-400 flex items-center gap-2 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span>সাইবারসাথী ভাবছে...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick action FAQ Recommendations */}
            <div className="px-6 py-3 bg-white/50 border-t border-slate-100 flex gap-2 overflow-x-auto scrollbar-hide shrink-0">
              {[
                { title: 'Facebook Hack', text: 'My Facebook account has been compromised, what should I do?' },
                { title: 'bkash Scam', text: 'I lost money on bkash through a fake officer. How do I recover it?' },
                { title: 'Blackmailed', text: 'Someone is blackmailing me with edited photos. Help!' },
                { title: 'Safety checklist', text: 'Provide a general account security safety checklist' }
              ].map((faq, i) => (
                <button
                  key={i}
                  disabled={loading}
                  onClick={() => executeFaq(faq.text)}
                  className="px-4 py-2 border border-slate-200 bg-white hover:border-teal-500 hover:text-teal-600 rounded-2xl text-[11px] font-black uppercase tracking-tight transition-all shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {faq.title}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="p-4 bg-white border-t border-slate-200 flex items-center gap-3">
              <input
                type="text"
                value={inputText}
                disabled={loading}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSendMessage();
                }}
                placeholder="Ask CyberSaathi anything..."
                className="flex-1 px-5 h-12 text-sm bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-teal-500/20 focus:bg-white transition-all font-medium"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={loading || !inputText.trim()}
                className="w-12 h-12 bg-slate-900 hover:bg-teal-600 disabled:opacity-50 rounded-2xl text-white flex items-center justify-center shadow-lg transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
