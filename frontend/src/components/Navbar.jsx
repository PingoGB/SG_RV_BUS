import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const links = [
  { to: '/',         label: 'Dashboard' },
  { to: '/mapa',     label: 'Mapa' },
  { to: '/reportar', label: 'Reportar' },
  { to: '/linhas',   label: 'Linhas' },
  { to: '/sobre',    label: 'Sobre' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <nav
      className="sticky top-0 z-50"
      style={{
        background: 'rgba(6,10,20,0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <div className="max-w-7xl mx-auto px-5 flex items-center justify-between h-16">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-base"
            style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              boxShadow: '0 0 20px rgba(59,130,246,0.35)',
            }}
            onDoubleClick={() => navigate('/admin/login')}
          >
            🚦
          </div>
          <span className="font-display font-bold text-lg text-white tracking-tight leading-none">
            Urban<span className="text-blue-400">Flow</span>
          </span>
        </Link>

        {/* Desktop nav pills */}
        <div
          className="hidden md:flex items-center gap-0.5 p-1 rounded-xl"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          {links.map(l => {
            const active = pathname === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-150"
                style={
                  active
                    ? { background: '#3b82f6', color: '#fff', boxShadow: '0 0 16px rgba(59,130,246,0.4)' }
                    : { color: '#94a3b8' }
                }
                onMouseEnter={e => { if (!active) e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.background = 'transparent'; } }}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        {/* City badge */}
        <div className="hidden md:flex items-center gap-2">
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium text-green-400"
            style={{
              background: 'rgba(16,185,129,0.1)',
              border: '1px solid rgba(16,185,129,0.2)',
            }}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
            </span>
            Florianópolis
          </div>
        </div>

        {/* Hamburger */}
        <button
          className="md:hidden p-2 rounded-lg transition-colors"
          style={{ color: '#94a3b8' }}
          onClick={() => setOpen(o => !o)}
          aria-label="Menu"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {open
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            }
          </svg>
        </button>
      </div>

      {/* Mobile menu slide-down */}
      {open && (
        <div
          className="md:hidden px-4 pb-4 pt-2 flex flex-col gap-1 fade-in-up"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
        >
          {links.map(l => {
            const active = pathname === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
                style={
                  active
                    ? { background: 'rgba(59,130,246,0.15)', color: '#60a5fa' }
                    : { color: '#94a3b8' }
                }
              >
                {l.label}
              </Link>
            );
          })}
          <div className="flex items-center gap-2 px-4 py-2 mt-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
            </span>
            <span className="text-xs text-green-400 font-medium">Florianópolis</span>
          </div>
        </div>
      )}
    </nav>
  );
}
