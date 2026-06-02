import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

const TYPES = [
  { value: 'accident',   label: '🚗 Acidente' },
  { value: 'flood',      label: '🌊 Alagamento' },
  { value: 'roadblock',  label: '🚧 Interdição' },
  { value: 'pothole',    label: '⚠️ Buraco na Via' },
  { value: 'congestion', label: '🚕 Congestionamento' },
];

const SEVERITIES = [
  { value: 'low',    label: '🟢 Baixo' },
  { value: 'medium', label: '🟡 Médio' },
  { value: 'high',   label: '🔴 Alto' },
];

const TYPE_LABELS = {
  accident: '🚗 Acidente', flood: '🌊 Alagamento', roadblock: '🚧 Interdição',
  pothole: '⚠️ Buraco', congestion: '🚕 Congestionamento',
};
const SEVERITY_COLORS = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };

function Toast({ msg, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className="fixed bottom-6 right-6 z-50 bg-green-500/20 border border-green-500/40 text-green-300 text-sm font-semibold px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2">
      ✅ {msg}
    </div>
  );
}

function InlineReportForm({ onSuccess }) {
  const [form, setForm] = useState({ type: '', severity: 'medium', description: '' });
  const [location, setLocation] = useState('');
  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState('');
  
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerInstanceRef = useRef(null);

  useEffect(() => {
    const L = window.L;
    if (!L || !mapContainerRef.current || mapInstanceRef.current) return;

    const defaultCenter = [-27.5935, -48.5480];
    const map = L.map(mapContainerRef.current, {
      center: defaultCenter,
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    mapInstanceRef.current = map;

    const customIcon = L.divIcon({
      className: '',
      html: `
        <div style="
          width: 32px; height: 32px;
          background: #3b82f6;
          border: 2px solid #ffffff;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          box-shadow: 0 4px 12px rgba(0,0,0,0.5);
          display: flex; align-items: center; justify-content: center;
        ">
          <span style="transform: rotate(45deg); font-size: 14px; line-height: 1; display:block;">📍</span>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    map.on('click', async (e) => {
      const { lat: clickLat, lng: clickLng } = e.latlng;
      setLat(clickLat);
      setLng(clickLng);

      if (markerInstanceRef.current) {
        markerInstanceRef.current.setLatLng(e.latlng);
      } else {
        markerInstanceRef.current = L.marker(e.latlng, { icon: customIcon }).addTo(map);
      }

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${clickLat}&lon=${clickLng}&format=json`,
          { headers: { 'Accept-Language': 'pt-BR' } }
        );
        const data = await res.json();
        if (data && data.display_name) {
          setLocation(data.display_name);
        } else {
          setLocation(`Coordenadas: ${clickLat.toFixed(5)}, ${clickLng.toFixed(5)}`);
        }
      } catch (err) {
        setLocation(`Coordenadas: ${clickLat.toFixed(5)}, ${clickLng.toFixed(5)}`);
      }
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerInstanceRef.current = null;
    };
  }, []);

  const handleSubmit = async () => {
    if (!form.type) { setErr('Selecione o tipo de ocorrência.'); return; }
    if (!lat || !lng) { setErr('Marque o local clicando no mapa.'); return; }
    setErr(''); setSubmitting(true);
    try {
      const finalLocation = location || `Coordenadas: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      await api.incidents.create({ ...form, location: finalLocation, lat, lng });
      setForm({ type: '', severity: 'medium', description: '' });
      setLocation(''); setLat(null); setLng(null);
      onSuccess();
    } catch { setErr('Erro ao criar ocorrência. Verifique se está autenticado.'); }
    finally { setSubmitting(false); }
  };

  const field = "w-full bg-[#070d1a] border border-[#1e293b] rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors text-sm font-medium";

  return (
    <div className="rounded-xl border border-blue-500/20 p-5 space-y-4" style={{ background: 'rgba(59,130,246,0.04)' }}>
      <p className="text-sm font-semibold text-blue-400">Nova Ocorrência</p>
      {err && <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">⚠️ {err}</p>}
      
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <select className={field} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              <option value="">Tipo...</option>
              {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <select className={field} value={form.severity} onChange={e => setForm({ ...form, severity: e.target.value })}>
              {SEVERITIES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <input className={`${field} bg-[#040810] text-slate-400 border-dashed cursor-not-allowed`} placeholder="Localização obtida pelo mapa..." value={location} disabled readOnly />
            {lat && lng && <p className="text-xs text-blue-400 mt-1">📍 Selecionado: {lat.toFixed(5)}, {lng.toFixed(5)}</p>}
          </div>
          <textarea className={`${field} resize-none h-20`} placeholder="Descrição (opcional)..."
            value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <button onClick={handleSubmit} disabled={submitting}
            className="w-full py-3 rounded-xl bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2">
            {submitting ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Criando...</> : '📍 Criar Ocorrência'}
          </button>
        </div>
        <div className="flex flex-col space-y-2">
          <span className="text-xs text-slate-400 font-semibold">Marque o local no mapa clicando:</span>
          <div className="rounded-xl overflow-hidden flex-1 min-h-[220px]" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
            <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminPanel() {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('uf_token');
    if (!token) { navigate('/admin/login'); return; }
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const data = await api.incidents.list();
      setIncidents(data);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  const handleLogout = () => {
    localStorage.removeItem('uf_token');
    navigate('/');
  };

  const handleDelete = async (id, isRejection = false) => {
    setDeletingId(id);
    try {
      await api.incidents.delete(id);
      setIncidents(prev => prev.filter(i => i.id !== id));
      setToast(isRejection ? 'Solicitação de ocorrência rejeitada.' : 'Ocorrência excluída com sucesso.');
    } catch {
      setToast(isRejection ? 'Erro ao rejeitar ocorrência.' : 'Erro ao excluir ocorrência.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleResolve = async (id) => {
    try {
      await api.incidents.resolve(id);
      setToast('Ocorrência resolvida com sucesso.');
      fetchIncidents();
    } catch {
      setToast('Erro ao resolver ocorrência.');
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.incidents.approve(id);
      setToast('Ocorrência aprovada com sucesso! Agora está ativa.');
      fetchIncidents();
    } catch {
      setToast('Erro ao aprovar ocorrência.');
    }
  };

  const handleCreated = () => {
    setShowForm(false);
    setToast('Ocorrência criada com sucesso.');
    fetchIncidents();
  };

  const pendingIncidents = incidents.filter(i => i.status === 'pending');
  const activeOrResolvedIncidents = incidents.filter(i => i.status !== 'pending');

  const renderIncidentCard = (incident, isPendingList = false) => (
    <div key={incident.id} className="rounded-xl p-5 flex items-start gap-4 transition-all"
      style={{ background: 'rgba(13,22,38,0.8)', border: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1.5">
          <span className="text-sm font-semibold text-white">{TYPE_LABELS[incident.type] || incident.type}</span>
          <span className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{ background: `${SEVERITY_COLORS[incident.severity]}18`, color: SEVERITY_COLORS[incident.severity], border: `1px solid ${SEVERITY_COLORS[incident.severity]}30` }}>
            {incident.severity === 'high' ? 'Alto' : incident.severity === 'medium' ? 'Médio' : 'Baixo'}
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={incident.status === 'active' ? { background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' } : incident.status === 'pending' ? { background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)' } : { background: 'rgba(100,116,139,0.1)', color: '#94a3b8', border: '1px solid rgba(100,116,139,0.2)' }}>
            {incident.status === 'active' ? 'Ativa' : incident.status === 'pending' ? 'Pendente de Aprovação' : 'Resolvida'}
          </span>
          <span className="text-xs text-slate-600 ml-auto">#{incident.id}</span>
        </div>
        <p className="text-xs text-blue-400 truncate mb-1">📍 {incident.location}</p>
        {incident.description && <p className="text-xs text-slate-400 truncate">{incident.description}</p>}
        <div className="flex gap-4 mt-2 text-xs text-slate-600">
          <span>Reportado: {new Date(incident.reported_at).toLocaleString('pt-BR')}</span>
          {incident.lat && <span>lat: {incident.lat.toFixed(4)}, lng: {incident.lng.toFixed(4)}</span>}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {incident.status === 'pending' && (
          <button
            onClick={() => handleApprove(incident.id)}
            className="px-4 py-2 rounded-xl text-xs font-semibold transition-all"
            style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.25)', color: '#60a5fa' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.25)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(59,130,246,0.15)'; }}
          >
            Aprovar
          </button>
        )}
        {incident.status === 'active' && (
          <button
            onClick={() => handleResolve(incident.id)}
            className="px-4 py-2 rounded-xl text-xs font-semibold transition-all"
            style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', color: '#34d399' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(16,185,129,0.2)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(16,185,129,0.1)'; }}
          >
            Resolver
          </button>
        )}
        <button
          onClick={() => handleDelete(incident.id, incident.status === 'pending')}
          disabled={deletingId === incident.id}
          className="px-4 py-2 rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.2)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
        >
          {deletingId === incident.id ? '...' : incident.status === 'pending' ? 'Rejeitar' : 'Excluir'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen" style={{ background: '#060a14' }}>
      {toast && <Toast msg={toast} onClose={() => setToast('')} />}

      {/* Header */}
      <div className="sticky top-0 z-40 px-6 py-4 flex items-center justify-between" style={{ background: 'rgba(6,10,20,0.9)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-base" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)', boxShadow: '0 0 16px rgba(59,130,246,0.3)' }}>🛡️</div>
          <div>
            <h1 className="text-white font-bold text-lg leading-none">Painel Administrativo</h1>
            <p className="text-slate-500 text-xs mt-0.5">UrbanFlow — Florianópolis</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowForm(f => !f)}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition-all"
            style={{ background: showForm ? 'rgba(239,68,68,0.15)' : 'rgba(59,130,246,0.15)', border: showForm ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(59,130,246,0.3)', color: showForm ? '#f87171' : '#60a5fa' }}
          >
            {showForm ? '✕ Cancelar' : '＋ Nova Ocorrência'}
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}
          >
            Sair
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Inline form */}
        {showForm && <InlineReportForm onSuccess={handleCreated} />}

        {/* Stats bar */}
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <span className="font-semibold text-white text-base">{incidents.length}</span> ocorrências no total
          <span className="ml-auto px-3 py-1 rounded-full text-xs font-medium" style={{ background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }}>
            {incidents.filter(i => i.status === 'active').length} ativas
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)' }}>
            {pendingIncidents.length} pendentes
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ background: 'rgba(100,116,139,0.1)', color: '#94a3b8', border: '1px solid rgba(100,116,139,0.2)' }}>
            {incidents.filter(i => i.status === 'resolved').length} resolvidas
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Section 1: Pending Approvals */}
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span>
                Solicitações Pendentes de Aprovação ({pendingIncidents.length})
              </h2>
              {pendingIncidents.length === 0 ? (
                <div className="rounded-xl p-6 text-center border border-dashed border-[#1e293b]" style={{ background: 'rgba(13,22,38,0.3)' }}>
                  <p className="text-xs text-slate-500">🎉 Nenhuma ocorrência aguardando moderação no momento!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingIncidents.map(inc => renderIncidentCard(inc, true))}
                </div>
              )}
            </div>

            {/* Section 2: Approved/Resolved List */}
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span>
                Ocorrências Históricas & Ativas ({activeOrResolvedIncidents.length})
              </h2>
              {activeOrResolvedIncidents.length === 0 ? (
                <div className="rounded-xl p-6 text-center border border-dashed border-[#1e293b]" style={{ background: 'rgba(13,22,38,0.3)' }}>
                  <p className="text-xs text-slate-500">Nenhuma ocorrência registrada no banco.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeOrResolvedIncidents.map(inc => renderIncidentCard(inc, false))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
