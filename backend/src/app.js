const express = require('express');
const urlRoutes = require('./routes/url.routes');

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/urls', urlRoutes);

module.exports = app;
