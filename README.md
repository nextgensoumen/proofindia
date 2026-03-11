<div align="center">
  <img src="./public/logo.png" alt="ProofIndia Logo" width="200" />

  # ProofIndia 🇮🇳
  
  **Cryptographic Trust for 1.4 Billion People** <br/> 
  *A unified decentralized governance operating system built for transparency, privacy, and scale.*
  
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  [![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
  [![Solidity](https://img.shields.io/badge/Solidity-0.8.20-363636?logo=solidity)](https://soliditylang.org/)
  [![Polygon](https://img.shields.io/badge/Polygon-Amoy_Testnet-8247E5?logo=polygon)](https://polygon.technology/)

  *Live Demo: [proofindia.vercel.app](https://proofindia.vercel.app)*
</div>

---

## 🚨 The Problem

Traditional governance systems and public infrastructure suffer from centralized silos, opacity, and manual verification overheads:
- **PDS (Ration Distribution)**: Ghost beneficiaries, supply leakage, and identity privacy concerns.
- **Land Registry**: Forged documents, prolonged dispute resolutions, and tampered records.
- **Public Procurement**: Bid rigging, opaque evaluations, and human interference in contract awarding.
- **Healthcare**: Counterfeit drugs entering the supply chain and lack of cold-chain visibility.

## 💡 The Solution

**ProofIndia** is a unified blockchain governance platform that utilizes:
1. **Zero-Knowledge Proofs (ZKP)**: For privacy-preserving identity verification (Aadhaar authentication without exposing sensitive underlying data).
2. **Smart Contracts**: For immutable execution logic that no human can alter or tamper with.
3. **Programmable CBDC (e-RUPI)**: For direct, restricted-use subsidies to eliminate funds leakage.

## 🧩 Core Modules

### 1. 🌾 AnnaPurna (PDS Distribution)
Privacy-first ration distribution. Citizens verify their identity locally via Aadhaar ZKP. Smart contracts disburse programmable subsidies that can only be spent at whitelisted Fair Price Shops, ensuring welfare reaches exactly who it is meant for.

### 2. 🗺️ BhumiChain (Land Registry)
Immutable spatial records. Land parcels are tokenized on the blockchain, tracking exact ownership history and preventing double-spending. Features a simulated multi-sig approval process for official title transfers, resolving disputes instantly.

### 3. ⚖️ NyayaTender (Public Procurement)
Zero human interference. Companies submit cryptographically sealed bids. When the deadline expires, the smart contract automatically unseals, evaluates technical validity, and transparently awards the contract to the lowest valid bidder (L1).

### 4. 💊 AushadhiTrack (Healthcare Supply Chain)
End-to-end pharmaceutical tracking. Manufacturers mint genesis blocks for drug batches. Every transit node logs GPS and IoT temperature data, actively flagging counterfeit or compromised medicines before they reach the patient.

---

## 🛠️ Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend Framework** | Next.js 14, React 18, TypeScript |
| **Styling & UI** | Tailwind CSS, shadcn/ui, Framer Motion, lucide-react |
| **Charts & Analytics** | Recharts, Custom SVGs |
| **Blockchain** | Hardhat, Solidity, ethers.js v6 |
| **State Management** | Zustand |

---

## 🏗️ Architecture

```ascii
     +---------------------------------------------------------+
     |                  ProofIndia Next.js App                 |
     |  [Dashboard]  [AnnaPurna]  [BhumiChain]  [Aushadhi]     |
     +---------------------------+-----------------------------+
                                 |  ethers.js / Web3 Provider
     +---------------------------------------------------------+
     |   ProofIndiaCore.sol (Identity & Role Management API)   |
     +---------+---------+---------+---------+---------+-------+
               |         |         |         |         |
      +--------+  +------+---+ +---+-----+ +--+------+ +------+
      | PDSModule | LandReg  | | Tender  | | Health  | | ZKP  |
      | (e-RUPI)  | (Titles) | | (Bids)  | | (Drugs) | | Verif|
      +-----------+----------+ +---------+ +---------+ +------+
                           (Polygon / EVM)
```

---

## 🚀 Local Setup

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/nextgensoumen/proofindia.git
cd proofindia
npm install
```

### 2. Configure Environment variables
Create a `.env` file in the root directory and add your testnet credentials:
```env
NEXT_PUBLIC_RPC_URL="https://polygon-amoy.g.alchemy.com/v2/YOUR_API_KEY"
PRIVATE_KEY="your_wallet_private_key"
```

### 3. Deploy Smart Contracts
Deploy the contracts to the local Hardhat network or the Polygon Amoy testnet:

**Local Deployment:**
```bash
npx hardhat node
npx hardhat run scripts/deploy.js --network localhost
```

**Testnet Deployment:**
```bash
npx hardhat run scripts/deploy.js --network amoy
```

### 4. Start the Application
Run the Next.js development server:
```bash
npm run dev
```
Open `http://localhost:3000` to view the application dashboard.

---

## 📂 Folder Structure

```
proofindia/
├── app/                  # Next.js App Router (Pages & Layouts)
├── components/           # Shared UI, Layout, and Module Components
├── contracts/            # Solidity Smart Contracts
├── data/                 # Mock Blockchain Database
├── lib/                  # Utilities & Mock Blockchain Engine
├── scripts/              # Hardhat Deployment Scripts
├── test/                 # Smart Contract Tests
└── public/               # Static Assets
```

---

## 📸 Screenshots

*(Placeholder for Screenshots)*
- Landing Page
- AnnaPurna Dashboard
- ProofIndia Oversight Center

---

## 🤝 Team

- **Soumen (nextgensoumen)** - Blockchain & Full-Stack Engineer

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
