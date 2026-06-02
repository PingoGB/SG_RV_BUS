import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import StatCard from '../components/StatCard';
import IncidentCard from '../components/IncidentCard';
import RouteCard from '../components/RouteCard';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [s, i, r, a] = await Promise.all([
        api.incidents.stats(),
        api.incidents.list(),
        api.routes.list(),
        api.alerts.list(),
      ]);
      setStats(s);
      // Filter out 'pending' status incidents from showing up on the public Dashboard
      setIncidents(i.filter(inc => inc.status === 'active' || inc.status === 'resolved'));
      setRoutes(r);
      setAlerts(a);
      setError(false);
    } catch (e) {
      console.error(e);
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const t = setInterval(fetchAll, 30000);
    return () => clearInterval(t);
  }, [fetchAll]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAll();
  };

  const handleResolve = async (id) => {
    try {
      await api.incidents.resolve(id);
      fetchAll();
    } catch (e) {
      console.error('Falha ao resolver ocorrência:', e);
    }
  };

  const handleDismissAlert = async (id) => {
    try {
      await api.alerts.dismiss(id);
      setAlerts(prev => prev.filter(a => a.id !== id));
    } catch (e) {
      console.error('Falha ao descartar alerta:', e);
    }
  };

  const delayedRoutes = routes.filter(r => r.status !== 'normal').length;

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-96 gap-4">
      <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"
        style={{ boxShadow: '0 0 20px rgba(59,130,246,0.3)' }} />
      <p className="text-slate-400 text-sm font-medium">Carregando painel de controle...</p>
    </div>
  );

  if (error) return (
    <div className="rounded-2xl p-6 text-center max-w-lg mx-auto mt-12 space-y-4"
      style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.25)', boxShadow: '0 0 40px rgba(239,68,68,0.08)' }}>
      <span className="text-4xl block">⚠️</span>
      <h2 className="text-red-400 font-display font-bold text-lg">Erro na Conexão</h2>
      <p className="text-slate-400 text-sm">Não foi possível carregar as informações em tempo real. Verifique se o servidor backend está rodando.</p>
      <button
        onClick={() => { setLoading(true); fetchAll(); }}
        className="px-5 py-2 rounded-xl text-xs font-semibold transition-all hover:scale-105"
        style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}
      >
        Tentar novamente
      </button>
    </div>
  );

  const criticalAlerts = alerts.filter(a => a.severity === 'critical' && a.active);

  return (
    <div className="space-y-6">

      {/* Page header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-display font-bold text-white">Dashboard</h1>
            <span
              className="text-xs px-3 py-1 rounded-full font-semibold"
              style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.25)' }}
            >
              Florianópolis, SC
            </span>
          </div>
          <p className="text-slate-500 text-sm">Monitoramento em tempo real — atualiza automaticamente a cada 30s</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
          style={{ background: 'rgba(59,130,246,0.15)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.25)' }}
        >
          <span className={refreshing ? 'animate-spin' : ''}>🔄</span>
          Atualizar Agora
        </button>
      </div>

      {/* Critical alerts */}
      {criticalAlerts.map(alert => (
        <div
          key={alert.id}
          className="rounded-2xl p-4 flex items-start justify-between gap-3"
          style={{
            background: 'rgba(239,68,68,0.07)',
            border: '1px solid rgba(239,68,68,0.25)',
            boxShadow: '0 0 30px rgba(239,68,68,0.1)',
          }}
        >
          <div className="flex items-start gap-3">
            <span className="text-xl mt-0.5">🚨</span>
            <div>
              <p className="text-red-400 font-semibold text-sm mb-0.5">{alert.title}</p>
              <p className="text-slate-300 text-sm leading-relaxed">{alert.message}</p>
            </div>
          </div>
          <button
            onClick={() => handleDismissAlert(alert.id)}
            className="text-slate-500 hover:text-slate-200 text-xl leading-none transition-colors flex-shrink-0"
            aria-label="Fechar alerta"
          >
            &times;
          </button>
        </div>
      ))}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total de Ocorrências" value={stats?.total ?? 0}    icon="📊" color="blue"   />
        <StatCard title="Ocorrências Ativas"   value={stats?.active ?? 0}   icon="⚠️" color="red"    />
        <StatCard title="Linhas com Problema"  value={delayedRoutes}         icon="🚌" color="yellow" />
        <StatCard title="Resolvidas"           value={stats?.resolved ?? 0} icon="✅" color="green"  />
      </div>

      {/* Main content grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Incidents */}
        <div>
          <h2 className="text-sm font-display font-semibold text-white mb-3 flex items-center gap-2.5 uppercase tracking-wider">
            <span className="w-1 h-4 rounded-full bg-blue-500 inline-block flex-shrink-0" />
            Ocorrências Recentes
          </h2>
          <div className="space-y-3">
            {incidents.slice(0, 5).map(i => (
              <IncidentCard key={i.id} incident={i} onResolve={handleResolve} />
            ))}
            {incidents.length === 0 && (
              <p className="text-slate-500 text-sm py-6 text-center">Nenhuma ocorrência registrada no sistema.</p>
            )}
          </div>
        </div>

        {/* Routes */}
        <div>
          <h2 className="text-sm font-display font-semibold text-white mb-3 flex items-center gap-2.5 uppercase tracking-wider">
            <span className="w-1 h-4 rounded-full bg-violet-500 inline-block flex-shrink-0" />
            Status das Linhas
          </h2>
          <div className="space-y-3">
            {routes.map(r => (
              <RouteCard key={r.id} route={r} />
            ))}
            {routes.length === 0 && (
              <p className="text-slate-500 text-sm py-6 text-center">Nenhuma linha registrada.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
