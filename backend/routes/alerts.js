const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../db');

router.get('/', (req, res) => {
  const db = readDB();
  res.json(db.alerts.filter(a => a.active));
});

router.post('/', (req, res) => {
  const db = readDB();
  const { title, message, severity } = req.body;
  if (!title || !message) return res.status(400).json({ error: 'title and message are required' });
  const alert = { id: db._nextId.alerts++, title, message, severity: severity || 'info', active: true, created_at: new Date().toISOString() };
  db.alerts.push(alert);
  writeDB(db);
  res.status(201).json(alert);
});

router.delete('/:id', (req, res) => {
  const db = readDB();
  const alert = db.alerts.find(a => a.id === parseInt(req.params.id));
  if (!alert) return res.status(404).json({ error: 'Not found' });
  alert.active = false;
  writeDB(db);
  res.json({ success: true });
});

module.exports = router;
