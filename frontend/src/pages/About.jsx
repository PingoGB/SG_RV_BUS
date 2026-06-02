export default function About() {
  const stats = [
    { value: '2h',   label: 'tempo médio perdido por dia no trânsito por trabalhadores de Florianópolis (IBGE 2022)' },
    { value: '340%', label: 'aumento no fluxo de veículos na ilha na temporada de verão' },
    { value: '74%',  label: 'dos usuários insatisfeitos com informações sobre o transporte público de Florianópolis' },
  ];

  const features = [
    { icon: '🗺️', title: 'Mapa de Ocorrências',  desc: 'Visualize acidentes, alagamentos e bloqueios em tempo real no mapa da cidade.' },
    { icon: '🚌', title: 'Status das Linhas',      desc: 'Acompanhe atrasos, suspensões e frequência de todas as linhas de ônibus.' },
    { icon: '📍', title: 'Reporte Colaborativo',   desc: 'Cidadãos reportam problemas diretamente pelo app, alimentando o sistema em tempo real.' },
    { icon: '🔔', title: 'Alertas Inteligentes',   desc: 'Notificações proativas sobre situações críticas como chuvas e interdições.' },
    { icon: '📊', title: 'Dashboard Unificado',    desc: 'Prefeituras e gestores acompanham todas as métricas em um único painel.' },
    { icon: '📈', title: 'Análise de Dados',       desc: 'Relatórios e KPIs para tomada de decisão baseada em evidências.' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-12">

      {/* Hero */}
      <div className="text-center space-y-4 py-8">
        <div className="text-6xl animate-bounce">🚦</div>
        <h1 className="text-4xl font-display font-bold text-white tracking-tight">UrbanFlow</h1>
        <p className="text-xl text-blue-400 font-semibold font-display">Mobilidade Urbana Inteligente</p>
        <p className="text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Plataforma colaborativa de monitoramento urbano que conecta cidadãos, transporte público e gestores municipais
          para transformar a mobilidade de Florianópolis e cidades brasileiras.
        </p>
      </div>

      {/* Problem */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }} className="pt-8">
        <h2 className="text-xl font-display font-bold text-white mb-4">O Problema</h2>
        <p className="text-slate-400 mb-6 leading-relaxed">
          Florianópolis e cidades brasileiras enfrentam uma crise silenciosa de mobilidade urbana. Sem acesso a informações
          em tempo real, cidadãos perdem horas valiosas no trânsito, gestores municipais respondem com atraso às emergências
          e o transporte público opera no escuro.
        </p>
        <div className="grid md:grid-cols-3 gap-4">
          {stats.map((s, i) => (
            <div
              key={i}
              className="rounded-2xl p-5 text-center card-hover"
              style={{
                background: 'rgba(13,22,38,0.9)',
                border: '1px solid rgba(59,130,246,0.15)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
              }}
            >
              <p className="text-3xl font-display font-bold text-blue-400 mb-2">{s.value}</p>
              <p className="text-slate-400 text-xs leading-relaxed font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }} className="pt-8">
        <h2 className="text-xl font-display font-bold text-white mb-6">A Solução</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <div
              key={i}
              className="rounded-2xl p-5 card-hover"
              style={{
                background: 'rgba(13,22,38,0.9)',
                border: '1px solid rgba(255,255,255,0.06)',
                boxShadow: '0 2px 16px rgba(0,0,0,0.25)',
              }}
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-display font-semibold text-white mb-1.5 text-sm">{f.title}</h3>
              <p className="text-slate-400 text-xs leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Business model */}
      <div
        className="rounded-2xl p-6 grid md:grid-cols-2 gap-6"
        style={{
          background: 'rgba(13,22,38,0.9)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderLeft: '4px solid #3b82f6',
          boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
        }}
      >
        <div>
          <h2 className="text-lg font-display font-bold text-white mb-2">💼 B2B SaaS — Prefeituras</h2>
          <p className="text-slate-400 text-xs leading-relaxed">
            Licenciamento mensal para municípios com dashboard de gestão completo, relatórios analíticos
            e APIs de integração aberta com sistemas existentes.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-display font-bold text-white mb-2">🚌 Integração com Operadoras</h2>
          <p className="text-slate-400 text-xs leading-relaxed">
            Parcerias estratégicas com empresas de transporte público locais para alimentação automática
            de dados da frota de ônibus e monetização por demanda de uso de APIs.
          </p>
        </div>
      </div>

      {/* Tech stack */}
      <div
        className="rounded-2xl p-6"
        style={{
          background: 'rgba(13,22,38,0.9)',
          border: '1px solid rgba(255,255,255,0.07)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
        }}
      >
        <h2 className="text-lg font-display font-bold text-white mb-4">Stack Tecnológico</h2>
        <div className="flex flex-wrap gap-2">
          {['React', 'Vite', 'Tailwind CSS', 'Leaflet.js', 'Node.js', 'Express', 'JSON Database (fs)', 'React Router'].map(t => (
            <span
              key={t}
              className="px-3.5 py-1.5 rounded-xl text-slate-300 text-xs font-semibold"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Impact */}
      <div
        className="rounded-2xl p-6 text-center"
        style={{
          background: 'rgba(13,22,38,0.9)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderBottom: '4px solid #10b981',
          boxShadow: '0 0 40px rgba(16,185,129,0.06)',
        }}
      >
        <h2 className="text-xl font-display font-bold text-white mb-6">Impacto Esperado</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-3xl font-display font-bold text-green-400">40%</p>
            <p className="text-slate-400 text-[10px] sm:text-xs mt-2 font-medium">
              redução no tempo de resposta a incidentes graves
            </p>
          </div>
          <div>
            <p className="text-3xl font-display font-bold text-blue-400">80%</p>
            <p className="text-slate-400 text-[10px] sm:text-xs mt-2 font-medium">
              dos usuários satisfeitos com informações integradas
            </p>
          </div>
          <div>
            <p className="text-3xl font-display font-bold text-yellow-400">1/3</p>
            <p className="text-slate-400 text-[10px] sm:text-xs mt-2 font-medium">
              redução nos prejuízos por trânsito evitável
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
