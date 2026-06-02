const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'db.json');

const SEED_DATA = {
  incidents: [],
  busRoutes: [
    { id: 1, line_number: '101', name: 'Centro / TICEN', origin: 'Terminal Centro (TICEN)', destination: 'Praça XV', frequency_minutes: 10, status: 'normal', delay_minutes: 0 },
    { id: 2, line_number: '183', name: 'Canasvieiras / TICEN', origin: 'Terminal Canasvieiras (TICAN)', destination: 'Terminal Centro (TICEN)', frequency_minutes: 15, status: 'delayed', delay_minutes: 18 },
    { id: 3, line_number: '210', name: 'UFSC / Centro', origin: 'Terminal UFSC (TIUFSC)', destination: 'Terminal Centro (TICEN)', frequency_minutes: 8, status: 'normal', delay_minutes: 0 },
    { id: 4, line_number: '330', name: 'Lagoa da Conceição / Centro', origin: 'Terminal Lagoa (TILAG)', destination: 'Terminal Centro (TICEN)', frequency_minutes: 20, status: 'delayed', delay_minutes: 25 },
    { id: 5, line_number: '360', name: 'Ingleses / TICEN', origin: 'Terminal Ingleses (TIING)', destination: 'Terminal Centro (TICEN)', frequency_minutes: 20, status: 'suspended', delay_minutes: 0 },
    { id: 6, line_number: '408', name: 'Cacupé / Agronômica', origin: 'Cacupé', destination: 'Terminal TITRI', frequency_minutes: 25, status: 'normal', delay_minutes: 0 },
    { id: 7, line_number: '470', name: 'Jurerê / TICEN', origin: 'Jurerê Internacional', destination: 'Terminal Centro (TICEN)', frequency_minutes: 30, status: 'normal', delay_minutes: 0 },
    { id: 8, line_number: '500', name: 'Continente / Estreito', origin: 'Terminal Estreito (TIEST)', destination: 'Terminal Centro (TICEN)', frequency_minutes: 12, status: 'delayed', delay_minutes: 12 }
  ],
  alerts: [
    { id: 1, title: 'Alerta de Vento Sul Intenso', message: 'Rajadas de vento acima de 60 km/h previstas para o norte da ilha. Motoristas de veículos altos devem redobrar atenção na SC-401 e nas pontes.', severity: 'critical', active: true, created_at: new Date(Date.now() - 1000*60*20).toISOString() },
    { id: 2, title: 'Operação Verão — Trânsito Intenso', message: 'Fluxo de veículos 3x acima do normal nas vias de acesso às praias do norte. Evite SC-401 entre 10h e 14h.', severity: 'warning', active: true, created_at: new Date(Date.now() - 1000*60*60*3).toISOString() },
    { id: 3, title: 'Linha 360 Suspensa Temporariamente', message: 'A linha Ingleses/TICEN está suspensa por conta de manutenção na frota. Previsão de retorno: 18h.', severity: 'info', active: true, created_at: new Date(Date.now() - 1000*60*60*5).toISOString() }
  ],
  _nextId: { incidents: 1, busRoutes: 9, alerts: 4 }
};

function readDB() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(SEED_DATA, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

module.exports = { readDB, writeDB };
