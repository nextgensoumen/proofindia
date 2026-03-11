require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

// Load environment variables safely — no paid key required for local development
// For Polygon Amoy testnet, add PRIVATE_KEY + NEXT_PUBLIC_RPC_URL to your .env
const rawPrivKey = process.env.PRIVATE_KEY ? process.env.PRIVATE_KEY.trim() : "";
const PRIVATE_KEY = rawPrivKey ? (rawPrivKey.startsWith("0x") ? rawPrivKey : "0x" + rawPrivKey) : "0x" + "1".repeat(64);
const POLYGON_RPC_URL = process.env.NEXT_PUBLIC_RPC_URL ? process.env.NEXT_PUBLIC_RPC_URL.trim() : "";
console.log("Loaded RPC URL:", POLYGON_RPC_URL, "- KEY Length:", PRIVATE_KEY.length);
console.log("Loaded RPC URL:", POLYGON_RPC_URL);
const POLYGONSCAN_API_KEY = process.env.POLYGONSCAN_API_KEY || "";

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  // ── Solidity Compiler ────────────────────────────────────────────────────
  solidity: {
    version: "0.8.20",          // matches pragma ^0.8.19 in contracts
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,              // 200 = balance between deploy cost and call cost
      },
      viaIR: false,             // set true only if stack-too-deep errors occur
    },
  },

  // ── Networks ─────────────────────────────────────────────────────────────
  networks: {
    // Local Hardhat in-process network — used by default for `npx hardhat test`
    hardhat: {
      chainId: 31337,
      gas: "auto",
      gasPrice: "auto",
    },

    // Stand-alone local node — `npx hardhat node` then deploy with --network localhost
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },

    // Polygon Amoy testnet (replaced Mumbai in 2024) — optional, needs .env
    ...(POLYGON_RPC_URL
      ? {
          amoy: {
            url: POLYGON_RPC_URL,
            chainId: 80002,
            accounts: [PRIVATE_KEY],
            gasPrice: 30_000_000_000, // 30 gwei
          },
        }
      : {}),
  },

  // ── Etherscan / Polygonscan verification ─────────────────────────────────
  etherscan: {
    apiKey: {
      polygonAmoy: POLYGONSCAN_API_KEY,
    },
    customChains: [
      {
        network: "polygonAmoy",
        chainId: 80002,
        urls: {
          apiURL:   "https://api-amoy.polygonscan.com/api",
          browserURL: "https://amoy.polygonscan.com",
        },
      },
    ],
  },

  // ── Gas Reporter (only active when REPORT_GAS=true env var is set) ───────
  gasReporter: {
    enabled: process.env.REPORT_GAS === "true",
    currency: "INR",   // localizes cost estimates
    coinmarketcap: "", // leave blank — no paid API key needed
  },

  // ── Paths ─────────────────────────────────────────────────────────────────
  paths: {
    sources:   "./contracts",
    tests:     "./test",
    cache:     "./cache",
    artifacts: "./artifacts",
  },
};
