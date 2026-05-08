import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import BackgroundNarrative from '../components/BackgroundNarrative';

export default function AdminLogin() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    masterKey: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        localStorage.setItem('admin_auth', 'true');
        // We store the secret as a token for subsequent API calls
        localStorage.setItem('admin_token', data.token); 
        navigate('/admin/dashboard');
      } else {
        setError(data.error || 'AUTHENTICATION FAILED');
      }
    } catch (err) {
      setError('NETWORK ERROR: COULD NOT CONNECT TO TERMINAL');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-brand-base flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Home Background Narrative */}
      <BackgroundNarrative gridOpacity={0.1} triggerElement={containerRef} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg z-10"
      >
        {/* Header */}
        <div className="mb-10 text-center">
          <div className="inline-block bg-brand-accent text-white text-[10px] font-black tracking-[0.4em] uppercase px-4 py-1.5 mb-6 shadow-xl">
            Secure Access Gateway
          </div>
          <h1 className="font-heading text-6xl font-black uppercase text-brand-cream leading-none tracking-tight">
            Access<br />
            <span className="text-brand-accent">Terminal</span>
          </h1>
        </div>

        {/* Login Container */}
        <div className="bg-brand-brown/80 backdrop-blur-md border border-brand-brown-mid shadow-2xl relative overflow-hidden">
          <div className="h-1 w-full bg-brand-brown-mid">
             <div className={`h-full bg-brand-accent transition-all duration-700 ${loading ? 'w-full' : 'w-0'}`} style={{ transitionDuration: '2s' }} />
          </div>

          <div className="p-10">
            <form onSubmit={handleLogin} className="space-y-6">
              {/* Email Field */}
              <div className="space-y-2">
                <label className="text-brand-accent text-[10px] font-black uppercase tracking-[0.3em]">Admin Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="admin@clgevents.com"
                  className="w-full bg-brand-base border border-brand-brown-mid px-6 py-4 text-brand-cream placeholder:text-brand-brown-mid focus:outline-none focus:border-brand-accent transition-colors"
                />
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <label className="text-brand-accent text-[10px] font-black uppercase tracking-[0.3em]">Admin Password</label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••••••"
                  className="w-full bg-brand-base border border-brand-brown-mid px-6 py-4 text-brand-cream placeholder:text-brand-brown-mid focus:outline-none focus:border-brand-accent transition-colors"
                />
              </div>

              {/* Master Key Field */}
              <div className="space-y-2">
                <label className="text-brand-accent text-[10px] font-black uppercase tracking-[0.3em]">Master Security Key</label>
                <input
                  type="password"
                  required
                  value={formData.masterKey}
                  onChange={e => setFormData({ ...formData, masterKey: e.target.value })}
                  placeholder="••••••••••••"
                  className="w-full bg-brand-base border border-brand-brown-mid px-6 py-4 text-brand-cream placeholder:text-brand-brown-mid focus:outline-none focus:border-brand-accent transition-colors"
                />
              </div>

              {error && (
                <motion.p 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }}
                  className="text-brand-accent text-[10px] font-black uppercase tracking-widest text-center"
                >
                  {error}
                </motion.p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-accent hover:bg-white hover:text-brand-accent text-white font-black py-5 uppercase tracking-[0.4em] text-sm transition-all shadow-lg disabled:opacity-50"
              >
                {loading ? 'Authorizing...' : 'Enter Dashboard'}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-8 flex justify-between text-brand-brown-mid text-[9px] font-black uppercase tracking-widest relative z-10">
           <span>Sys.Identity.v3.0</span>
           <span>Security: Triple-Factor (Backend)</span>
           <span>Status: Operational</span>
        </div>
      </motion.div>
    </div>
  );
}
