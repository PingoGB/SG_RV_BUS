const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../db');
const authMiddleware = require('../authMiddleware');

// GET /api/incidents — all incidents sorted by reported_at DESC
router.get('/', (req, res) => {
  const db = readDB();
  const sorted = [...db.incidents].sort((a, b) => new Date(b.reported_at) - new Date(a.reported_at));
  res.json(sorted);
});

// GET /api/incidents/stats/summary
router.get('/stats/summary', (req, res) => {
  const db = readDB();
  const active = db.incidents.filter(i => i.status === 'active');
  const resolved = db.incidents.filter(i => i.status === 'resolved');
  const byType = db.incidents.reduce((acc, i) => { acc[i.type] = (acc[i.type] || 0) + 1; return acc; }, {});
  const bySeverity = active.reduce((acc, i) => { acc[i.severity] = (acc[i.severity] || 0) + 1; return acc; }, {});
  res.json({ total: db.incidents.length, active: active.length, resolved: resolved.length, byType, bySeverity });
});

// GET /api/incidents/:id
router.get('/:id', (req, res) => {
  const db = readDB();
  const incident = db.incidents.find(i => i.id === parseInt(req.params.id));
  if (!incident) return res.status(404).json({ error: 'Not found' });
  res.json(incident);
});

// POST /api/incidents — public can submit (creates 'pending'). Admin creates 'active'.
router.post('/', (req, res) => {
  const jwt = require('jsonwebtoken');
  const JWT_SECRET = 'uf_secret_2024_floripa';
  const db = readDB();
  const { type, description, location, lat, lng, severity } = req.body;
  if (!type || !location) return res.status(400).json({ error: 'type and location are required' });

  let finalLat = lat;
  let finalLng = lng;
  if (!finalLat || !finalLng) {
    finalLat = -27.5954 - (Math.random() * 0.05);
    finalLng = -48.5480 + (Math.random() * 0.05);
  }

  // Check if admin is submitting
  let status = 'pending';
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      jwt.verify(token, JWT_SECRET);
      status = 'active'; // Admin posts go live instantly
    } catch (e) {
      // invalid token, let it be pending
    }
  }

  const newIncident = {
    id: db._nextId.incidents++,
    type, description: description || '', location,
    lat: finalLat, lng: finalLng,
    severity: severity || 'medium',
    status,
    reported_at: new Date().toISOString(),
    resolved_at: null
  };
  db.incidents.push(newIncident);
  writeDB(db);
  res.status(201).json(newIncident);
});

// PATCH /api/incidents/:id/approve — protected: admin only
router.patch('/:id/approve', authMiddleware, (req, res) => {
  const db = readDB();
  const incident = db.incidents.find(i => i.id === parseInt(req.params.id));
  if (!incident) return res.status(404).json({ error: 'Not found' });
  incident.status = 'active';
  writeDB(db);
  res.json(incident);
});

// PATCH /api/incidents/:id/resolve — protected: admin only
router.patch('/:id/resolve', authMiddleware, (req, res) => {
  const db = readDB();
  const incident = db.incidents.find(i => i.id === parseInt(req.params.id));
  if (!incident) return res.status(404).json({ error: 'Not found' });
  incident.status = 'resolved';
  incident.resolved_at = new Date().toISOString();
  writeDB(db);
  res.json(incident);
});

// DELETE /api/incidents/:id — protected: admin only
router.delete('/:id', authMiddleware, (req, res) => {
  const db = readDB();
  const idx = db.incidents.findIndex(i => i.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  db.incidents.splice(idx, 1);
  writeDB(db);
  res.json({ success: true });
});

module.exports = router;
