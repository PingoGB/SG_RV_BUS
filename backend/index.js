const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { readDB } = require('./db');

const JWT_SECRET = 'uf_secret_2024_floripa';
const ADMIN_EMAIL = 'admin@urbanflow.floripa';
const ADMIN_PASSWORD = 'Floripa@2024!';

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Initialize DB on startup (creates db.json with seed data if missing)
readDB();

// POST /api/auth/login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '8h' });
    return res.json({ token });
  }
  return res.status(401).json({ error: 'Credenciais inválidas' });
});

app.use('/api/incidents', require('./routes/incidents'));
app.use('/api/routes', require('./routes/busRoutes'));
app.use('/api/alerts', require('./routes/alerts'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

const PORT = 3001;
app.listen(PORT, () => console.log(`UrbanFlow API running on http://localhost:${PORT}`));
