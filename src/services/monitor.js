const cron = require('node-cron');
const axios = require('axios');
const Url = require('../models/Url');
const HealthCheck = require('../models/HealthCheck');

async function checkUrl(urlDoc) {
  const start = Date.now();
  let status = 'DOWN';
  let httpStatusCode = null;
  let responseTimeMs = null;

  try {
    const response = await axios.get(urlDoc.url, { timeout: 10000 });
    responseTimeMs = Date.now() - start;
    httpStatusCode = response.status;
    status = httpStatusCode >= 200 && httpStatusCode < 400 ? 'UP' : 'DOWN';
  } catch (err) {
    responseTimeMs = Date.now() - start;
    httpStatusCode = err.response?.status ?? null;
  }

  // Save health check record
  await HealthCheck.create({
    url: urlDoc._id,
    status,
    responseTimeMs,
    httpStatusCode,
    checkedAt: new Date(),
  });

  // Update the URL document with latest result
  await Url.findByIdAndUpdate(urlDoc._id, {
    status,
    responseTimeMs,
    httpStatusCode,
    lastCheckedAt: new Date(),
  });

  console.log(`[monitor] ${urlDoc.url} → ${status} (${httpStatusCode}, ${responseTimeMs}ms)`);
}

async function runChecks() {
  try {
    const urls = await Url.find({ isActive: true });
    if (!urls.length) return;
    await Promise.allSettled(urls.map(checkUrl));
  } catch (err) {
    console.error('[monitor] Error fetching URLs:', err.message);
  }
}

function startMonitor() {
  // Run every 60 seconds
  cron.schedule('*/1 * * * *', runChecks);
  console.log('[monitor] Background monitoring started (every 60s)');
}

module.exports = { startMonitor };
