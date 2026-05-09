const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const logger = require('./utils/logger');
const fabricService = require('./services/fabricService');
const collectionRoutes = require('./routes/collection');
const processingRoutes = require('./routes/processing');
const qualityRoutes = require('./routes/quality');
const provenanceRoutes = require('./routes/provenance');
const qrRoutes = require('./routes/qr');
const dashboardRoutes = require('./routes/dashboard');
const recallRoutes = require('./routes/recall');
const batchRoutes = require('./routes/batch');
const reportsRoutes = require('./routes/reports');
const distributorRoutes = require('./routes/distributors');
const retailerRoutes = require('./routes/retailers');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3001', 'http://127.0.0.1:3001', 'http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/qr-codes', express.static(path.join(__dirname, 'qr-codes')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    services: {
      fabric: fabricService.isConnected() ? 'connected' : 'disconnected'
    }
  });
});

// API Routes
app.use('/api/collections', collectionRoutes);
app.use('/api/processing', processingRoutes);
app.use('/api/quality', qualityRoutes);
app.use('/api/provenance', provenanceRoutes);
app.use('/api/qr', qrRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/recalls', recallRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/distributors', distributorRoutes);
app.use('/api/retailers', retailerRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource was not found'
  });
});

// Initialize Fabric connection
async function initializeFabric() {
  try {
    await fabricService.initialize();
    logger.info('Fabric service initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize Fabric service:', error);
    process.exit(1);
  }
}

// Start server
async function startServer() {
  await initializeFabric();
  
  app.listen(PORT, () => {
    logger.info(`AyurChain API server running on port ${PORT}`);
    logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.info(`Health check: http://localhost:${PORT}/health`);
  });
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down gracefully...');
  await fabricService.disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down gracefully...');
  await fabricService.disconnect();
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

startServer().catch(error => {
  logger.error('Failed to start server:', error);
  process.exit(1);
});

module.exports = app;

