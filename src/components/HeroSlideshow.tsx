import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const slides = [
  {
    image: "https://images.pexels.com/photos/5935792/pexels-photo-5935792.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
    quote: "The longer you snooze, the more data you lose.",
    tag: "Mobile Banking Fraud — bKash / Nagad",
    accentColor: "#0EA5A0",
    badgeLabel: "High Prevalence"
  },
  {
    image: "https://images.pexels.com/photos/5926392/pexels-photo-5926392.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
    quote: "They didn't hack the system. They hacked you.",
    tag: "Phishing Attacks — Email & SMS",
    accentColor: "#EF4444",
    badgeLabel: "Critical Threat"
  },
  {
    image: "https://images.pexels.com/photos/6964169/pexels-photo-6964169.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
    quote: "One message changed everything. Silence only makes it worse.",
    tag: "Social Media Blackmail — Facebook",
    accentColor: "#F97316",
    badgeLabel: "Rising Cases"
  },
  {
    image: "https://images.pexels.com/photos/6963065/pexels-photo-6963065.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1",
    quote: "Your NID in the wrong hands is more dangerous than a weapon.",
    tag: "Identity Theft — NID & Personal Data",
    accentColor: "#22C55E",
    badgeLabel: "Severe Impact"
  }
];

const HeroSlideshow: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    let progressInterval: NodeJS.Timeout;

    if (!isPaused) {
      interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
        setProgress(0);
      }, 5000);

      progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + (100 / (5000 / 100)), 100));
      }, 100);
    }

    return () => {
      clearInterval(interval);
      clearInterval(progressInterval);
    };
  }, [isPaused, currentSlide]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden mb-8 h-[240px] md:h-[280px] bg-card border border-border shadow-lg">
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 right-0 h-1 z-30 bg-black/20">
        <div 
          className="h-full transition-all duration-100 ease-linear"
          style={{ 
            width: `${progress}%`,
            backgroundColor: slides[currentSlide].accentColor
          }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${slides[currentSlide].image})` }}
          />
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
          
          {/* Content */}
          <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-center max-w-2xl z-20">
            <div className="flex items-center gap-2 mb-3">
              <div 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: slides[currentSlide].accentColor }} 
              />
              <span className="text-xs uppercase tracking-widest text-sub font-semibold">
                {slides[currentSlide].tag}
              </span>
            </div>
            
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-4 leading-tight">
              "{slides[currentSlide].quote}"
            </h2>
            
            <div>
              <Badge 
                variant="outline" 
                className="border-none text-white px-3 py-1 text-xs"
                style={{ backgroundColor: `${slides[currentSlide].accentColor}33`, color: slides[currentSlide].accentColor }}
              >
                {slides[currentSlide].badgeLabel}
              </Badge>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Controls */}
      <div className="absolute bottom-4 right-4 z-30 flex items-center gap-4 bg-background/50 backdrop-blur-md px-4 py-2 rounded-full border border-border">
        <div className="flex gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setCurrentSlide(idx);
                setProgress(0);
              }}
              className={cn(
                "w-2 h-2 rounded-full transition-all",
                currentSlide === idx ? "w-4 bg-primary" : "bg-white/20 hover:bg-white/40"
              )}
            />
          ))}
        </div>
        <div className="w-[1px] h-4 bg-white/20" />
        <button 
          onClick={() => setIsPaused(!isPaused)}
          className="text-white/50 hover:text-white transition-colors"
        >
          {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};

export default HeroSlideshow;
