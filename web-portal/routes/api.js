const express = require('express');
const router = express.Router();

// Proxy API calls to the main API server
const API_BASE_URL = process.env.API_URL || 'http://localhost:3000';

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'web-portal-api-proxy',
    timestamp: new Date().toISOString()
  });
});

// Proxy all other requests to the main API
router.use('*', (req, res) => {
  // For demo purposes, return mock data
  res.json({
    success: true,
    message: 'Web portal API proxy - use main API at http://localhost:3000',
    data: []
  });
});

module.exports = router;






