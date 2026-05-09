const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');
const fabricService = require('../services/fabricService');
const logger = require('../utils/logger');

// Ensure QR codes directory exists
const qrCodesDir = path.join(__dirname, '..', 'qr-codes');
if (!fs.existsSync(qrCodesDir)) {
  fs.mkdirSync(qrCodesDir, { recursive: true });
}

/**
 * @route   POST /api/qr/generate
 * @desc    Generate QR code for a collection/batch
 * @access  Public
 */
router.post('/generate', async (req, res) => {
  try {
    const { collectionId, batchNumber, metadata } = req.body;
    
    if (!collectionId) {
      return res.status(400).json({
        success: false,
        message: 'Collection ID is required'
      });
    }

    // Get collection data to verify it exists
    const collection = await fabricService.getCollectionEvent(collectionId);
    
    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Collection not found'
      });
    }

    // Generate unique QR code identifier
    const qrCodeId = `AYUR_${collectionId}_${Date.now()}`;
    
    // Create QR code data with provenance URL
    const qrData = {
      id: qrCodeId,
      collectionId: collectionId,
      batchNumber: batchNumber || collectionId,
      url: `http://localhost:3001/consumer?batch=${collectionId}`,
      species: collection.species,
      generatedAt: new Date().toISOString()
    };

    // Generate QR code image
    const qrCodePath = path.join(qrCodesDir, `${qrCodeId}.png`);
    await QRCode.toFile(qrCodePath, JSON.stringify(qrData), {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    // Generate QR code as base64 for immediate display
    const qrCodeBase64 = await QRCode.toDataURL(JSON.stringify(qrData), {
      width: 300,
      margin: 2
    });

    logger.info(`QR code generated for collection ${collectionId}`);

    res.json({
      success: true,
      data: {
        qrCodeId,
        collectionId,
        batchNumber: qrData.batchNumber,
        qrCodeUrl: `/qr-codes/${qrCodeId}.png`,
        qrCodeBase64,
        scanUrl: qrData.url,
        productInfo: {
          species: collection.species,
          collectorId: collection.collectorId,
          quantity: collection.quantity,
          unit: collection.unit
        },
        generatedAt: qrData.generatedAt
      }
    });

  } catch (error) {
    logger.error('Error generating QR code:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate QR code',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/qr/lookup/:qrCodeId
 * @desc    Lookup product by QR code
 * @access  Public
 */
router.get('/lookup/:qrCodeId', async (req, res) => {
  try {
    const { qrCodeId } = req.params;
    
    // Extract collection ID from QR code
    const parts = qrCodeId.split('_');
    if (parts.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Invalid QR code format'
      });
    }

    const collectionId = parts.slice(1, -1).join('_');
    
    // Get collection data
    const collection = await fabricService.getCollectionEvent(collectionId);
    
    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
        found: false
      });
    }

    res.json({
      success: true,
      data: {
        qrCodeId,
        collectionId: collection.id,
        species: collection.species,
        collectorId: collection.collectorId,
        location: {
          latitude: collection.latitude,
          longitude: collection.longitude
        },
        quantity: collection.quantity,
        unit: collection.unit,
        harvestMethod: collection.harvestMethod,
        status: collection.status || 'COLLECTED',
        createdAt: collection.createdAt,
        verified: true,
        found: true,
        provenanceUrl: `/consumer?batch=${collection.id}`
      }
    });

  } catch (error) {
    logger.error('Error looking up QR code:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to lookup QR code',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/qr/batch/:batchNumber
 * @desc    Get QR codes for a batch
 * @access  Public
 */
router.get('/batch/:batchNumber', async (req, res) => {
  try {
    const { batchNumber } = req.params;
    
    // In a real implementation, you would store QR code metadata in the database
    // For now, return a list based on collections
    const collections = await fabricService.getAllCollectionEvents();
    const batchCollections = collections.filter(c => 
      c.id === batchNumber || c.batchNumber === batchNumber
    );

    if (batchCollections.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No QR codes found for this batch'
      });
    }

    const qrCodes = batchCollections.map(collection => ({
      collectionId: collection.id,
      species: collection.species,
      qrCodeUrl: `/qr-codes/AYUR_${collection.id}_*.png`,
      scanUrl: `http://localhost:3001/consumer?batch=${collection.id}`
    }));

    res.json({
      success: true,
      data: qrCodes,
      count: qrCodes.length
    });

  } catch (error) {
    logger.error('Error getting batch QR codes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get batch QR codes',
      error: error.message
    });
  }
});

module.exports = router;

