# 🚀 AyurChain Deployment Guide

Complete guide to deploy and run the AyurChain blockchain traceability system.

---

## ✅ System Status

All major features have been implemented and tested:

- ✅ Hyperledger Fabric Network (Running)
- ✅ Smart Contracts Deployed (4 contracts)
- ✅ REST API Server (Port 3000)
- ✅ Web Portal (Port 3001)
- ✅ Consumer Portal
- ✅ Collector DApp (Mobile-optimized)
- ✅ Admin Dashboard
- ✅ QR Code Generation
- ✅ Provenance API
- ✅ Processing & Quality APIs

---

## 🎯 Quick Start

### 1. Verify Services Are Running

```bash
# Check API Server
curl http://localhost:3000/health

# Check Web Portal
curl http://localhost:3001/health

# Check Fabric Network
cd fabric-samples/test-network
./network.sh status
```

### 2. Access Web Applications

Open your browser and visit:

1. **Main Landing Page**: http://localhost:3001/
2. **Consumer Portal**: http://localhost:3001/consumer
3. **Collector DApp**: http://localhost:3001/collector-app
4. **Admin Dashboard**: http://localhost:3001/admin
5. **QR Manager**: http://localhost:3001/qr-manager

---

## 🔧 Testing the System

### Test 1: Create a Collection (via Collector DApp)

1. Open http://localhost:3001/collector-app
2. Click "Get Current Location" (allow browser location access)
3. Fill in collection details:
   - Collection ID: `COLL_TEST_` + current timestamp
   - Collector ID: `FARM_TEST`
   - Species: Select from dropdown
   - Quantity: `25`
   - Unit: `kg`
   - Harvest Method: `cultivated`
4. Click "Record Collection Event"
5. Verify success message

### Test 2: View Collection in Admin Dashboard

1. Open http://localhost:3001/admin
2. Verify the new collection appears in "Recent Collections" table
3. Check that statistics are updated
4. View top species and collectors

### Test 3: Generate QR Code

1. Open http://localhost:3001/qr-manager
2. Select a collection from the dropdown
3. Click "Generate QR Code"
4. Download the QR code image
5. Note the Consumer URL

### Test 4: Verify Product via Consumer Portal

1. Open http://localhost:3001/consumer
2. Enter the batch ID (e.g., `COLL_DEMO_001`)
3. Click "Verify Product"
4. View complete provenance information including:
   - Collection location
   - Collector details
   - Quantity and harvest method
   - Blockchain verification
   - Supply chain journey timeline

### Test 5: Test API Endpoints

```bash
# Get all collections
curl http://localhost:3000/api/collections | jq

# Create a new collection
curl -X POST http://localhost:3000/api/collections \
  -H "Content-Type: application/json" \
  -d '{
    "id": "COLL_API_TEST",
    "collectorId": "FARM_API",
    "species": "Tulsi",
    "latitude": 23.0225,
    "longitude": 72.5714,
    "quantity": 15,
    "unit": "kg",
    "harvestMethod": "organic"
  }' | jq

# Get provenance
curl http://localhost:3000/api/provenance/COLL_DEMO_001 | jq

# Generate QR code
curl -X POST http://localhost:3000/api/qr/generate \
  -H "Content-Type: application/json" \
  -d '{
    "collectionId": "COLL_DEMO_001",
    "batchNumber": "BATCH_2025_001"
  }' | jq
```

---

## 📊 Available Features

### 1. Collection Management
- ✅ GPS-tagged collection recording
- ✅ Offline data capture with sync
- ✅ Real-time blockchain verification
- ✅ Collector statistics
- ✅ Species tracking

### 2. Processing Steps
- ✅ API endpoints ready
- ✅ In-memory storage
- ✅ Blockchain fallback
- ⏳ Web UI (can be added)

### 3. Quality Testing
- ✅ API endpoints ready
- ✅ Laboratory test recording
- ✅ Result tracking
- ⏳ Lab portal (can be added)

### 4. QR Code System
- ✅ Automated generation
- ✅ Batch tracking
- ✅ Consumer-facing URLs
- ✅ Download capability

### 5. Provenance Tracking
- ✅ FHIR-style bundles
- ✅ Complete supply chain history
- ✅ Consumer-facing display
- ✅ Blockchain verification

### 6. Admin & Analytics
- ✅ Real-time dashboard
- ✅ Collection statistics
- ✅ Top species/collectors
- ✅ Network health monitoring

---

## 🌐 Production Deployment

### Step 1: Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Docker
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### Step 2: Configure Fabric Network

```bash
# Clone Fabric samples
git clone https://github.com/hyperledger/fabric-samples.git
cd fabric-samples
curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.5.5 1.5.7

# Start network
cd test-network
./network.sh up createChannel -c mychannel
```

