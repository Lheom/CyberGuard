import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface LiquidGlassCardProps {
  children: React.ReactNode;
  className?: string;
  glowIntensity?: 'none' | 'sm' | 'md' | 'lg';
  shadowIntensity?: 'none' | 'sm' | 'md' | 'lg';
  borderRadius?: string;
  blurIntensity?: 'none' | 'sm' | 'md' | 'lg';
  draggable?: boolean;
}

export const LiquidGlassCard: React.FC<LiquidGlassCardProps> = ({
  children,
  className,
  glowIntensity = 'md',
  shadowIntensity = 'md',
  borderRadius = '16px',
  blurIntensity = 'md',
  draggable = false,
}) => {
  const glowStyles = {
    none: '',
    sm: 'shadow-[0_0_15px_rgba(255,255,255,0.1)]',
    md: 'shadow-[0_0_30px_rgba(255,255,255,0.15)]',
    lg: 'shadow-[0_0_50px_rgba(255,255,255,0.2)]',
  };

  const shadowStyles = {
    none: '',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-xl',
  };

  const blurStyles = {
    none: '',
    sm: 'backdrop-blur-sm',
    md: 'backdrop-blur-md',
    lg: 'backdrop-blur-xl',
  };

  const Component = draggable ? motion.div : 'div';

  return (
    <Component
      {...(draggable ? {
        drag: true,
        dragConstraints: { left: 0, right: 0, top: 0, bottom: 0 },
        dragElastic: 0.1,
        whileDrag: { scale: 1.02, zIndex: 50 }
      } : {})}
      className={cn(
        'relative overflow-hidden border border-white/20 bg-white/10 text-white',
        glowStyles[glowIntensity],
        shadowStyles[shadowIntensity],
        blurStyles[blurIntensity],
        className
      )}
      style={{ borderRadius }}
    >
      {/* Glossy overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-black/10 pointer-events-none" />
      
      {/* Liquid highlight effect */}
      <div className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_0%,transparent_70%)] pointer-events-none animate-pulse" />

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </Component>
  );
};
