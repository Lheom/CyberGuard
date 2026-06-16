import React from 'react';
import { Shield, Mail, Phone, Facebook, Twitter, Linkedin, Github } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

import { AuthModal } from './AuthModal';

const Footer: React.FC = () => {
  const { user } = useAuth();
  return (
    <footer className="bg-black/20 border-t border-white/5 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand Section */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">CyberGuard</span>
            </div>
            <p className="text-white/50 leading-relaxed text-sm">
              Bangladesh's unified digital forensics and cybercrime response platform. Protecting citizens and empowering investigators.
            </p>
            <div className="flex gap-4">
              <a href="#" className="p-2 rounded-xl bg-white/5 hover:bg-primary hover:text-primary-foreground transition-all border border-white/5">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-xl bg-white/5 hover:bg-primary hover:text-primary-foreground transition-all border border-white/5">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-xl bg-white/5 hover:bg-primary hover:text-primary-foreground transition-all border border-white/5">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-xl bg-white/5 hover:bg-primary hover:text-primary-foreground transition-all border border-white/5">
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold mb-6 text-white">Quick Links</h4>
            <ul className="space-y-4 text-white/50 text-sm">
              <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link to="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link></li>
              <li>
                {user ? (
                  <Link to="/dashboard?new_case=true" className="hover:text-primary transition-colors">Report Crime</Link>
                ) : (
                  <AuthModal defaultMode="signup" trigger={<button className="hover:text-primary transition-colors">Report Crime</button>} />
                )}
              </li>
              <li>
                {user ? (
                  <Link to="/dashboard" className="hover:text-primary transition-colors">Track Status</Link>
                ) : (
                  <AuthModal defaultMode="login" trigger={<button className="hover:text-primary transition-colors">Track Status</button>} />
                )}
              </li>
              <li><Link to="/awareness" className="hover:text-primary transition-colors">Awareness Portal</Link></li>
              <li>
                <Link to="/project-report" className="hover:text-primary transition-colors flex items-center gap-1">
                  <span className="inline-block w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
                  Academic Project Report (10 Marks)
                </Link>
              </li>
            </ul>
          </div>

          {/* Agencies */}
          <div>
            <h4 className="font-bold mb-6 text-white">Partner Agencies</h4>
            <ul className="space-y-4 text-white/50 text-sm">
              <li><a href="https://cid.police.gov.bd/" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">Bangladesh Police (CID)</a></li>
              <li><a href="http://www.btrc.gov.bd/" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">BTRC</a></li>
              <li><a href="https://dmp.gov.bd/" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">DMP Cyber Crime Unit</a></li>
              <li><a href="https://ictd.gov.bd/" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">ICT Division</a></li>
              <li><a href="https://csa.gov.bd/" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">Cyber Security Agency</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-bold mb-6 text-white">Contact Us</h4>
            <ul className="space-y-4 text-white/50 text-sm">
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <span>+880 (0) 123-456-7890 (Dummy)</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-primary shrink-0" />
                <span>dummy-support@example.com</span>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="mb-8 bg-white/5" />

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-white/30">
          <p>© {new Date().getFullYear()} CyberGuard Bangladesh. All rights reserved.</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-primary transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