### Step 3: Deploy Application

```bash
# Clone repository
git clone https://github.com/yourusername/ayurchain.git
cd ayurchain

# Deploy smart contracts
cd fabric-samples/test-network
./network.sh deployCC -c mychannel -ccn collection-contract \
  -ccp /path/to/ayurchain/smart-contracts/collection-contract \
  -ccl go -ccv 1.0 -ccs 1

# Configure environment
cd ../../api
cp .env.example .env
# Edit .env with production values

# Install dependencies
npm install
cd ../web-portal
npm install

# Install PM2 for process management
sudo npm install -g pm2

# Start services
cd ../api
pm2 start npm --name "ayurchain-api" -- start

cd ../web-portal
pm2 start server.js --name "ayurchain-portal"

# Save PM2 configuration
pm2 save
pm2 startup
```

### Step 4: Configure Nginx

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $host;
    }
}
```

### Step 5: Enable SSL

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

---

## 🔍 Monitoring & Maintenance

### View Logs

```bash
# API logs
pm2 logs ayurchain-api

# Web portal logs
pm2 logs ayurchain-portal

# Fabric logs
cd fabric-samples/test-network
docker logs peer0.org1.example.com
```

### Monitor System

```bash
# PM2 monitoring
pm2 monit

# Docker stats
docker stats

# Fabric network status
./network.sh status
```

### Backup & Recovery

```bash
# Backup database (if using)
# Blockchain data is already distributed and persistent

# Backup configuration
tar -czf ayurchain-backup.tar.gz \
  api/.env \
  web-portal/ \
  smart-contracts/

# Backup QR codes
tar -czf qr-codes-backup.tar.gz api/qr-codes/
```

---

## 🐛 Troubleshooting

### Issue: API Server Not Starting

```bash
# Check if port is in use
lsof -i :3000

# Kill existing process
pkill -f "npm.*start"

# Restart
cd api && npm start
```

### Issue: Fabric Network Not Responding

```bash
cd fabric-samples/test-network

# Restart network
./network.sh down
./network.sh up createChannel -c mychannel

# Redeploy contracts
./network.sh deployCC -c mychannel -ccn collection-contract \
  -ccp /path/to/smart-contracts/collection-contract \
  -ccl go -ccv 1.0 -ccs 1
```

### Issue: Web Portal 404 Errors

```bash
# Restart web portal
pkill -f "node.*server.js"
cd web-portal && node server.js &
```

### Issue: QR Code Generation Fails

```bash
# Check QR codes directory exists
mkdir -p api/qr-codes

# Check qrcode package
cd api
npm list qrcode
npm install qrcode --save
```

---

## 📈 Performance Optimization

### 1. Database Configuration
- Consider adding MongoDB/PostgreSQL for faster queries
- Keep blockchain for immutability, DB for quick access

### 2. Caching
- Implement Redis for frequently accessed data
- Cache provenance bundles

### 3. Load Balancing
- Use Nginx for load balancing multiple API instances
- Scale horizontally with PM2 cluster mode

### 4. CDN
- Serve static assets via CDN
- Cache QR code images

---

## 🔐 Security Best Practices

1. **Enable HTTPS** - Always use SSL/TLS in production
2. **API Authentication** - Implement JWT or OAuth2
3. **Rate Limiting** - Prevent abuse with rate limits
4. **Input Validation** - Validate all user inputs
5. **Regular Updates** - Keep dependencies updated
6. **Backup Strategy** - Regular automated backups
7. **Access Control** - Implement RBAC for admin features
8. **Audit Logs** - Track all admin actions

---

## ✅ System Health Checks

Run these regularly to ensure system health:

```bash
# Health check script
#!/bin/bash

echo "Checking AyurChain System Health..."

# Check API
if curl -s http://localhost:3000/health | grep -q "healthy"; then
    echo "✅ API Server: Healthy"
else
    echo "❌ API Server: Down"
fi

# Check Web Portal
if curl -s http://localhost:3001/health | grep -q "healthy"; then
    echo "✅ Web Portal: Healthy"
else
    echo "❌ Web Portal: Down"
fi

# Check Fabric Network
if docker ps | grep -q "peer0.org1"; then
    echo "✅ Fabric Network: Running"
else
    echo "❌ Fabric Network: Down"
fi

echo "Health check complete!"
```

---

## 📞 Support & Contact

For deployment support:
- **Technical Issues**: Create an issue on GitHub
- **Email**: support@ayurchain.com
- **Documentation**: See README.md

---

**Last Updated**: September 29, 2025
**Version**: 1.0.0
**Status**: Production Ready ✅





