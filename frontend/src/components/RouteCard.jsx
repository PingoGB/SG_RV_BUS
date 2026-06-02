const statusConfig = {
  normal:    { label: 'Normal',   bg: 'rgba(16,185,129,0.12)',  text: '#10b981', border: 'rgba(16,185,129,0.25)'  },
  delayed:   { label: 'Atrasado', bg: 'rgba(245,158,11,0.12)',  text: '#f59e0b', border: 'rgba(245,158,11,0.25)'  },
  suspended: { label: 'Suspenso', bg: 'rgba(239,68,68,0.12)',   text: '#ef4444', border: 'rgba(239,68,68,0.25)'   },
};

export default function RouteCard({ route }) {
  const s = statusConfig[route.status] || statusConfig.normal;

  return (
    <div
      className="rounded-2xl p-4 card-hover"
      style={{
        background: 'rgba(13,22,38,0.9)',
        border: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '0 2px 16px rgba(0,0,0,0.25)',
      }}
    >
      <div className="flex items-center gap-3">
        {/* Line number badge */}
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 font-display font-bold text-sm leading-none"
          style={{
            background: 'rgba(59,130,246,0.15)',
            color: '#60a5fa',
            border: '1px solid rgba(59,130,246,0.28)',
          }}
        >
          {route.line_number}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-0.5">
            <p className="text-white font-semibold text-sm truncate">{route.name}</p>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0"
              style={{ background: s.bg, color: s.text, border: `1px solid ${s.border}` }}
            >
              {s.label}
            </span>
          </div>

          <p className="text-slate-400 text-xs truncate">
            {route.origin} → {route.destination}
          </p>

          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-slate-500 text-xs">⏱ A cada {route.frequency_minutes} min</span>
            {route.delay_minutes > 0 && (
              <span className="text-xs font-semibold" style={{ color: '#f59e0b' }}>
                +{route.delay_minutes} min de atraso
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
