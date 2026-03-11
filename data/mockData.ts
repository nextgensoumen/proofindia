/**
 * mockData.ts
 * Structured mock data for the ProofIndia demonstrator.
 */

import { generateTxHash } from "../lib/mockBlockchain";

export interface Citizen {
  id: string;
  name: string;
  state: string;
  aadhaarMasked: string;
  quota: {
    rice: number;
    wheat: number;
    sugar: number;
  };
  claimed: boolean;
  status: string;
}

export const CITIZENS: Citizen[] = [
  { id: "DID-IND-9921", name: "Ramesh Kumar", state: "Bihar → Tamil Nadu (Migrant)", aadhaarMasked: "XXXX-XXXX-4829", quota: { rice: 5, wheat: 5, sugar: 1 }, claimed: false, status: "NFSA Eligible" },
  { id: "DID-IND-3342", name: "Priya Sharma", state: "Maharashtra", aadhaarMasked: "XXXX-XXXX-9122", quota: { rice: 10, wheat: 5, sugar: 0 }, claimed: true, status: "Verified" },
  { id: "DID-IND-5511", name: "Lakshmi Narayanan", state: "Tamil Nadu", aadhaarMasked: "XXXX-XXXX-1184", quota: { rice: 5, wheat: 5, sugar: 1 }, claimed: false, status: "AAY Beneficiary" },
  { id: "DID-IND-7733", name: "Suresh Patel", state: "Gujarat", aadhaarMasked: "XXXX-XXXX-8832", quota: { rice: 0, wheat: 10, sugar: 2 }, claimed: true, status: "Verified" },
  { id: "DID-IND-1122", name: "Anita Devi", state: "Uttar Pradesh", aadhaarMasked: "XXXX-XXXX-5521", quota: { rice: 5, wheat: 5, sugar: 1 }, claimed: false, status: "NFSA Eligible" }
];

export interface FPSDealer {
  id: string;
  name: string;
  location: string;
  walletAddress: string;
  balance: number;
  status: "ACTIVE" | "SUSPENDED";
}

export const FPS_DEALERS: FPSDealer[] = [
  { id: "FPS-TN-482", name: "Chennai Central PDS", location: "Chennai, TN", walletAddress: "0x3f9e...2a1b", balance: 45000, status: "ACTIVE" },
  { id: "FPS-MH-911", name: "Mumbai Andheri East", location: "Mumbai, MH", walletAddress: "0x8a2c...9f3d", balance: 12500, status: "ACTIVE" },
  { id: "FPS-BR-332", name: "Patna City Distribution", location: "Patna, BR", walletAddress: "0x1e5b...7c4e", balance: 0, status: "SUSPENDED" }, // Suspended dealer
  { id: "FPS-UP-884", name: "Lucknow Gomti Nagar", location: "Lucknow, UP", walletAddress: "0x6d4f...1e2a", balance: 28000, status: "ACTIVE" },
  { id: "FPS-GJ-115", name: "Ahmedabad West", location: "Ahmedabad, GJ", walletAddress: "0x9c3a...8f1b", balance: 52000, status: "ACTIVE" }
];

export interface LandHistoryEvent {
  date: string;
  action: string;
  owner: string;
  hash: string;
}

export interface LandParcel {
  id: string;
  location: string;
  area: string;
  type: string;
  currentOwner: string;
  status: "CLEAR TITLE" | "DISPUTED";
  history: LandHistoryEvent[];
}

