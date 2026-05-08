import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

interface ParallelogramButtonProps {
  to?: string;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary';
  type?: 'button' | 'submit';
  disabled?: boolean;
  loading?: boolean;
}

export default function ParallelogramButton({ 
  to, 
  onClick, 
  children, 
  className, 
  variant = 'primary',
  type = 'button',
  disabled = false,
  loading = false
}: ParallelogramButtonProps) {
  const bgColor = variant === 'primary' ? 'fill-brand-accent' : 'fill-brand-brown';
  const textBg = variant === 'primary' ? 'bg-brand-accent' : 'bg-brand-brown';
  const textColor = variant === 'primary' ? 'text-white' : 'text-brand-cream';

  const content = (
    <div className={`h-[44px] flex ${textColor} group cursor-pointer ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
      <svg className={`h-full ${bgColor} transition-colors duration-300`} viewBox="0 0 34 209" preserveAspectRatio="none">
        <path d="M34 209H0L34 0V209Z" />
      </svg>
      <div className={`px-6 ${textBg} flex items-center font-heading text-lg tracking-widest uppercase -mx-[1px] transition-colors duration-300`}>
        {loading ? (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Processing
          </div>
        ) : children}
      </div>
      <svg className={`h-full ${bgColor} transition-colors duration-300`} viewBox="0 0 34 209" preserveAspectRatio="none">
        <path d="M0 0H34L0 209V0Z" />
      </svg>
    </div>
  );

  if (to && !disabled) {
    return <Link to={to}>{content}</Link>;
  }

  return (
    <button 
      type={type} 
      onClick={onClick} 
      disabled={disabled || loading}
      className="appearance-none border-none bg-transparent p-0 w-full"
    >
      {content}
    </button>
  );
}
