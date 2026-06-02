import { useState, useEffect } from 'react';
import { api } from '../api';
import RouteCard from '../components/RouteCard';

const FILTERS = [
  { value: 'all',       label: 'Todas' },
  { value: 'normal',    label: '🟢 Normal' },
  { value: 'delayed',   label: '🟡 Atrasadas' },
  { value: 'suspended', label: '🔴 Suspensas' },
];

export default function RoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchRoutes = async () => {
    try {
      const data = await api.routes.list();
      setRoutes(data);
      setError(false);
    } catch (e) {
      console.error(e);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const filtered = filter === 'all' ? routes : routes.filter(r => r.status === filter);

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-96">
      <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-slate-400 mt-4 text-sm font-medium">Carregando linhas municipais...</p>
    </div>
  );

  if (error) return (
    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center max-w-lg mx-auto mt-12 space-y-4 shadow-xl">
      <span className="text-4xl block">🚌</span>
      <h2 className="text-red-400 font-display font-bold text-lg">Erro ao consultar Linhas</h2>
      <p className="text-slate-400 text-sm">Não foi possível recuperar o status em tempo real da frota de ônibus. Certifique-se de que o backend está funcionando.</p>
      <button onClick={() => { setLoading(true); fetchRoutes(); }} className="px-4 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-xs font-semibold border border-red-500/30 transition-colors">
        Tentar novamente
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Linhas de Ônibus</h1>
          <p className="text-slate-400 text-sm mt-1">Status em tempo real das linhas municipais</p>
        </div>
        <button onClick={() => { setLoading(true); fetchRoutes(); }} className="px-4 py-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-all rounded-lg text-xs font-semibold self-start sm:self-center">
          🔄 Atualizar Status
        </button>
      </div>

      <div className="flex gap-2 flex-wrap bg-[#111827] p-2 rounded-xl border border-[#1e293b] self-start inline-flex">
        {FILTERS.map(f => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${filter === f.value ? 'bg-blue-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {filtered.map(r => <RouteCard key={r.id} route={r} />)}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 bg-[#1a2235] border border-[#1e293b] rounded-xl text-slate-500 font-medium">Nenhuma linha encontrada com o filtro selecionado.</div>
      )}
    </div>
  );
}
