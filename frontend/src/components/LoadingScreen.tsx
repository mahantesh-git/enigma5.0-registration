import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Shield, Cpu, Search, Terminal } from 'lucide-react';

export default function LoadingScreen() {
  const [isVisible, setIsVisible] = useState(true);
  const [iconIndex, setIconIndex] = useState(0);
  const icons = [Shield, Cpu, Search, Terminal, Sparkles];

  useEffect(() => {
    const iconInterval = setInterval(() => {
      setIconIndex((prev) => (prev + 1) % icons.length);
    }, 400);

    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 3000);

    return () => {
      clearInterval(iconInterval);
      clearTimeout(timer);
    };
  }, []);

  const Icon = icons[iconIndex];

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] bg-brand-base flex items-center justify-center overflow-hidden"
        >
          {/* 144 Grid Blocks */}
          <div className="absolute inset-0 grid grid-cols-12 grid-rows-12">
            {Array.from({ length: 144 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 1 }}
                exit={{ 
                  opacity: 0,
                  scale: 0.8,
                  transition: { 
                    delay: Math.random() * 0.5,
                    duration: 0.4 
                  } 
                }}
                className="bg-brand-brown border-[0.5px] border-brand-base/20"
              />
            ))}
          </div>

          <div className="relative z-10 flex flex-col items-center">
            <motion.div
              key={iconIndex}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.2, opacity: 0 }}
              className="w-20 h-20 bg-brand-accent flex items-center justify-center mb-8"
            >
              <Icon className="w-10 h-10 text-white" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-center"
            >
              <h2 className="text-3xl font-heading tracking-[0.3em] text-brand-cream">ENIGMA 5.0</h2>
              <p className="text-brand-muted text-[10px] tracking-[0.5em] uppercase mt-2">Showcase your skills</p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
