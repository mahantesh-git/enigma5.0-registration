import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  targetDate: string;
}

export default function CountdownTimer({ targetDate }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(targetDate) - +new Date();
      
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
          isExpired: false
        });
      } else {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: true
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (timeLeft.isExpired) {
    return (
      <div className="p-4 bg-brand-accent/10 border border-brand-accent/20 text-brand-accent text-xs font-bold uppercase tracking-widest text-center">
        Event has started
      </div>
    );
  }

  const items = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Mins', value: timeLeft.minutes },
    { label: 'Secs', value: timeLeft.seconds },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-brand-accent">
        <Clock className="w-4 h-4" />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Time Remaining</span>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {items.map((item, i) => (
          <div key={i} className="flex flex-col items-center p-4 bg-brand-brown border border-brand-brown-mid">
            <span className="text-3xl font-heading text-brand-cream leading-none mb-2">
              {item.value.toString().padStart(2, '0')}
            </span>
            <span className="text-[8px] font-bold text-brand-muted uppercase tracking-[0.2em]">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
