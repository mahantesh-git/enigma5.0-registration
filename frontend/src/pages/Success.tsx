import { motion } from 'motion/react';
import { useLocation, Navigate } from 'react-router-dom';
import { PartyPopper, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import Toast from '../components/Toast';
import ParallelogramButton from '../components/ParallelogramButton';
import Supertitle from '../components/Supertitle';

export default function Success() {
  const location = useLocation();
  const { eventName, teamName } = location.state || {};
  const [showToast, setShowToast] = useState(true);

  if (!eventName || !teamName) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="pt-24 sm:pt-32 md:pt-40 pb-24 min-h-screen flex items-center justify-center bg-brand-base">
      <Toast 
        message="You have registered successfully. Please check your respective email." 
        isVisible={showToast} 
        onClose={() => setShowToast(false)} 
      />
      <div className="w-full max-w-7xl px-4 sm:px-8 mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-brand-brown border border-brand-brown-mid p-6 sm:p-10 md:p-16 text-center shadow-2xl relative overflow-hidden"
        >
          {/* Background Glow */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-accent/5 blur-[80px] -z-10" />
          
          <div className="w-16 h-16 md:w-24 md:h-24 bg-brand-accent flex items-center justify-center mx-auto mb-8 md:mb-12">
            <PartyPopper className="w-8 h-8 md:w-12 md:h-12 text-white" />
          </div>
          
          <Supertitle label="Transmission Successful" className="mb-4 md:mb-8 justify-center" />
          <h1 className="is-h1 mb-4 md:mb-6">Registration <span className="text-brand-accent">Confirmed</span></h1>
          <p className="text-base md:text-xl text-brand-muted mb-8 md:mb-12 leading-relaxed">
            You have registered successfully. Please check your respective email for the official confirmation and event credentials.
          </p>
          
          <div className="space-y-4 md:space-y-6 mb-10 md:mb-16">
            <div className="p-4 md:p-8 bg-brand-base border border-brand-brown-mid flex items-center gap-4 md:gap-6 text-left group">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-brand-brown flex items-center justify-center shrink-0 border border-brand-accent/20 group-hover:border-brand-accent transition-colors">
                <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-brand-accent" />
              </div>
              <div>
                <p className="text-[8px] md:text-[10px] font-bold text-brand-muted uppercase tracking-[0.3em] mb-1">Status</p>
                <p className="text-xs md:text-sm font-bold text-brand-cream uppercase tracking-widest">Confirmation Sent to Team {teamName}</p>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center">
            <ParallelogramButton to="/" variant="secondary">
              Return to Home
            </ParallelogramButton>
            <ParallelogramButton to="/events" variant="secondary">
              Return to Events
            </ParallelogramButton>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
