import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, Menu, X } from 'lucide-react';
import ParallelogramButton from './ParallelogramButton';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    setIsMenuOpen(false);
    if (location.pathname === '/') {
      e.preventDefault();
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      // If not on home page, navigate to home
      navigate(`/#${targetId}`);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-brand-base/80 backdrop-blur-md border-b border-brand-brown/50 py-2">
      <div className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 mx-auto">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-brand-accent flex items-center justify-center transition-transform group-hover:rotate-12">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-lg sm:text-2xl font-heading tracking-[0.2em] text-brand-cream">
              ENIGMA 5.0
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link 
              to="/" 
              onClick={(e) => handleNavClick(e, 'hero')}
              className="text-brand-muted hover:text-brand-cream transition-colors text-xs font-bold uppercase tracking-widest"
            >
              Home
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <ParallelogramButton to="/events" variant="secondary" className="scale-75 sm:scale-90">
              View Events
            </ParallelogramButton>
            
            {/* Mobile Menu Toggle */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-brand-muted hover:text-brand-cream transition-colors"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="md:hidden bg-brand-base border-b border-brand-brown/50 py-8 px-8 space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
          <Link 
            to="/" 
            onClick={(e) => handleNavClick(e, 'hero')}
            className="block text-brand-muted hover:text-brand-cream transition-colors text-sm font-bold uppercase tracking-widest"
          >
            Home
          </Link>
          <Link 
            to="/events" 
            onClick={() => setIsMenuOpen(false)}
            className="block text-brand-muted hover:text-brand-cream transition-colors text-sm font-bold uppercase tracking-widest"
          >
            Events
          </Link>
        </div>
      )}
    </nav>
  );
}
