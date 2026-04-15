import React from 'react';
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
  BarChart2
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

import { auth } from '../firebase';
import { LogOut } from 'lucide-react';

interface SidebarMenuProps {
  className?: string;
}

const SidebarMenu: React.FC<SidebarMenuProps> = ({ className }) => {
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
    { id: 'awareness', label: 'Awareness', icon: Shield, path: '/awareness' },
    { id: 'dashboard', label: 'Dashboard', icon: Activity, path: '/dashboard' },
  ] : [
    { id: 'home', label: 'Home', icon: Home, path: '/' },
    { id: 'awareness', label: 'Awareness', icon: Shield, path: '/awareness' },
  ];

  return (
    <div
      className={cn(
        'flex w-full h-full transition-all duration-700 relative overflow-hidden',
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

      <div className="p-8 w-full relative z-10 flex flex-col">
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center backdrop-blur-md border border-primary/30">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">CyberGuard</span>
        </div>

        <nav className="space-y-2 w-full relative z-30 flex-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path || (item.id === 'home' && location.pathname === '/');
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium transition-all duration-200 group",
                  isActive 
                    ? "bg-primary text-white shadow-lg shadow-primary/20" 
                    : "text-white/50 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className={cn(
                  "w-5 h-5 transition-transform duration-200",
                  isActive ? "scale-110" : "group-hover:scale-110"
                )} />
                <span className="text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {profile && (
          <div className="mt-auto pt-8 border-t border-white/5 space-y-5">
            <div className="flex items-center gap-3 px-2">
              <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                {profile.displayName?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-bold text-white truncate">{profile.displayName}</span>
                <span className="text-[10px] text-white/40 uppercase tracking-wider font-bold">{profile.role}</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/40 hover:bg-red-500/10 hover:text-red-400 transition-all text-xs font-bold group border border-transparent hover:border-red-500/20"
            >
              <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
              Sign Out
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SidebarMenu;
