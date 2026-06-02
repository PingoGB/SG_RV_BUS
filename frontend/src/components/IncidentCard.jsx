const typeConfig = {
  accident:   { icon: '🚗', label: 'Acidente',          color: '#ef4444', bg: 'rgba(239,68,68,0.1)',    border: 'rgba(239,68,68,0.2)'    },
  flood:      { icon: '🌊', label: 'Alagamento',        color: '#3b82f6', bg: 'rgba(59,130,246,0.1)',   border: 'rgba(59,130,246,0.2)'   },
  roadblock:  { icon: '🚧', label: 'Interdição',        color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',   border: 'rgba(245,158,11,0.2)'   },
  pothole:    { icon: '⚠️', label: 'Buraco',            color: '#f97316', bg: 'rgba(249,115,22,0.1)',   border: 'rgba(249,115,22,0.2)'   },
  congestion: { icon: '🚕', label: 'Congestionamento',  color: '#a855f7', bg: 'rgba(168,85,247,0.1)',   border: 'rgba(168,85,247,0.2)'   },
};

const severityConfig = {
  high:   { label: 'Alto',  bg: 'rgba(239,68,68,0.12)',   text: '#ef4444',  border: 'rgba(239,68,68,0.3)'   },
  medium: { label: 'Médio', bg: 'rgba(245,158,11,0.12)',  text: '#f59e0b',  border: 'rgba(245,158,11,0.3)'  },
  low:    { label: 'Baixo', bg: 'rgba(16,185,129,0.12)',  text: '#10b981',  border: 'rgba(16,185,129,0.3)'  },
};

function timeAgo(dateStr) {
  const mins = Math.floor((Date.now() - new Date(dateStr)) / 60000);
  if (mins < 1) return 'agora mesmo';
  if (mins < 60) return `${mins} min atrás`;
  return `${Math.floor(mins / 60)}h atrás`;
}

export default function IncidentCard({ incident, onResolve }) {
  const type = typeConfig[incident.type] || typeConfig.congestion;
  const sev  = severityConfig[incident.severity] || severityConfig.medium;

  return (
    <div
      className="rounded-2xl p-4 card-hover transition-all"
      style={{
        background: 'rgba(13,22,38,0.9)',
        border: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '0 2px 16px rgba(0,0,0,0.3)',
      }}
    >
      <div className="flex items-start gap-3">
        {/* Type icon */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 mt-0.5"
          style={{ background: type.bg, border: `1px solid ${type.border}` }}
        >
          {type.icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-sm font-semibold" style={{ color: type.color }}>
              {type.label}
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ background: sev.bg, color: sev.text, border: `1px solid ${sev.border}` }}
            >
              {sev.label}
            </span>
          </div>
          <p className="text-white text-sm font-semibold truncate leading-snug">
            {incident.location}
          </p>
          {incident.description && (
            <p className="text-slate-400 text-xs mt-0.5 line-clamp-1">
              {incident.description}
            </p>
          )}
          <p className="text-slate-500 text-xs mt-1.5">{timeAgo(incident.reported_at)}</p>
        </div>

        {/* Action */}
        <div className="flex-shrink-0 mt-0.5">
          {incident.status === 'active' ? (
            localStorage.getItem('uf_token') && onResolve ? (
              <button
                onClick={() => onResolve(incident.id)}
                className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all hover:scale-105 active:scale-95"
                style={{
                  background: 'rgba(16,185,129,0.12)',
                  color: '#10b981',
                  border: '1px solid rgba(16,185,129,0.28)',
                }}
              >
                Resolver
              </button>
            ) : (
              <span
                className="text-xs px-3 py-1.5 rounded-lg font-medium"
                style={{ background: 'rgba(59,130,246,0.12)', color: '#60a5fa' }}
              >
                Ativa
              </span>
            )
          ) : (
            <span
              className="text-xs px-3 py-1.5 rounded-lg font-medium"
              style={{ background: 'rgba(100,116,139,0.12)', color: '#64748b' }}
            >
              Resolvida
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
