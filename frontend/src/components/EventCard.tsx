import React from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ParallelogramButton from './ParallelogramButton';

interface EventCardProps {
  key?: string | number;
  id: string;
  name: string;
  description: string;
  image: string;
  category?: string;
  compact?: boolean;
}

export default function EventCard({ id, name, description, image, category, compact = false }: EventCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseX = useSpring(x, { stiffness: 500, damping: 20 });
  const mouseY = useSpring(y, { stiffness: 500, damping: 20 });

  const translateX = useTransform(mouseX, [-0.5, 0.5], ["-10%", "10%"]);
  const translateY = useTransform(mouseY, [-0.5, 0.5], ["-10%", "10%"]);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseXRelative = event.clientX - rect.left;
    const mouseYRelative = event.clientY - rect.top;
    
    x.set((mouseXRelative / width) - 0.5);
    y.set((mouseYRelative / height) - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative bg-brand-brown border border-brand-brown-mid transition-colors hover:border-brand-accent/50"
    >
      {/* Parallelogram Cap Overlay */}
      <div className="absolute top-0 right-0 w-24 h-24 pointer-events-none z-10">
        <svg className="w-full h-full fill-brand-accent opacity-0 group-hover:opacity-100 transition-opacity duration-500" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M100 0L0 0L100 100V0Z" />
        </svg>
      </div>

      {!compact && (
        <div className="relative h-64 overflow-hidden">
          <motion.img
            src={image}
            alt={name}
            style={{
              x: translateX,
              y: translateY,
              scale: 1.2
            }}
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-brown via-transparent to-transparent" />
          
          {category && (
            <div className="absolute top-6 left-6 z-20">
              <span className="px-3 py-1 bg-brand-accent text-white text-[10px] font-bold uppercase tracking-[0.2em]">
                {category}
              </span>
            </div>
          )}
        </div>
      )}
      
      <div className="p-8">
        <h3 className="is-h3 mb-4 text-brand-cream group-hover:text-brand-accent transition-colors">
          {name}
        </h3>
        <p className="text-brand-muted text-sm mb-8 line-clamp-3 leading-relaxed">
          {description}
        </p>
        
        <ParallelogramButton to={`/event/${id}`} className="w-full">
          View Details
        </ParallelogramButton>
      </div>

      {/* Decorative Bar */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-brand-brown-mid group-hover:bg-brand-accent transition-colors" />
    </motion.div>
  );
}