export const LAND_PARCELS: LandParcel[] = [
  {
    id: "LP-MH-2024-8911",
    location: "Pune, Maharashtra (Survey #482)",
    area: "2400 sq ft",
    type: "Residential",
    currentOwner: "Priya Sharma",
    status: "CLEAR TITLE",
    history: [
      { date: "2019-03-12", action: "Registered", owner: "Suresh Patel", hash: generateTxHash() },
      { date: "2022-07-08", action: "Transferred", owner: "Priya Sharma", hash: generateTxHash() }
    ]
  },
  {
    id: "LP-KA-2023-4422",
    location: "Bengaluru, Karnataka (Sector 4)",
    area: "1200 sq ft",
    type: "Commercial",
    currentOwner: "Ramesh Kumar",
    status: "DISPUTED",
    history: [
      { date: "2020-01-15", action: "Registered", owner: "Unknown Entity", hash: generateTxHash() },
      { date: "2023-11-20", action: "Dispute Flagged", owner: "N/A", hash: generateTxHash() }
    ]
  },
  {
    id: "LP-TN-2025-1122",
    location: "Coimbatore, Tamil Nadu",
    area: "5 Acres",
    type: "Agricultural",
    currentOwner: "Lakshmi Narayanan",
    status: "CLEAR TITLE",
    history: [
      { date: "2010-05-18", action: "Registered", owner: "Lakshmi Narayanan", hash: generateTxHash() }
    ]
  },
  {
    id: "LP-DL-2021-9988",
    location: "South Delhi, NCR",
    area: "4000 sq ft",
    type: "Residential",
    currentOwner: "Anita Devi",
    status: "CLEAR TITLE",
    history: [
      { date: "2015-08-22", action: "Registered", owner: "State Housing Board", hash: generateTxHash() },
      { date: "2021-02-14", action: "Transferred", owner: "Anita Devi", hash: generateTxHash() }
    ]
  },
  {
    id: "LP-UP-2026-3311",
    location: "Noida, Uttar Pradesh",
    area: "10,000 sq ft",
    type: "Commercial",
    currentOwner: "Omega Builders",
    status: "CLEAR TITLE",
    history: [
      { date: "2026-01-10", action: "Registered", owner: "Omega Builders", hash: generateTxHash() }
    ]
  }
];

export interface TenderBid {
  id: string;
  company: string;
  amount: number;
  exp: number;
  valid: boolean;
}

export interface Tender {
  id: string;
  title: string;
  type: string;
  budget: string;
  deadline: string;
  status: "OPEN" | "EVALUATING" | "AWARDED";
  bids: TenderBid[];
}

export const TENDERS: Tender[] = [
  {
    id: "T-2026-087",
    title: "Mumbai Metro Phase 4 Civil Works",
    type: "Infrastructure",
    budget: "₹850 Cr",
    deadline: "12 Oct 2026",
    status: "EVALUATING",
    bids: [
      { id: "B-211", company: "Alpha Infra Corp", amount: 920.5, exp: 12, valid: true },
      { id: "B-144", company: "Bharat Constructions Ltd", amount: 847.3, exp: 25, valid: true },
      { id: "B-309", company: "Omega Builders", amount: 810.0, exp: 2, valid: false }, // Failed tech eval
      { id: "B-082", company: "National Engineering", amount: 890.0, exp: 18, valid: true }
    ]
  },
  {
    id: "T-2026-092",
    title: "Statewide School Laptop Distribution",
    type: "IT Hardware",
    budget: "₹120 Cr",
    deadline: "15 Nov 2026",
    status: "OPEN",
    bids: []
  },
  {
    id: "T-2026-104",
    title: "AIIMS MRI Machine Procurement",
    type: "Healthcare",
    budget: "₹45 Cr",
    deadline: "02 Dec 2026",
    status: "OPEN",
    bids: []
  },
  {
    id: "T-2026-112",
    title: "Midday Meal Pulses Supply - Q4",
    type: "Food Supply",
    budget: "₹8.5 Cr",
    deadline: "Closed",
    status: "AWARDED",
    bids: [
      { id: "B-881", company: "AgriCorp India", amount: 8.2, exp: 10, valid: true },
      { id: "B-882", company: "National Foods", amount: 8.4, exp: 15, valid: true }
    ]
  },
  {
    id: "T-2026-221",
    title: "Rural Broadband Expansion",
    type: "Telecom",
    budget: "₹350 Cr",
    deadline: "28 Oct 2026",
    status: "OPEN",
    bids: [
      { id: "B-901", company: "CommsNet Local", amount: 345.0, exp: 5, valid: true }
    ]
  }
];

export interface DrugStep {
  id: number;
  label: string;
  date: string;
  handler: string;
  hash: string;
  location: string;
  temp: string;
}

export interface DrugBatch {
  id: string;
  name: string;
  mfg: string;
  status: "VERIFIED" | "COUNTERFEIT";
  tempStatus: "Maintained" | "Excursion Detected" | "N/A";
  steps: DrugStep[];
}

