const express = require('express');
const Url = require('../models/Url');
const HealthCheck = require('../models/HealthCheck');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { url } = req.body;

    if (!url || typeof url !== 'string' || !url.trim()) {
      return res.status(400).json({ error: 'url is required' });
    }

    const saved = await Url.create({ url: url.trim() });
    res.status(201).json(saved);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'URL already exists' });
    }
    res.status(500).json({ error: 'Failed to create URL' });
  }
});

router.get('/', async (_req, res) => {
  try {
    const urls = await Url.find().sort({ createdAt: -1 });
    res.json(urls);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch URLs' });
  }
});

router.get('/:id/history', async (req, res) => {
  try {
    const checks = await HealthCheck.find({ url: req.params.id })
      .sort({ checkedAt: -1 })
      .limit(50);
    res.json(checks);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid URL id' });
    }
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

router.delete('/:id/history', async (req, res) => {
  try {
    const urlExists = await Url.exists({ _id: req.params.id });
    if (!urlExists) {
      return res.status(404).json({ error: 'URL not found' });
    }
    await HealthCheck.deleteMany({ url: req.params.id });
    res.json({ message: 'History cleared' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid URL id' });
    }
    res.status(500).json({ error: 'Failed to clear history' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Url.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: 'URL not found' });
    }

    res.json({ message: 'URL deleted', id: deleted._id });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid URL id' });
    }
    res.status(500).json({ error: 'Failed to delete URL' });
  }
});

module.exports = router;
