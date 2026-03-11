/**
 * mockBlockchain.ts
 * Simulates blockchain interactions for the ProofIndia demonstrator.
 */

export const generateTxHash = (): string => {
  const chars = '0123456789abcdef';
  let hash = '0x';
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash;
};

export const generateBlockNumber = (): number => {
  return Math.floor(Math.random() * (52000 - 48000 + 1)) + 48000;
};

export interface SimulationResult {
  hash: string;
  block: number;
  timestamp: string;
  gasUsed: string;
  status: "SUCCESS" | "FAILED";
}

export const simulateTransaction = async (action: string): Promise<SimulationResult> => {
  // Simulate network delay of 2-3 seconds
  const delay = Math.floor(Math.random() * 1000) + 2000;
  
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        hash: generateTxHash(),
        block: generateBlockNumber(),
        timestamp: new Date().toISOString(),
        gasUsed: "0 (Paymaster)",
        status: "SUCCESS"
      });
    }, delay);
  });
};

export interface ZKProofResult {
  proof: string;
  publicSignals: string[];
  verificationTime: string;
  circuit: string;
}

export const generateZKProof = (): ZKProofResult => {
  const hashPrefix = "0x" + Array.from({length: 4}, () => Math.floor(Math.random() * 16).toString(16)).join("");
  const hashSuffix = Array.from({length: 4}, () => Math.floor(Math.random() * 16).toString(16)).join("");
  
  return {
    proof: `${hashPrefix}...${hashSuffix}`,
    publicSignals: [
      "0x0000000000000000000000000000000000000000000000000000000000000001",
      generateTxHash().substring(0, 66)
    ],
    verificationTime: (Math.random() * (3.5 - 1.2) + 1.2).toFixed(1) + "s",
    circuit: "Circom Groth16"
  };
};
