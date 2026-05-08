import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import BackgroundNarrative from '../components/BackgroundNarrative';
import { TacticalToast, ToastType } from '../components/TacticalToast';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
  details?: string;
}

interface Student {
  name: string;
  email: string;
  phone: string;
}

interface Registration {
  _id: string;
  event_id: number;
  team_name: string;
  college_name: string;
  students: Student[];
  created_at: string;
}

const EVENT_MAP: Record<number, { name: string; type: 'tech' | 'non-tech'; image: string }> = {
  1: { 
    name: 'CODE ARENA', 
    type: 'tech', 
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1200'
  },
  2: { 
    name: 'QUEST: THE CODE SCAVENGER', 
    type: 'tech', 
    image: 'https://images.unsplash.com/photo-1555255707-c07966088b7b?auto=format&fit=crop&q=80&w=1200'
  },
  3: { 
    name: 'TECH DETECTIVE', 
    type: 'tech', 
    image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1200'
  },
  4: { 
    name: 'CAMPUS MONOPOLY', 
    type: 'non-tech', 
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200'
  },
  5: { 
    name: 'TECH COURTROOM', 
    type: 'non-tech', 
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=1200'
  },
  6: { 
    name: 'END 2 START', 
    type: 'non-tech', 
    image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&q=80&w=1200'
  },
};

