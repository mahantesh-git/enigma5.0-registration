import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, X } from 'lucide-react';
import { useEffect } from 'react';

interface ToastProps {
  message: string;
  isVisible: boolean;
  onClose: () => void;
}

export default function Toast({ message, isVisible, onClose }: ToastProps) {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onClose, 5000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 50 }}
          className="fixed bottom-12 right-12 z-[100] flex items-center gap-6 bg-brand-brown border border-brand-brown-mid p-6 shadow-2xl min-w-[350px]"
        >
          <div className="w-12 h-12 bg-brand-accent flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6 text-white" />
          </div>
          <div className="flex-grow">
            <p className="text-[10px] font-bold text-brand-muted uppercase tracking-[0.3em] mb-1">System Alert</p>
            <p className="text-sm font-bold text-brand-cream uppercase tracking-widest leading-relaxed">{message}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-brand-base transition-colors"
          >
            <X className="w-4 h-4 text-brand-muted" />
          </button>
          <motion.div 
            initial={{ width: "100%" }}
            animate={{ width: "0%" }}
            transition={{ duration: 5, ease: "linear" }}
            className="absolute bottom-0 left-0 h-1 bg-brand-accent"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
