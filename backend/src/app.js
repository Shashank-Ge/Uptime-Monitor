const express = require('express');
const cors = require('cors');
const urlRoutes = require('./routes/url.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/urls', urlRoutes);

module.exports = app;