export default function AdminDashboard() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [expandedTeam, setExpandedTeam] = useState<string | null>(null);
  const [activeSector, setActiveSector] = useState<'tech' | 'non-tech'>('tech');
  const [showNuclearConfirm, setShowNuclearConfirm] = useState(false);

  const addToast = (type: ToastType, message: string, details?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, message, details }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };
  const [resetAuth, setResetAuth] = useState({ password: '', masterKey: '' });
  const [resetError, setResetError] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const checkAuth = useCallback(() => {
    const isAuth = localStorage.getItem('admin_auth');
    if (!isAuth) navigate('/admin/login');
  }, [navigate]);

  useEffect(() => {
    checkAuth();
    fetchData();
  }, [checkAuth]);

  const fetchData = useCallback(async () => {
    const token = localStorage.getItem('admin_token') || '';
    try {
      const res = await fetch(`${API_BASE}/api/admin/registrations`, {
        headers: {
          'x-admin-token': token
        }
      });
      if (!res.ok) throw new Error('ACCESS DENIED: DATABASE OFFLINE');
      const data = await res.json();
      setRegistrations(data.registrations || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleNuclearWipe = async () => {
    setResetError('');
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/admin/nuclear-reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resetAuth)
      });
      
      const data = await res.json();
      if (data.success) {
        addToast('success', 'MISSION ACCOMPLISHED', 'TOTAL ERASE COMPLETE: DATABASE AND UPLINK PURGED');
        setRegistrations([]);
        setExpandedTeam(null);
        setShowNuclearConfirm(false);
        setResetAuth({ password: '', masterKey: '' });
      } else {
        throw new Error(data.error || 'WIPE_FAILED: SECURITY_LOCK_ACTIVE');
      }
    } catch (err: any) {
      setResetError(err.message);
      addToast('error', 'PURGE FAILED', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = async () => {
    const token = localStorage.getItem('admin_token') || '';
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/admin/export/excel`, {
        headers: { 'x-admin-token': token }
      });
      if (!res.ok) throw new Error('EXPORT_FAILED: DATABASE_REACH_ERROR');
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `registrations_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      addToast('success', 'INTEL EXPORTED', `DYNAMIC WORKBOOK GENERATED: ${registrations.length} RECORDS`);
    } catch (err: any) {
      addToast('error', 'EXPORT FAILED', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDriveSync = async () => {
    const token = localStorage.getItem('admin_token') || '';
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/admin/export/drive`, {
        method: 'POST',
        headers: { 
          'x-admin-token': token,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await res.json();
      if (!res.ok) {
        const errorMsg = data.details ? `${data.error}: ${data.details}` : (data.error || 'DRIVE_UPLINK_FAILED');
        throw new Error(errorMsg);
      }
      
      addToast('success', 'UPLINK ESTABLISHED', `CLOUD SYNC SUCCESSFUL: ${data.fileName}`);
    } catch (err: any) {
      addToast('error', 'UPLINK FAILED', err.message);
    } finally {
      setLoading(false);
    }
  };

  const groupedData = useMemo(() => {
    const groups = {
      tech: {} as Record<number, Registration[]>,
      nonTech: {} as Record<number, Registration[]>
    };

    Object.entries(EVENT_MAP).forEach(([id, info]) => {
      const category = info.type === 'tech' ? 'tech' : 'nonTech';
      groups[category][Number(id)] = [];
    });

    registrations.forEach(reg => {
      const eventInfo = EVENT_MAP[reg.event_id];
      if (!eventInfo) return;
      const category = eventInfo.type === 'tech' ? 'tech' : 'nonTech';
      groups[category][reg.event_id].push(reg);
    });

    return groups;
  }, [registrations]);

  if (loading) return (
    <div className="min-h-screen bg-brand-base flex items-center justify-center">
      <div className="text-brand-accent font-black tracking-[0.5em] animate-pulse uppercase text-center">
        Processing Intelligence...<br/>
        <span className="text-[10px] mt-2 block opacity-50 text-brand-muted">Syncing with Central Nodes</span>
      </div>
    </div>
  );

  return (
    <div ref={containerRef} className="min-h-screen bg-brand-base text-brand-cream p-6 md:p-12 font-sans relative overflow-x-hidden">
      {/* Home Background Narrative */}
      <BackgroundNarrative gridOpacity={0.15} triggerElement={containerRef} />

      {/* Nuclear Confirmation Modal */}
      <AnimatePresence>
        {showNuclearConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-brand-base/95 flex items-center justify-center p-6 backdrop-blur-md"
          >
            <div className="max-w-md w-full border-2 border-brand-accent p-10 bg-brand-base text-center relative overflow-hidden shadow-[0_0_50px_rgba(176,72,32,0.3)]">
              <div className="absolute top-0 left-0 w-full h-1 bg-brand-accent animate-pulse" />
              
              <h2 className="text-4xl font-black uppercase tracking-tighter text-brand-accent mb-2 font-heading">Nuclear Reset</h2>
              <p className="text-brand-muted text-[10px] font-bold uppercase tracking-[0.3em] mb-8">
                Absolute Data Purge Required
              </p>

              <div className="space-y-4 mb-8 text-left">
                <div>
                  <label className="text-brand-accent text-[8px] font-black uppercase tracking-widest mb-1 block">Admin Password</label>
                  <input 
                    type="password"
                    value={resetAuth.password}
                    onChange={e => setResetAuth({...resetAuth, password: e.target.value})}
                    placeholder="••••••••"
                    className="w-full bg-brand-brown/30 border border-brand-brown-mid px-4 py-3 text-brand-cream focus:outline-none focus:border-brand-accent transition-colors text-sm"
                  />
                </div>
                <div>
                  <label className="text-brand-accent text-[8px] font-black uppercase tracking-widest mb-1 block">Master Security Key</label>
                  <input 
                    type="password"
                    value={resetAuth.masterKey}
                    onChange={e => setResetAuth({...resetAuth, masterKey: e.target.value})}
                    placeholder="••••••••"
                    className="w-full bg-brand-brown/30 border border-brand-brown-mid px-4 py-3 text-brand-cream focus:outline-none focus:border-brand-accent transition-colors text-sm"
                  />
                </div>
                {resetError && (
                  <p className="text-brand-accent text-[10px] font-black uppercase tracking-widest text-center mt-2 animate-pulse">{resetError}</p>
                )}
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleNuclearWipe}
                  disabled={!resetAuth.password || !resetAuth.masterKey || loading}
                  className="w-full py-4 bg-brand-accent text-white font-black uppercase tracking-[0.2em] hover:bg-white hover:text-brand-accent transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {loading ? 'Wiping...' : 'Authorize Absolute Wipe'}
                </button>
                <button 
                  onClick={() => { setShowNuclearConfirm(false); setResetError(''); }}
                  className="w-full py-3 bg-transparent border border-brand-brown-mid text-brand-muted font-black uppercase tracking-[0.2em] hover:bg-brand-brown transition-all text-xs"
                >
                  Abort Operation
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="max-w-[1600px] mx-auto mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-brand-brown-mid pb-12 relative z-10">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-brand-accent text-[10px] font-black tracking-[0.4em] uppercase">System Live // Central Control</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase leading-none font-heading">
            Command <span className="text-brand-accent">Center</span>
          </h1>
        </div>
        <div className="flex flex-col items-end gap-6">
          <div className="flex gap-4">
            <button 
              onClick={() => setShowNuclearConfirm(true)}
              className="px-6 py-2 bg-transparent border border-brand-accent/30 text-brand-accent font-black text-[10px] uppercase tracking-widest hover:bg-brand-accent hover:text-white transition-all"
            >
              Nuclear Reset
            </button>
            <button 
              onClick={() => {
                localStorage.removeItem('admin_auth');
                navigate('/admin/login');
              }}
              className="px-6 py-2 bg-brand-accent text-white font-black text-[10px] uppercase tracking-widest hover:bg-brand-cream hover:text-brand-accent transition-all"
            >
              Terminate
            </button>
          </div>
          
          <div className="flex gap-4">
            <button 
              onClick={handleExportExcel}
              disabled={loading}
              className="px-6 py-2 bg-brand-brown/50 border border-brand-brown-mid text-brand-cream font-black text-[10px] uppercase tracking-widest hover:border-brand-accent transition-all"
            >
              Export Excel
            </button>
            <button 
              onClick={handleDriveSync}
              disabled={loading}
              className="px-6 py-2 bg-brand-brown/50 border border-brand-brown-mid text-brand-cream font-black text-[10px] uppercase tracking-widest hover:border-brand-accent transition-all"
            >
              Drive Uplink
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto relative z-10">
        {/* Sector Cards Landing */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          <motion.div 
            onClick={() => setActiveSector('tech')}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className={`cursor-pointer p-10 border-2 transition-all relative overflow-hidden flex flex-col justify-between h-[300px] ${
              activeSector === 'tech' ? 'border-brand-accent bg-brand-brown/50 backdrop-blur-sm' : 'border-brand-brown-mid bg-transparent opacity-50 hover:opacity-100'
            }`}
          >
            <div className="relative z-10">
              <span className="text-brand-accent text-[12px] font-black uppercase tracking-[0.5em] mb-4 block">Division Alpha</span>
              <h2 className="text-5xl font-black uppercase tracking-tighter font-heading">Technical<br/>Operations</h2>
            </div>
            <div className="flex items-end justify-between relative z-10">
              <div className="text-4xl font-black text-brand-accent">01</div>
              <div className="text-right">
                <span className="text-brand-muted text-[10px] font-bold uppercase tracking-widest block opacity-50">Total Projects</span>
                <span className="text-3xl font-black">03</span>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-brand-accent/5 to-transparent opacity-20 pointer-events-none" />
          </motion.div>

          <motion.div 
            onClick={() => setActiveSector('non-tech')}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className={`cursor-pointer p-10 border-2 transition-all relative overflow-hidden flex flex-col justify-between h-[300px] ${
              activeSector === 'non-tech' ? 'border-brand-accent bg-brand-brown/50 backdrop-blur-sm' : 'border-brand-brown-mid bg-transparent opacity-50 hover:opacity-100'
            }`}
          >
            <div className="relative z-10">
              <span className="text-brand-accent text-[12px] font-black uppercase tracking-[0.5em] mb-4 block">Division Beta</span>
              <h2 className="text-5xl font-black uppercase tracking-tighter font-heading">Creative<br/>Operations</h2>
            </div>
            <div className="flex items-end justify-between relative z-10">
              <div className="text-4xl font-black text-brand-accent">02</div>
              <div className="text-right">
                <span className="text-brand-muted text-[10px] font-bold uppercase tracking-widest block opacity-50">Total Projects</span>
                <span className="text-3xl font-black">03</span>
              </div>
            </div>
             <div className="absolute inset-0 bg-gradient-to-br from-brand-accent/5 to-transparent opacity-20 pointer-events-none" />
          </motion.div>
        </div>

        {/* Event Cards Grid */}
        <div className="space-y-16">
          <div className="flex items-center gap-6">
             <h2 className="text-2xl font-black uppercase tracking-[0.2em] text-brand-accent font-heading">
               Intel Stream: {activeSector === 'tech' ? 'Technical Division' : 'Creative Division'}
             </h2>
             <div className="h-[1px] flex-1 bg-brand-brown-mid" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 items-start">
            {Object.entries(activeSector === 'tech' ? groupedData.tech : groupedData.nonTech).map(([eventId, teams]) => (
              <EventCard key={eventId} eventId={Number(eventId)} teams={teams} expandedTeam={expandedTeam} setExpandedTeam={setExpandedTeam} />
            ))}
          </div>
        </div>
      </div>

      {/* Tactical Toast Overlay */}
      <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-4">
        <AnimatePresence>
          {toasts.map(toast => (
            <TacticalToast key={toast.id} {...toast} onClose={removeToast} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function EventCard({ eventId, teams, expandedTeam, setExpandedTeam }: { 
  eventId: number; 
  teams: Registration[]; 
  expandedTeam: string | null;
  setExpandedTeam: (id: string | null) => void;
}) {
  const event = EVENT_MAP[eventId];
  return (
    <div className="bg-brand-brown/40 border border-brand-brown-mid flex flex-col hover:border-brand-accent/30 transition-all relative group overflow-hidden backdrop-blur-sm">
      {/* Background Image Overlay */}
      <div className="absolute inset-0 opacity-35 grayscale-[0.5] group-hover:grayscale-0 group-hover:opacity-55 transition-all duration-700 pointer-events-none overflow-hidden">
        <motion.img 
          src={event.image} 
          alt="" 
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-base via-brand-base/40 to-transparent" />
      </div>

      {/* Event Header Card */}
      <div className="relative h-24 flex items-center px-6 overflow-hidden border-b border-white/5">
        <div className="flex-1">
          <p className="text-brand-accent text-[10px] font-black uppercase tracking-[0.4em] mb-1">Mission Identifier</p>
          <h2 className="font-heading text-3xl font-black uppercase text-brand-cream leading-tight">
            {EVENT_MAP[eventId]?.name || `Sector ${eventId}`}
          </h2>
        </div>
        <div className="text-right">
          <p className="text-brand-muted text-[8px] font-bold uppercase tracking-widest mb-1">Teams</p>
          <p className="text-brand-cream text-3xl font-black leading-none">{teams.length}</p>
        </div>
      </div>

      {/* Teams Section */}
      <div className="p-8 space-y-6 relative z-10 bg-gradient-to-b from-brand-base/60 to-brand-base/85">
        {teams.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {teams.map((reg) => (
              <TeamIntelRow key={reg._id} reg={reg} isExpanded={expandedTeam === reg._id} onToggle={() => setExpandedTeam(expandedTeam === reg._id ? null : reg._id)} />
            ))}
          </div>
        ) : (
          <div className="py-12 border border-dashed border-brand-brown-mid text-center flex flex-col items-center justify-center gap-4">
            <span className="text-brand-muted text-[10px] font-black uppercase tracking-[0.5em] opacity-30 italic">No Operatives on Site</span>
          </div>
        )}
      </div>
    </div>
  );
}

function TeamIntelRow({ reg, isExpanded, onToggle }: { reg: Registration; isExpanded: boolean; onToggle: () => void }) {
  return (
    <div className="bg-brand-base/90 border border-brand-brown-mid p-6 hover:border-brand-accent/40 transition-all backdrop-blur-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h4 className="text-xl font-black tracking-tighter uppercase mb-1 font-heading">{reg.team_name}</h4>
          <p className="text-[10px] font-bold text-brand-muted uppercase tracking-tight">{reg.college_name}</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[9px] font-mono text-brand-accent hidden sm:block">{new Date(reg.created_at).toLocaleDateString()}</span>
          <button 
            onClick={onToggle}
            className={`px-4 py-2 border text-[9px] font-black uppercase tracking-widest transition-all ${
              isExpanded ? 'bg-brand-cream text-brand-base border-brand-cream' : 'border-brand-brown-mid text-brand-cream hover:border-brand-accent'
            }`}
          >
            {isExpanded ? 'Close' : 'Expand'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 mt-6 border-t border-brand-brown-mid">
              {reg.students.map((s, si) => (
                <div key={si} className="bg-brand-brown/50 p-4 border-l-2 border-brand-accent">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-brand-cream text-[11px] font-black uppercase tracking-tight">{s.name}</span>
                    <span className="text-brand-accent text-[8px] font-black uppercase">Operative 0{si+1}</span>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] text-brand-muted break-all">{s.email}</p>
                    <p className="text-[10px] text-brand-cream font-mono">{s.phone}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