export const DRUG_BATCHES: DrugBatch[] = [
  {
    id: "B-2026-8821",
    name: "Amoxicillin 500mg",
    mfg: "Sun Pharma",
    status: "VERIFIED",
    tempStatus: "Maintained",
    steps: [
      { id: 1, label: "Manufacturer", date: "10 Oct 2026", handler: "Sun Pharma Baddi", hash: generateTxHash().substring(0,14) + "...", location: "Baddi, HP", temp: "22.5°C" },
      { id: 2, label: "Distributor", date: "12 Oct 2026", handler: "North Express Logistics", hash: generateTxHash().substring(0,14) + "...", location: "Transit", temp: "21.0°C" },
      { id: 3, label: "Warehouse", date: "15 Oct 2026", handler: "Delhi State Depot", hash: generateTxHash().substring(0,14) + "...", location: "New Delhi", temp: "22.1°C" },
      { id: 4, label: "Retail", date: "18 Oct 2026", handler: "Apollo Pharmacy", hash: generateTxHash().substring(0,14) + "...", location: "New Delhi", temp: "22.0°C" }
    ]
  },
  {
    id: "B-2026-8822",
    name: "Paracetamol IV",
    mfg: "Cipla",
    status: "VERIFIED",
    tempStatus: "Maintained",
    steps: [
      { id: 1, label: "Manufacturer", date: "01 Nov 2026", handler: "Cipla Goa", hash: generateTxHash().substring(0,14) + "...", location: "Goa", temp: "20.5°C" }
    ]
  },
  {
    id: "B-2026-8823",
    name: "Insulin Glargine",
    mfg: "Biocon",
    status: "VERIFIED",
    tempStatus: "Excursion Detected",
    steps: [
      { id: 1, label: "Manufacturer", date: "05 Nov 2026", handler: "Biocon Bangalore", hash: generateTxHash().substring(0,14) + "...", location: "Bangalore", temp: "4.5°C" },
      { id: 2, label: "Transit", date: "07 Nov 2026", handler: "ColdChain Express", hash: generateTxHash().substring(0,14) + "...", location: "NH-44", temp: "12.0°C (Alert)" } // Spike!
    ]
  },
  {
    id: "X-993-FAKE",
    name: "Azithromycin 250",
    mfg: "Unknown",
    status: "COUNTERFEIT",
    tempStatus: "N/A",
    steps: [] // No history, fake!
  },
  {
    id: "B-2026-9911",
    name: "Losartan 50mg",
    mfg: "Dr. Reddy's",
    status: "VERIFIED",
    tempStatus: "Maintained",
    steps: [
      { id: 1, label: "Manufacturer", date: "20 Oct 2026", handler: "Dr. Reddy's Hyderabad", hash: generateTxHash().substring(0,14) + "...", location: "Hyderabad", temp: "24.0°C" },
      { id: 2, label: "Distributor", date: "22 Oct 2026", handler: "South Logistics", hash: generateTxHash().substring(0,14) + "...", location: "Chennai", temp: "23.5°C" }
    ]
  }
];


export interface Transaction {
  id: string;
  type: "PDS" | "LAND" | "HEALTH" | "TENDER";
  action: string;
  hash: string;
  time: string;
  color: string;
  bg: string;
  border: string;
}

export const RECENT_TRANSACTIONS: Transaction[] = [
  { id: "tx-1", type: "PDS", action: "Ration Claimed", hash: generateTxHash(), time: "2 mins ago", color: "text-[#FF9933]", bg: "bg-[#FF9933]/10", border: "border-[#FF9933]/20" },
  { id: "tx-2", type: "LAND", action: "Title Transferred", hash: generateTxHash(), time: "5 mins ago", color: "text-[#3B82F6]", bg: "bg-[#3B82F6]/10", border: "border-[#3B82F6]/20" },
  { id: "tx-3", type: "HEALTH", action: "Batch Registered", hash: generateTxHash(), time: "12 mins ago", color: "text-[#10B981]", bg: "bg-[#10B981]/10", border: "border-[#10B981]/20" },
  { id: "tx-4", type: "TENDER", action: "Bid Evaluated", hash: generateTxHash(), time: "18 mins ago", color: "text-[#8B5CF6]", bg: "bg-[#8B5CF6]/10", border: "border-[#8B5CF6]/20" },
  // ... can generate more seamlessly via the mockBlockchain generator 
];

export const INDIA_STATES = [
  { state: "Uttar Pradesh", abbr: "UP", claims: 845000 },
  { state: "Maharashtra", abbr: "MH", claims: 720000 },
  { state: "Bihar", abbr: "BR", claims: 650000 },
  { state: "West Bengal", abbr: "WB", claims: 580000 },
  { state: "Madhya Pradesh", abbr: "MP", claims: 510000 },
  { state: "Tamil Nadu", abbr: "TN", claims: 490000 },
  { state: "Rajasthan", abbr: "RJ", claims: 410000 },
  { state: "Gujarat", abbr: "GJ", claims: 380000 },
  { state: "Karnataka", abbr: "KA", claims: 350000 },
  { state: "Andhra Pradesh", abbr: "AP", claims: 310000 }
];
