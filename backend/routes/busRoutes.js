const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../db');

router.get('/', (req, res) => {
  const db = readDB();
  res.json(db.busRoutes);
});

router.patch('/:id', (req, res) => {
  const db = readDB();
  const route = db.busRoutes.find(r => r.id === parseInt(req.params.id));
  if (!route) return res.status(404).json({ error: 'Not found' });
  const { status, delay_minutes } = req.body;
  if (status !== undefined) route.status = status;
  if (delay_minutes !== undefined) route.delay_minutes = delay_minutes;
  writeDB(db);
  res.json(route);
});

module.exports = router;
