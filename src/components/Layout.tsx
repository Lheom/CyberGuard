import React from 'react';
import Navbar from './Navbar';
import SidebarMenu from './SidebarMenu';
import Footer from './Footer';
import { useAuth } from '../contexts/AuthContext';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  return (
    <div className="min-h-screen bg-background font-sans antialiased flex overflow-x-hidden">
      {/* Sidebar - Hidden on mobile, fixed on desktop */}
      <aside className="hidden lg:block w-[300px] sticky top-0 h-screen z-40 border-r border-white/5">
        <SidebarMenu className="h-full" />
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className={cn(
          "flex-1 container mx-auto px-4 py-8 lg:px-8",
          isLandingPage && "max-w-none px-0 lg:px-0"
        )}>
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Layout;
