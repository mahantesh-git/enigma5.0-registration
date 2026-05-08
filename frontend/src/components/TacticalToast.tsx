import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  id: string;
  type: ToastType;
  message: string;
  details?: string;
  onClose: (id: string) => void;
}

export function TacticalToast({ id, type, message, details, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => onClose(id), 5000);
    return () => clearTimeout(timer);
  }, [id, onClose]);

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-green-400" />,
    error: <AlertCircle className="w-5 h-5 text-red-400" />,
    info: <Info className="w-5 h-5 text-blue-400" />
  };

  const borders = {
    success: 'border-green-500/50',
    error: 'border-red-500/50',
    info: 'border-blue-500/50'
  };

  return (
    <motion.div
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 100, opacity: 0 }}
      className={`min-w-[320px] max-w-[400px] bg-brand-base/95 border-r-4 ${borders[type]} p-5 shadow-2xl backdrop-blur-xl flex gap-4 relative group`}
    >
      <div className="flex-shrink-0 pt-1">
        {icons[type]}
      </div>
      <div className="flex-1">
        <h5 className="text-[10px] font-black uppercase tracking-[0.2em] mb-1 opacity-50">Intelligence Alert</h5>
        <p className="text-xs font-bold text-brand-cream leading-relaxed uppercase tracking-tight">{message}</p>
        {details && (
          <p className="text-[9px] mt-2 text-brand-muted font-mono opacity-60 leading-normal">{details}</p>
        )}
      </div>
      <button 
        onClick={() => onClose(id)}
        className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 right-2 text-brand-muted hover:text-brand-cream"
      >
        <X className="w-3 h-3" />
      </button>
      
      {/* Tactical scanning line animation */}
      <motion.div 
        className="absolute top-0 left-0 w-full h-[1px] bg-white/10"
        animate={{ top: ['0%', '100%', '0%'] }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      />
    </motion.div>
  );
}
