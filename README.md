# 🌿 AyurChain

Blockchain-based traceability system for Ayurvedic herbs — from geo-tagged farm collection to consumer QR scan. Built on Hyperledger Fabric 2.4, Node.js, React Native, and Docker.

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│  Mobile DApp (React Native)  │  Web Portal       │
│  GPS Collection, Offline     │  QR Scan, Maps    │
├─────────────────────────────────────────────────┤
│              REST API (Node.js :3000)            │
│  Collections · Processing · Quality · Provenance │
├─────────────────────────────────────────────────┤
│         Hyperledger Fabric 2.4 Network           │
│  FarmersCoop · Processors · Labs · Orderer       │
│  collection · processing · quality · provenance  │
└─────────────────────────────────────────────────┘
```

---

## Project Structure

```
ayurchain/
├── blockchain/          # Fabric network config & scripts
│   ├── docker-compose.yaml
│   ├── configtx.yaml
│   ├── cryptogen.yaml
│   ├── start-network.sh
│   ├── deploy-chaincode.sh
│   └── cleanup.sh
├── smart-contracts/     # Go chaincode
│   ├── collection-contract/
│   ├── processing-contract/
│   ├── quality-contract/
│   └── provenance-contract/
├── api/                 # Node.js REST API (port 3000)
│   ├── models/          # FHIR data models
│   ├── routes/          # API endpoints
│   ├── services/        # Fabric SDK integration
│   └── utils/
├── web-portal/          # Consumer web portal (port 3001)
│   ├── public/          # HTML, CSS, JS
│   └── routes/
├── mobile-app/          # React Native DApp
│   └── src/
├── docs/                # Setup documentation
└── pilot/               # Demo scenarios
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Docker | 20.10+ |
| Docker Compose | 2.0+ |
| Node.js | 18+ |
| Go | 1.19+ |
| Git | 2.30+ |

---

## Quick Start

### 1. Clone & configure

```bash
git clone https://github.com/your-org/ayurchain.git
cd ayurchain
```

Copy and fill in environment variables:

```bash
cp api/.env.example api/.env
cp web-portal/.env.example web-portal/.env   # if applicable
```

### 2. Start the blockchain network

```bash
cd blockchain
chmod +x start-network.sh deploy-chaincode.sh
./start-network.sh
./deploy-chaincode.sh
```

### 3. Start the API

```bash
cd api
npm install
npm start
# Runs on http://localhost:3000
```

### 4. Start the web portal

```bash
cd web-portal
npm install
npm start
# Runs on http://localhost:3001
```

### 5. Mobile app (optional)

```bash
cd mobile-app
npm install

# Android
npm run android

# iOS
npm run ios
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/collections` | Record a herb collection event |
| GET | `/api/collections/:id` | Get collection details |
| POST | `/api/processing` | Record a processing step |
| POST | `/api/quality` | Submit quality test results |
| GET | `/api/provenance/:herbId` | Full provenance chain |
| GET | `/api/qr/:herbId` | Generate QR code |
| GET | `/health` | API health check |

---

## Smart Contracts

| Contract | Purpose |
|----------|---------|
| `collection-contract` | Geo-tagged harvest events, geo-fencing, seasonal rules |
| `processing-contract` | Multi-stage processing steps and status tracking |
| `quality-contract` | Lab tests, DNA barcoding, AYUSH/FSSAI compliance |
| `provenance-contract` | Aggregated farm-to-shelf provenance records |

---

## Key Features

- **Immutable traceability** — every supply chain event recorded on Hyperledger Fabric
- **Geo-tagged collection** — GPS coordinates validated against approved harvesting zones
- **Offline-first mobile** — data captured without connectivity, synced when online
- **Quality on-chain** — lab results, DNA barcoding, and compliance grades stored immutably
- **Consumer QR scan** — instant product verification via web portal
- **FHIR-compliant models** — interoperable data structures

---

## System Requirements

**Minimum:** 4-core CPU, 8 GB RAM, 100 GB SSD
**Recommended:** 8-core CPU, 16 GB RAM, 500 GB SSD, Ubuntu 22.04 LTS

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full production deployment instructions.

---

## License

MIT
