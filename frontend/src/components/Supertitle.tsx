import React from 'react';

interface SupertitleProps {
  label: string;
  className?: string;
}

export default function Supertitle({ label, className }: SupertitleProps) {
  return (
    <div className={`supertitle ${className}`}>
      <span className="supertitle-tag">
        {label}
      </span>
      <div className="supertitle-bar-1" />
      <div className="supertitle-bar-2" />
    </div>
  );
}
