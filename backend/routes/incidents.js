const express = require('express');
const router = express.Router();
const Incident = require('../models/incident');
const mongoose = require('mongoose');

// POST /incidents - create a new incident
router.post('/', async (req, res, next) => {
  try {
    const { title, amrNumber, priority } = req.body;
    if (!title || !amrNumber || !priority) {
      return res.status(400).json({ error: 'title, amrNumber and priority are required' });
    }

    // Always start with OPEN
    const incident = new Incident({ title, amrNumber, priority, status: 'OPEN' });
    await incident.save();
    res.status(201).json(incident);
  } catch (err) {
    // Duplicate key error for unique amrNumber
    if (err.code === 11000) return res.status(409).json({ error: 'amrNumber must be unique' });
    next(err);
  }
});

// GET /incidents - list all incidents (supports filters: ?status=OPEN&amrNumber=AMR-01)
router.get('/', async (req, res, next) => {
  try {
    const { status, amrNumber } = req.query;
    const filter = {};
    if (status && ['OPEN','IN_PROGRESS','RESOLVED'].includes(status)) filter.status = status;
    if (amrNumber && typeof amrNumber === 'string' && amrNumber.trim() !== '') {
      // support partial, case-insensitive match
      filter.amrNumber = { $regex: amrNumber.trim(), $options: 'i' };
    }

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });
    res.json(incidents);
  } catch (err) {
    next(err);
  }
});

// Allowed transitions
const allowed = {
  OPEN: ['IN_PROGRESS'],
  IN_PROGRESS: ['RESOLVED'],
  RESOLVED: []
};

// PATCH /incidents/:id/status - update status
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, rca } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'Invalid id' });
    if (!status || !['OPEN','IN_PROGRESS','RESOLVED'].includes(status)) return res.status(400).json({ error: 'Invalid status' });

    const incident = await Incident.findById(id);
    if (!incident) return res.status(404).json({ error: 'Incident not found' });

    // Ensure correct transition
    if (incident.status === status) return res.json(incident);
    const allowedNext = allowed[incident.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({ error: `Invalid status transition from ${incident.status} to ${status}` });
    }

    // If resolving, require RCA
    if (status === 'RESOLVED' && (!rca || rca.trim() === '')) {
      return res.status(400).json({ error: 'RCA is required when resolving an incident' });
    }

    incident.status = status;
    if (rca) incident.rca = rca;

    await incident.save();
    res.json(incident);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
