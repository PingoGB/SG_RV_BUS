import { useState, useEffect, useRef } from 'react';
import { api } from '../api';

const TYPE_CONFIG = {
  accident:   { color: '#ef4444', label: 'Acidente',          emoji: '🚗' },
  flood:      { color: '#3b82f6', label: 'Alagamento',        emoji: '🌊' },
  roadblock:  { color: '#f59e0b', label: 'Interdição',        emoji: '🚧' },
  pothole:    { color: '#f97316', label: 'Buraco',            emoji: '⚠️' },
  congestion: { color: '#a855f7', label: 'Congestionamento',  emoji: '🚕' },
};

const SEVERITY_LABEL = { high: 'Alta', medium: 'Média', low: 'Baixa' };
const SEVERITY_COLOR = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };

function timeAgo(dateStr) {
  const mins = Math.floor((Date.now() - new Date(dateStr)) / 60000);
  if (mins < 1) return 'agora mesmo';
  if (mins < 60) return `${mins} min atrás`;
  return `${Math.floor(mins / 60)}h atrás`;
}

export default function MapPage() {
  const [incidents, setIncidents] = useState([]);
  const [selected, setSelected] = useState(null);
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const markersRef = useRef({});

  useEffect(() => {
    api.incidents.list().then(data =>
      setIncidents(data.filter(i => i.status === 'active' && i.lat && i.lng))
    );
  }, []);

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;
    const L = window.L;
    if (!L) return;

    const map = L.map(mapRef.current, {
      center: [-27.5935, -48.5480],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    leafletMap.current = map;

    return () => {
      map.remove();
      leafletMap.current = null;
    };
  }, []);

  // Add markers when incidents load
  useEffect(() => {
    const L = window.L;
    if (!L || !leafletMap.current || incidents.length === 0) return;

    Object.values(markersRef.current).forEach(m => m.remove());
    markersRef.current = {};

    incidents.forEach(inc => {
      const cfg = TYPE_CONFIG[inc.type] || TYPE_CONFIG.congestion;

      const icon = L.divIcon({
        className: '',
        html: `
          <div style="
            width: 36px; height: 36px;
            background: ${cfg.color};
            border: 2.5px solid rgba(255,255,255,0.85);
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            box-shadow: 0 4px 16px rgba(0,0,0,0.6), 0 0 0 4px ${cfg.color}33;
            display: flex; align-items: center; justify-content: center;
          ">
            <span style="transform: rotate(45deg); font-size: 14px; line-height: 1; display:block;">${cfg.emoji}</span>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
        popupAnchor: [0, -38],
      });

      const sevColor = SEVERITY_COLOR[inc.severity] || '#f59e0b';

      const marker = L.marker([inc.lat, inc.lng], { icon })
        .addTo(leafletMap.current)
        .bindPopup(`
          <div style="font-family: 'DM Sans', 'Inter', sans-serif; min-width: 200px; padding: 4px 2px;">
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;">
              <span style="font-size:16px;">${cfg.emoji}</span>
              <span style="font-weight:700;color:${cfg.color};font-size:13px;">${cfg.label}</span>
              <span style="margin-left:auto;font-size:10px;padding:2px 7px;border-radius:999px;background:${sevColor}22;color:${sevColor};border:1px solid ${sevColor}44;">${SEVERITY_LABEL[inc.severity]}</span>
            </div>
            <div style="font-weight:600;color:#1e293b;font-size:12px;margin-bottom:3px;">${inc.location}</div>
            ${inc.description ? `<div style="color:#64748b;font-size:11px;margin-bottom:5px;line-height:1.4;">${inc.description}</div>` : ''}
            <div style="font-size:10px;color:#94a3b8;">${timeAgo(inc.reported_at)}</div>
          </div>
        `, { maxWidth: 260, className: 'urbanflow-popup' });

      marker.on('click', () => setSelected(inc.id));
      markersRef.current[inc.id] = marker;
    });
  }, [incidents]);

  // Fly to selected incident
  useEffect(() => {
    if (!selected || !leafletMap.current) return;
    const inc = incidents.find(i => i.id === selected);
    if (!inc) return;
    leafletMap.current.flyTo([inc.lat, inc.lng], 15, { duration: 1 });
    setTimeout(() => markersRef.current[selected]?.openPopup(), 1050);
  }, [selected, incidents]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Mapa de Ocorrências</h1>
          <p className="text-slate-400 text-sm mt-0.5">Florianópolis — visualização em tempo real</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium text-green-400"
          style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
          </span>
          {incidents.length} ocorrências ativas
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Map container */}
        <div className="lg:col-span-2 space-y-3">
          <div className="rounded-2xl overflow-hidden"
            style={{ height: '520px', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 4px 32px rgba(0,0,0,0.5)' }}>
            <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 px-1">
            {Object.entries(TYPE_CONFIG).map(([type, cfg]) => (
              <div key={type} className="flex items-center gap-1.5 text-xs text-slate-400">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0 shadow-sm" style={{ background: cfg.color, boxShadow: `0 0 6px ${cfg.color}66` }} />
                <span>{cfg.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-2">
          <h2 className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <span className="w-1 h-3.5 rounded-full bg-blue-500 inline-block"></span>
            Ocorrências Ativas ({incidents.length})
          </h2>
          <div className="space-y-2 overflow-y-auto pr-0.5" style={{ maxHeight: '490px' }}>
            {incidents.length === 0 && (
              <p className="text-slate-500 text-sm py-6 text-center">Nenhuma ocorrência ativa encontrada.</p>
            )}
            {incidents.map(inc => {
              const cfg = TYPE_CONFIG[inc.type] || TYPE_CONFIG.congestion;
              const isSelected = selected === inc.id;
              const sevColor = SEVERITY_COLOR[inc.severity] || '#f59e0b';
              return (
                <div
                  key={inc.id}
                  onClick={() => setSelected(inc.id)}
                  className="p-3 rounded-2xl border cursor-pointer transition-all text-sm card-hover"
                  style={{
                    background: isSelected ? `${cfg.color}12` : 'rgba(13,22,38,0.9)',
                    border: isSelected ? `1px solid ${cfg.color}55` : '1px solid rgba(255,255,255,0.06)',
                    boxShadow: isSelected ? `0 0 20px ${cfg.color}18` : 'none',
                  }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
                      style={{ background: `${cfg.color}18`, border: `1px solid ${cfg.color}33` }}>
                      {cfg.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-white font-semibold text-xs block truncate">{inc.location}</span>
                      <span className="text-xs font-medium" style={{ color: cfg.color }}>{cfg.label}</span>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full flex-shrink-0 font-medium"
                      style={{ background: `${sevColor}18`, color: sevColor, border: `1px solid ${sevColor}33` }}>
                      {SEVERITY_LABEL[inc.severity]}
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs mt-1 truncate">{inc.description}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{timeAgo(inc.reported_at)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
