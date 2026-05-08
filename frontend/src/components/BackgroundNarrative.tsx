import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface BackgroundNarrativeProps {
  opacity?: number;
  gridOpacity?: number;
  className?: string;
  showElements?: boolean;
  triggerElement?: HTMLElement | React.RefObject<HTMLElement> | null;
}

export default function BackgroundNarrative({ 
  opacity = 1, 
  gridOpacity = 0.2, 
  className = "",
  showElements = true,
  triggerElement = null
}: BackgroundNarrativeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const elementsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Get the actual element from RefObject or HTMLElement
    const trigger = triggerElement && 'current' in triggerElement 
      ? triggerElement.current 
      : (triggerElement || containerRef.current);

    if (!trigger || !gridRef.current) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: trigger,
        start: "top bottom",
        end: "bottom top",
        scrub: 1,
      }
    });

    // Refresh ScrollTrigger to ensure correct measurements
    ScrollTrigger.refresh();

    // Grid Animation
    tl.to(gridRef.current, {
      backgroundPosition: "100px 100px",
      rotation: 5,
      scale: 1.1,
      ease: "none"
    }, 0);

    // Elements Animation
    if (elementsRef.current) {
      const elements = elementsRef.current.children;
      Array.from(elements).forEach((el, i) => {
        const element = el as HTMLElement;
        const speed = 1 + (i * 0.2);
        
        tl.to(element, {
          x: (i % 2 === 0 ? 100 : -100) * speed,
          y: (i % 3 === 0 ? -150 : 150) * speed,
          rotation: 360 * (i % 2 === 0 ? 1 : -1),
          opacity: 0.4 + (Math.random() * 0.3),
          ease: "power1.inOut"
        }, 0);
      });
    }

    return () => {
      tl.kill();
    };
  }, [triggerElement]);

  return (
    <div ref={containerRef} className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} style={{ opacity }}>
      {/* Grid */}
      <div 
        ref={gridRef}
        className="absolute inset-[-20%] transition-transform duration-1000"
        style={{ 
          opacity: gridOpacity,
          backgroundImage: 'linear-gradient(#3D2A1A 1px, transparent 1px), linear-gradient(90deg, #3D2A1A 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} 
      />
      
      {showElements && (
        <div ref={elementsRef} className="absolute inset-0">
          {/* Cubes/Blocks */}
          <div className="absolute top-[15%] left-[10%] w-32 h-32 border border-brand-accent/40 bg-brand-brown/20 flex items-center justify-center text-brand-accent/60 font-heading text-6xl select-none shadow-[0_0_30px_rgba(176,72,32,0.1)]">
            01
          </div>
          <div className="absolute top-[65%] right-[5%] w-48 h-48 border border-brand-accent/40 bg-brand-brown/20 flex items-center justify-center text-brand-accent/60 font-heading text-8xl select-none shadow-[0_0_50px_rgba(176,72,32,0.1)]">
            AI
          </div>
          <div className="absolute bottom-[10%] left-[20%] w-24 h-24 border border-brand-accent/40 bg-brand-brown/20 flex items-center justify-center text-brand-accent/60 font-heading text-4xl select-none">
            FB
          </div>
          <div className="absolute top-[5%] right-[15%] w-20 h-20 border border-brand-accent/40 bg-brand-brown/20 flex items-center justify-center text-brand-accent/60 font-heading text-3xl select-none">
            S
          </div>

          {/* Technical Text Snippets */}
          <div className="absolute top-[40%] right-[20%] text-[10px] font-mono text-brand-muted/40 tracking-[0.3em] uppercase leading-relaxed">
            // AI-FB[S] V=3E1+<br/>
            G: 76437 122.99 3RY11
          </div>
          <div className="absolute bottom-[25%] left-[15%] text-[10px] font-mono text-brand-muted/40 tracking-[0.3em] uppercase leading-relaxed">
            W P-3 E*R*G-14IP<br/>
            T: 12.33.44.55
          </div>
          <div className="absolute top-[20%] left-[35%] text-[10px] font-mono text-brand-muted/40 tracking-[0.3em] uppercase leading-relaxed">
            SECTOR: ALPHA-9<br/>
            STATUS: OPERATIONAL
          </div>

          {/* Diagonal Streaks */}
          <div className="absolute top-[25%] left-[-10%] w-[120%] h-[1px] bg-gradient-to-r from-transparent via-brand-accent/30 to-transparent rotate-[-15deg]" />
          <div className="absolute bottom-[35%] left-[-10%] w-[120%] h-[1px] bg-gradient-to-r from-transparent via-brand-accent/30 to-transparent rotate-[-15deg]" />
        </div>
      )}

      {/* Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[radial-gradient(circle_at_center,rgba(176,72,32,0.15)_0%,transparent_70%)]" />
    </div>
  );
}
