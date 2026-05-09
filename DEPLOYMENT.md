# AyurChain Deployment Guide

## Complete Setup Instructions for Ayurvedic Herbal Supply Chain Traceability System

This guide provides step-by-step instructions to deploy the complete AyurChain blockchain-based traceability system for Ayurvedic herbs.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [System Architecture](#system-architecture)
3. [Installation Steps](#installation-steps)
4. [Configuration](#configuration)
5. [Deployment](#deployment)
6. [Testing](#testing)
7. [Monitoring](#monitoring)
8. [Troubleshooting](#troubleshooting)
9. [Maintenance](#maintenance)

## Prerequisites

### System Requirements

#### Minimum Requirements:
- **CPU**: 4 cores, 2.4 GHz
- **RAM**: 8 GB
- **Storage**: 100 GB SSD
- **Network**: 100 Mbps internet connection
- **OS**: Ubuntu 20.04 LTS or macOS 12+

#### Recommended Requirements:
- **CPU**: 8 cores, 3.0 GHz
- **RAM**: 16 GB
- **Storage**: 500 GB SSD
- **Network**: 1 Gbps internet connection
- **OS**: Ubuntu 22.04 LTS or macOS 13+

### Software Dependencies

#### Required Software:
1. **Docker** (v20.10+)
2. **Docker Compose** (v2.0+)
3. **Node.js** (v18+)
4. **Go** (v1.19+)
5. **Git** (v2.30+)
6. **curl** and **wget**

#### Optional Software:
1. **Kubernetes** (v1.24+) - for production deployment
2. **Nginx** (v1.20+) - for reverse proxy
3. **Certbot** - for SSL certificates
4. **Prometheus** & **Grafana** - for monitoring

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    AyurChain System                        │
├─────────────────────────────────────────────────────────────┤
│  Mobile App (React Native)    │  Web Portal (React.js)     │
│  - GPS Collection             │  - QR Code Scanner          │
│  - Offline Storage            │  - Provenance Viewer        │
│  - Image Capture              │  - Interactive Maps         │
├─────────────────────────────────────────────────────────────┤
│                    REST API (Node.js)                      │
│  - Collection Events          │  - Quality Tests            │
│  - Processing Steps           │  - Provenance Records       │
├─────────────────────────────────────────────────────────────┤
│              Hyperledger Fabric Network                    │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │  Farmers    │ │ Processors  │ │    Labs     │          │
│  │  Coop       │ │             │ │             │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐          │
│  │ Collection  │ │ Processing  │ │   Quality   │          │
│  │ Contract    │ │ Contract    │ │ Contract    │          │
│  └─────────────┘ └─────────────┘ └─────────────┘          │
│  ┌─────────────┐ ┌─────────────┐                          │
│  │ Provenance  │ │   Orderer   │                          │
│  │ Contract    │ │             │                          │
│  └─────────────┘ └─────────────┘                          │
└─────────────────────────────────────────────────────────────┘
```

## Installation Steps

### Step 1: Clone Repository

```bash
# Clone the repository
git clone https://github.com/ayurchain/ayurchain.git
cd ayurchain

# Checkout the latest release
git checkout v1.0.0
```

### Step 2: Install System Dependencies

#### Ubuntu/Debian:
```bash
# Update package list
sudo apt update

# Install required packages
sudo apt install -y curl wget git build-essential

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Go
wget https://go.dev/dl/go1.19.5.linux-amd64.tar.gz
sudo tar -C /usr/local -xzf go1.19.5.linux-amd64.tar.gz
echo 'export PATH=$PATH:/usr/local/go/bin' >> ~/.bashrc
source ~/.bashrc
```

#### macOS:
```bash
# Install Homebrew (if not already installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install required packages
brew install docker docker-compose node go git curl wget

# Start Docker Desktop
open -a Docker
```

### Step 3: Install Hyperledger Fabric

```bash
# Download Fabric samples
curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.4.4 1.5.2

# Add to PATH
export PATH=$PATH:$(pwd)/fabric-samples/bin
echo 'export PATH=$PATH:$(pwd)/fabric-samples/bin' >> ~/.bashrc
source ~/.bashrc

# Verify installation
peer version
orderer version
```

### Step 4: Setup Project Dependencies

```bash
# Install API dependencies
cd api
npm install
cd ..

# Install web portal dependencies
cd web-portal
npm install
cd ..

# Install mobile app dependencies
cd mobile-app
npm install
cd ..
```

## Configuration

### Step 1: Environment Configuration

Create environment files for each component:

#### API Configuration (`api/.env`):
```env
NODE_ENV=development
PORT=3000
LOG_LEVEL=info
FABRIC_NETWORK_PATH=../blockchain
WALLET_PATH=./wallet
CHANNEL_NAME=ayurchain-channel
CHAINCODE_NAMES=collection-contract,processing-contract,quality-contract,provenance-contract
```

#### Web Portal Configuration (`web-portal/.env`):
```env
NODE_ENV=development
PORT=8080
API_URL=http://localhost:3000
QR_CODE_PATH=./qr-codes
UPLOAD_PATH=./uploads
```

#### Mobile App Configuration (`mobile-app/.env`):
```env
API_BASE_URL=http://localhost:3000
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
ENABLE_OFFLINE_MODE=true
SYNC_INTERVAL=300000
```

### Step 2: Blockchain Network Configuration

#### Update Connection Profile (`blockchain/connection-profile.json`):
```json
{
  "name": "ayurchain-network",
  "version": "1.0.0",
  "client": {
    "organization": "FarmersCoop",
    "connection": {
      "timeout": {
        "peer": {
          "endorser": "300"
        }
      }
    }
  },
  "organizations": {
    "FarmersCoop": {
      "mspid": "FarmersCoopMSP",
      "peers": [
        "peer0.farmerscoop.ayurchain.com"
      ],
      "certificateAuthorities": [
        "ca.farmerscoop.ayurchain.com"
      ]
    },
    "Processors": {
      "mspid": "ProcessorsMSP",
      "peers": [
        "peer0.processors.ayurchain.com"
      ],
      "certificateAuthorities": [
        "ca.processors.ayurchain.com"
      ]
    },
    "Labs": {
      "mspid": "LabsMSP",
      "peers": [
        "peer0.labs.ayurchain.com"
      ],
      "certificateAuthorities": [
        "ca.labs.ayurchain.com"
      ]
    }
  },
  "orderers": {
    "orderer.ayurchain.com": {
      "url": "grpcs://localhost:7050",
      "tlsCACerts": {
        "pem": "-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"
      }
    }
  },
  "peers": {
    "peer0.farmerscoop.ayurchain.com": {
      "url": "grpcs://localhost:7051",
      "tlsCACerts": {
        "pem": "-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"
      }
    },
    "peer0.processors.ayurchain.com": {
      "url": "grpcs://localhost:8051",
      "tlsCACerts": {
        "pem": "-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"
      }
    },
    "peer0.labs.ayurchain.com": {
      "url": "grpcs://localhost:9051",
      "tlsCACerts": {
        "pem": "-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"
      }
    }
  },
  "certificateAuthorities": {
    "ca.farmerscoop.ayurchain.com": {
      "url": "https://localhost:7054",
      "caName": "ca-farmerscoop",
      "tlsCACerts": {
        "pem": "-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"
      }
    }
  }
}
```

## Deployment

### Step 1: Start Blockchain Network

```bash
# Navigate to blockchain directory
cd blockchain

# Start the network
./start-network.sh

# Wait for network to be ready
sleep 30

# Deploy chaincode
./deploy-chaincode.sh

# Verify deployment
docker ps
```

### Step 2: Start API Server

```bash
# Navigate to API directory
cd api

# Start the API server
npm start

# The API will be available at http://localhost:3000
```

### Step 3: Start Web Portal

```bash
# Navigate to web portal directory
cd web-portal

# Build the web application
npm run build

# Start the web server
npm start

# The web portal will be available at http://localhost:8080
```

### Step 4: Setup Mobile App

#### For Development:
```bash
# Navigate to mobile app directory
cd mobile-app

# Start Metro bundler
npm start

# In separate terminals:
# For iOS
npm run ios

# For Android
npm run android
```

#### For Production:
```bash
# Build for Android
npm run build-android

# Build for iOS
npm run build-ios
```

## Testing

### Step 1: API Testing

```bash
# Test API health
curl http://localhost:3000/health

# Test collection event creation
curl -X POST http://localhost:3000/api/collections \
  -H "Content-Type: application/json" \
  -d '{
    "id": "test_collection_001",
    "collectorId": "test_collector",
    "species": "ashwagandha",
    "latitude": 22.9734,
    "longitude": 77.6561,
    "quantity": 10,
    "unit": "kg"
  }'
```

### Step 2: Web Portal Testing

1. Open http://localhost:8080 in your browser
2. Test QR code scanning functionality
3. Verify provenance display
4. Check responsive design on mobile devices

### Step 3: Mobile App Testing

1. Install the app on a physical device or emulator
2. Test GPS location capture
3. Test offline data storage
4. Test image capture and upload
5. Test data synchronization

### Step 4: End-to-End Testing

```bash
# Run the complete test suite
cd api
npm test

cd ../web-portal
npm test

cd ../mobile-app
npm test
```

## Monitoring

### Step 1: Setup Logging

```bash
# View API logs
tail -f api/logs/combined.log

# View blockchain logs
docker logs peer0.farmerscoop.ayurchain.com
docker logs peer0.processors.ayurchain.com
docker logs peer0.labs.ayurchain.com
```

### Step 2: Setup Monitoring Dashboard

```bash
# Install Prometheus and Grafana
docker run -d --name prometheus -p 9090:9090 prom/prometheus
docker run -d --name grafana -p 3001:3000 grafana/grafana

# Access monitoring dashboards
# Prometheus: http://localhost:9090
# Grafana: http://localhost:3001 (admin/admin)
```

### Step 3: Health Checks

```bash
# API health check
curl http://localhost:3000/health

# Web portal health check
curl http://localhost:8080/health

# Blockchain network status
docker ps | grep ayurchain
```

## Troubleshooting

### Common Issues

#### 1. Docker Issues
```bash
# Check Docker status
sudo systemctl status docker

# Restart Docker
sudo systemctl restart docker

# Check Docker logs
docker logs <container_name>
```

#### 2. Port Conflicts
```bash
# Check port usage
sudo netstat -tulpn | grep :3000
sudo netstat -tulpn | grep :8080

# Kill processes using ports
sudo kill -9 <PID>
```

#### 3. Blockchain Network Issues
```bash
# Clean up and restart network
cd blockchain
./cleanup.sh
./start-network.sh
```

#### 4. API Connection Issues
```bash
# Check API logs
tail -f api/logs/error.log

# Restart API server
cd api
npm restart
```

#### 5. Mobile App Issues
```bash
# Clear Metro cache
cd mobile-app
npm start -- --reset-cache

# Clean and rebuild
npm run clean
npm install
```

### Performance Issues

#### 1. Slow Blockchain Transactions
- Check network latency
- Increase timeout values
- Optimize chaincode queries

#### 2. High Memory Usage
- Monitor Docker container resources
- Increase system RAM
- Optimize application code

#### 3. Database Performance
- Check CouchDB indexes
- Optimize queries
- Increase database resources

## Maintenance

### Daily Tasks
1. Check system health
2. Monitor logs for errors
3. Verify blockchain network status
4. Check API response times

### Weekly Tasks
1. Update dependencies
2. Backup blockchain data
3. Review security logs
4. Performance analysis

### Monthly Tasks
1. Security updates
2. Database optimization
3. Capacity planning
4. Disaster recovery testing

### Backup and Recovery

#### Backup Script:
```bash
#!/bin/bash
# backup.sh

# Create backup directory
mkdir -p backups/$(date +%Y%m%d)

# Backup blockchain data
docker cp peer0.farmerscoop.ayurchain.com:/var/hyperledger/production backups/$(date +%Y%m%d)/blockchain-data

# Backup API data
cp -r api/uploads backups/$(date +%Y%m%d)/api-data

# Backup configuration
cp -r blockchain/crypto-config backups/$(date +%Y%m%d)/crypto-config
cp blockchain/docker-compose.yaml backups/$(date +%Y%m%d)/

echo "Backup completed: backups/$(date +%Y%m%d)/"
```

#### Recovery Script:
```bash
#!/bin/bash
# restore.sh

BACKUP_DATE=$1
if [ -z "$BACKUP_DATE" ]; then
    echo "Usage: ./restore.sh YYYYMMDD"
    exit 1
fi

# Stop services
docker-compose -f blockchain/docker-compose.yaml down

# Restore blockchain data
docker cp backups/$BACKUP_DATE/blockchain-data peer0.farmerscoop.ayurchain.com:/var/hyperledger/production

# Restore API data
cp -r backups/$BACKUP_DATE/api-data api/uploads

# Restore configuration
cp -r backups/$BACKUP_DATE/crypto-config blockchain/
cp backups/$BACKUP_DATE/docker-compose.yaml blockchain/

# Restart services
docker-compose -f blockchain/docker-compose.yaml up -d

echo "Recovery completed from backup: $BACKUP_DATE"
```

## Security Considerations

### 1. Network Security
- Use HTTPS for all communications
- Implement proper firewall rules
- Regular security updates

### 2. Data Security
- Encrypt sensitive data
- Implement access controls
- Regular security audits

### 3. Blockchain Security
- Secure private keys
- Monitor for suspicious activities
- Regular security patches

## Scaling Considerations

### 1. Horizontal Scaling
- Add more peer nodes
- Implement load balancing
- Use container orchestration

### 2. Vertical Scaling
- Increase system resources
- Optimize database performance
- Implement caching

### 3. Geographic Distribution
- Deploy in multiple regions
- Implement data replication
- Use CDN for static content

## Support and Documentation

### Getting Help
- Check the troubleshooting section
- Review logs for error messages
- Contact support team

### Documentation
- API documentation: `/api/docs`
- User guides: `/docs`
- Developer guides: `/docs/developer`

### Community
- GitHub Issues: https://github.com/ayurchain/ayurchain/issues
- Discussion Forum: https://discuss.ayurchain.org
- Slack Channel: #ayurchain-support

---

## Quick Start Commands

```bash
# Complete setup in one command
git clone https://github.com/ayurchain/ayurchain.git
cd ayurchain
chmod +x setup.sh
./setup.sh

# Start all services
./start-all.sh

# Stop all services
./stop-all.sh

# Check system status
./status.sh
```

For more detailed information, refer to the individual component documentation in the `docs/` directory.

