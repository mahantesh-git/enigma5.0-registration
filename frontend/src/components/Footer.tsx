import { Shield, Mail, MessageSquare } from 'lucide-react';

export default function Footer() {
  const discordUrl = import.meta.env.VITE_DISCORD_INVITE_URL || 'https://discord.gg/vaKmZKP6Yd';

  return (
    <footer className="bg-brand-base border-t border-brand-brown pt-32 pb-12 relative overflow-hidden">
      {/* Giant Background Text */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 opacity-[0.02] select-none pointer-events-none">
        <span className="text-[30vw] font-black tracking-tighter text-brand-cream leading-none">ENIGMA 5.0</span>
      </div>

      <div className="w-full max-w-7xl px-8 mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-brand-accent flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-heading tracking-[0.2em] text-brand-cream">
                ENIGMA 5.0
              </span>
            </div>
            <p className="text-brand-muted text-sm leading-relaxed max-w-md mb-8">
             Register your team, collaborate with peers, and compete in an environment designed to challenge you and showcase your skills.
            </p>
          </div>

          <div>
            <h4 className="text-brand-cream font-heading tracking-widest uppercase mb-8">Connect</h4>
            <ul className="space-y-4 text-xs font-bold uppercase tracking-widest text-brand-muted">
              <li>
                <a
                  href={discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-brand-accent transition-colors"
                  aria-label="Join the ENIGMA 5.0 Discord community"
                >
                  <MessageSquare className="w-4 h-4" />
                  Discord
                </a>
              </li>
              <li>
                <a href="mailto:hello@enigma.com" className="flex items-center gap-2 hover:text-brand-accent transition-colors">
                  <Mail className="w-4 h-4" />
                  Email
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
