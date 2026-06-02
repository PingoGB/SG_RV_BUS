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
  { value: 'low',    label: '🟢 Baixo — Situação controlada' },
  { value: 'medium', label: '🟡 Médio — Atenção necessária' },
  { value: 'high',   label: '🔴 Alto — Urgente' },
];

export default function ReportIncident() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ type: '', severity: 'medium', description: '' });
  const [location, setLocation] = useState('');
  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);
  const [status, setStatus] = useState(null); // null | 'loading' | 'success' | 'error'
  const [errorMsg, setErrorMsg] = useState('');
  
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerInstanceRef = useRef(null);

  // Initialize Leaflet Map
  useEffect(() => {
    const L = window.L;
    if (!L || !mapContainerRef.current || mapInstanceRef.current) return;

    // Florianópolis coordinates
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

    // Custom Icon for user selection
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

    // Map click handler to select point and fetch reverse geocoding address
    map.on('click', async (e) => {
      const { lat: clickLat, lng: clickLng } = e.latlng;
      setLat(clickLat);
      setLng(clickLng);

      if (markerInstanceRef.current) {
        markerInstanceRef.current.setLatLng(e.latlng);
      } else {
        markerInstanceRef.current = L.marker(e.latlng, { icon: customIcon }).addTo(map);
      }

      // Reverse geocode to populate the Location field automatically
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${clickLat}&lon=${clickLng}&format=json`,
          { headers: { 'Accept-Language': 'pt-BR' } }
        );
        const data = await res.json();
        if (data && data.display_name) {
          // Clean up address (Florianópolis results often have highly nested names, keep readable)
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
    if (!form.type) {
      setErrorMsg('Por favor, selecione o tipo de ocorrência.');
      setStatus('error');
      return;
    }
    if (!lat || !lng) {
      setErrorMsg('Marque no mapa o local exato da ocorrência clicando em qualquer ponto.');
      setStatus('error');
      return;
    }
    setStatus('loading');
    setErrorMsg('');
    try {
      const finalLocation = location || `Coordenadas: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      await api.incidents.create({ ...form, location: finalLocation, lat, lng });
      setStatus('success');
      setTimeout(() => navigate('/'), 2000);
    } catch (e) {
      console.error(e);
      setErrorMsg('Erro ao registrar ocorrência. Tente novamente.');
      setStatus('error');
    }
  };

  const field = "w-full bg-[#0a0f1e] border border-[#1e293b] rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors text-sm font-medium";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">Reportar Ocorrência</h1>
        <p className="text-slate-400 text-sm mt-1">Selecione o local exato diretamente no mapa interativo abaixo</p>
      </div>

      {status === 'success' && (
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 flex items-center gap-3 shadow-lg animate-pulse">
          <span className="text-2xl">⏳</span>
          <div>
            <p className="text-blue-400 font-semibold">Ocorrência enviada ao administrador, aguardando aprovação</p>
            <p className="text-slate-400 text-sm">Redirecionando para o Dashboard em instantes...</p>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm font-medium shadow-lg">
          ⚠️ {errorMsg}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Left Side: Form */}
        <div className="bg-[#1a2235] rounded-xl border border-[#1e293b] p-6 space-y-5 shadow-2xl">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Tipo de Ocorrência *</label>
            <select className={field} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              <option value="">Selecione o tipo...</option>
              {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Severidade</label>
            <select className={field} value={form.severity} onChange={e => setForm({ ...form, severity: e.target.value })}>
              {SEVERITIES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Localização / Endereço Obtido</label>
            <input
              className={`${field} bg-[#060a14] text-slate-400 border-dashed cursor-not-allowed`}
              value={location}
              placeholder="Clique no mapa ao lado para preencher a localização..."
              disabled
              readOnly
            />
            {lat && lng && (
              <p className="text-xs text-blue-400 font-medium mt-1">
                📍 Selecionado: {lat.toFixed(5)}, {lng.toFixed(5)}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Descrição <span className="text-slate-500">(opcional)</span></label>
            <textarea
              className={`${field} resize-none h-24`}
              placeholder="Descreva o ocorrido com mais detalhes..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={status === 'loading' || status === 'success'}
            className="w-full py-3.5 rounded-xl bg-blue-500 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
          >
            {status === 'loading'
              ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Enviando...</>
              : '📍 Registrar Ocorrência'}
          </button>
        </div>

        {/* Right Side: Map Selection */}
        <div className="flex flex-col space-y-3">
          <label className="block text-sm font-semibold text-slate-300">Marcar local no mapa *</label>
          <div
            className="rounded-xl overflow-hidden flex-1 min-h-[350px] md:min-h-[450px]"
            style={{
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 4px 32px rgba(0,0,0,0.5)',
            }}
          >
            <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            ℹ️ Navegue pelo mapa acima e dê um clique simples onde aconteceu a ocorrência. O endereço correspondente será buscado de forma reversa automaticamente.
          </p>
        </div>
      </div>
    </div>
  );
}
