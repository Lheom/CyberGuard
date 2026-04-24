import React, { useState } from 'react';
import { LiquidGlassCard } from '@/components/ui/liquid-glass';
import { cn } from '@/lib/utils';
import { 
  Bell, 
  Search, 
  Shield, 
  FileText, 
  Users, 
  Settings, 
  Home,
  Activity,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Menu
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

import { auth } from '../firebase';
import { LogOut } from 'lucide-react';

interface SidebarMenuProps {
  className?: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

const SidebarMenu: React.FC<SidebarMenuProps> = ({ className, isCollapsed = false, onToggleCollapse }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, user } = useAuth();

  const handleLogout = async () => {
    try {
      await auth.signOut();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Dynamic background images based on route
  const getBackgroundImage = () => {
    if (location.pathname === '/') {
      return 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop'; // Cyber security tech
    }
    if (location.pathname.startsWith('/case/')) {
      return 'https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=2070&auto=format&fit=crop'; // Data analysis
    }
    if (location.pathname === '/dashboard') {
      return 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop'; // Global network
    }
    if (location.pathname === '/awareness') {
      return 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=2068&auto=format&fit=crop'; // Server room
    }
    return 'https://images.unsplash.com/photo-1510511459019-5dee667ffb97?q=80&w=2070&auto=format&fit=crop';
  };

  const menuItems = user ? [
    { id: 'home', label: 'Home', icon: Home, path: '/' },
    { id: 'dashboard', label: 'Dashboard', icon: Activity, path: '/dashboard' },
    { id: 'awareness', label: 'Awareness', icon: Shield, path: '/awareness' },
    { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
  ] : [
    { id: 'home', label: 'Home', icon: Home, path: '/' },
    { id: 'awareness', label: 'Awareness', icon: Shield, path: '/awareness' },
  ];

  return (
    <div
      className={cn(
        'flex h-full transition-all duration-300 relative overflow-hidden',
        isCollapsed ? 'w-[80px]' : 'w-full',
        className
      )}
    >
      {/* Background with Overlay */}
      <div 
        className="absolute inset-0 z-0 transition-all duration-1000"
        style={{
          background: `linear-gradient(rgba(15, 23, 42, 0.9), rgba(15, 23, 42, 0.9)), url("${getBackgroundImage()}") center / cover no-repeat`,
        }}
      />

      <div className={cn("p-6 w-full relative z-10 flex flex-col", isCollapsed ? "items-center px-2" : "")}>
        <div className={cn("flex items-center mb-12", isCollapsed ? "justify-center" : "gap-3 px-2 justify-between")}>
          <button onClick={() => navigate('/')} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center backdrop-blur-md border border-primary/30 shrink-0">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            {!isCollapsed && <span className="text-xl font-bold text-white tracking-tight truncate">CyberGuard</span>}
          </button>
          
          {onToggleCollapse && !isCollapsed && (
            <button onClick={onToggleCollapse} className="text-white/50 hover:text-white transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
        </div>

        {onToggleCollapse && isCollapsed && (
          <button onClick={onToggleCollapse} className="mb-8 text-white/50 hover:text-white transition-colors">
            <Menu className="w-6 h-6" />
          </button>
        )}

        <nav className="space-y-2 w-full relative z-30 flex-1">
          {profile && profile.role === 'citizen' && (
            <div className="mb-6">
              <button
                onClick={() => navigate('/dashboard?new_case=true')}
                title={isCollapsed ? "Report New Case" : undefined}
                className={cn(
                  "w-full flex items-center justify-center font-bold text-white bg-primary transition-all duration-200 shadow-[0_0_0_0_rgba(14,165,160,0)] hover:shadow-[0_0_0_4px_rgba(14,165,160,0.2)] active:scale-[0.97]",
                  isCollapsed ? "p-3 rounded-xl" : "gap-2 px-4 py-3 rounded-xl"
                )}
              >
                <div className={cn("flex items-center justify-center", isCollapsed ? "" : "w-5 h-5")}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                </div>
                {!isCollapsed && <span>Report Active Case</span>}
              </button>
            </div>
          )}

          {menuItems.map((item) => {
            const isActive = location.pathname === item.path || (item.id === 'home' && location.pathname === '/');
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                title={isCollapsed ? item.label : undefined}
                className={cn(
                  "w-full flex items-center font-medium transition-all duration-200 group relative",
                  isCollapsed ? "justify-center p-3 rounded-xl" : "gap-3 px-4 py-3.5 rounded-r-xl",
                  isActive 
                    ? "bg-primary/10 text-primary border-l-4 border-primary rounded-l-none" 
                    : "text-sub hover:bg-white/5 hover:text-foreground rounded-xl"
                )}
              >
                <Icon className={cn(
                  "w-5 h-5 transition-transform duration-200 shrink-0",
                  isActive ? "scale-110" : "group-hover:scale-110"
                )} />
                {!isCollapsed && <span className="text-sm truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {profile && (
          <div className={cn("mt-auto pt-8 border-t border-white/5", isCollapsed ? "space-y-4" : "space-y-5")}>
            <button 
              onClick={() => navigate('/dashboard')}
              className={cn("flex items-center hover:bg-white/5 rounded-xl transition-colors text-left", isCollapsed ? "justify-center p-2" : "gap-3 px-2 py-2")}
            >
              <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                {profile.displayName?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
              </div>
              {!isCollapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-bold text-white truncate">{profile.displayName}</span>
                  <span className="text-[10px] text-white/40 uppercase tracking-wider font-bold">{profile.role}</span>
                </div>
              )}
            </button>
            <button
              onClick={handleLogout}
              title={isCollapsed ? "Sign Out" : undefined}
              className={cn(
                "w-full flex items-center rounded-xl text-white/40 hover:bg-red-500/10 hover:text-red-400 transition-all text-xs font-bold group border border-transparent hover:border-red-500/20",
                isCollapsed ? "justify-center p-3" : "gap-3 px-4 py-3"
              )}
            >
              <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform shrink-0" />
              {!isCollapsed && <span>Sign Out</span>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SidebarMenu;
