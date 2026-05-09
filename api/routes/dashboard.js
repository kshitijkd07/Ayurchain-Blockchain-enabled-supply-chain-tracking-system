const express = require('express');
const router = express.Router();

// Get dashboard statistics
router.get('/stats', (req, res) => {
  res.json({
    success: true,
    data: {
      totalCollections: 150,
      totalProcessing: 120,
      totalTests: 100,
      totalProducts: 80,
      complianceRate: 95,
      activeRegions: 12,
      collectionsBySpecies: {
        'Ashwagandha': 45,
        'Brahmi': 30,
        'Tulsi': 25,
        'Neem': 20,
        'Amla': 15,
        'Turmeric': 15
      },
      qualityMetrics: {
        passRate: 95,
        avgGrade: 'A',
        totalTests: 100,
        failedTests: 5
      },
      recentActivity: [
        {
          id: 'ACT_001',
          type: 'collection',
          title: 'New collection: Ashwagandha',
          timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
          icon: '🌿'
        },
        {
          id: 'ACT_002',
          type: 'processing',
          title: 'Processing: Drying completed',
          timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
          icon: '⚙️'
        },
        {
          id: 'ACT_003',
          type: 'quality',
          title: 'Quality test: Physical tests passed',
          timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
          icon: '🔬'
        }
      ]
    }
  });
});

module.exports = router;






