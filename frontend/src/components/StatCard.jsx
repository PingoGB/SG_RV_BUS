const colorMap = {
  blue:   {
    gradient: 'from-blue-500/20 to-blue-600/5',
    text: 'text-blue-400',
    border: 'rgba(59,130,246,0.2)',
    icon_bg: 'rgba(59,130,246,0.15)',
    glow: 'rgba(59,130,246,0.08)',
  },
  green:  {
    gradient: 'from-green-500/20 to-green-600/5',
    text: 'text-green-400',
    border: 'rgba(16,185,129,0.2)',
    icon_bg: 'rgba(16,185,129,0.15)',
    glow: 'rgba(16,185,129,0.08)',
  },
  yellow: {
    gradient: 'from-yellow-500/20 to-yellow-600/5',
    text: 'text-yellow-400',
    border: 'rgba(245,158,11,0.2)',
    icon_bg: 'rgba(245,158,11,0.15)',
    glow: 'rgba(245,158,11,0.08)',
  },
  red:    {
    gradient: 'from-red-500/20 to-red-600/5',
    text: 'text-red-400',
    border: 'rgba(239,68,68,0.2)',
    icon_bg: 'rgba(239,68,68,0.15)',
    glow: 'rgba(239,68,68,0.08)',
  },
  violet: {
    gradient: 'from-violet-500/20 to-violet-600/5',
    text: 'text-violet-400',
    border: 'rgba(139,92,246,0.2)',
    icon_bg: 'rgba(139,92,246,0.15)',
    glow: 'rgba(139,92,246,0.08)',
  },
};

export default function StatCard({ title, value, icon, color = 'blue', subtitle }) {
  const c = colorMap[color] || colorMap.blue;
  return (
    <div
      className={`relative rounded-2xl p-5 overflow-hidden card-hover`}
      style={{
        background: 'rgba(13,22,38,0.85)',
        border: `1px solid ${c.border}`,
        boxShadow: `0 4px 24px rgba(0,0,0,0.35), 0 0 40px ${c.glow}`,
      }}
    >
      {/* Gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${c.gradient} opacity-60 pointer-events-none`} />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-2 leading-none">
            {title}
          </p>
          <p className={`text-4xl font-display font-bold leading-none ${c.text}`}>
            {value}
          </p>
          {subtitle && (
            <p className="text-slate-500 text-xs mt-2 leading-snug">{subtitle}</p>
          )}
        </div>
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
          style={{ background: c.icon_bg, border: `1px solid ${c.border}` }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
