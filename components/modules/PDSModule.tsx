"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShieldCheck, Loader2, Fingerprint, IndianRupee, Store, 
  AlertOctagon, CheckCircle2, Factory, FileText, ArrowRight,
  UserCheck, Wheat
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell 
} from "recharts";

// --- Mock Data ---
const CHART_DATA = [
  { state: "MH", claims: 4000, subsidy: 2400 },
  { state: "UP", claims: 8000, subsidy: 4800 },
  { state: "TN", claims: 2000, subsidy: 1200 },
  { state: "KA", claims: 3500, subsidy: 2100 },
];

const RECENT_TXS = [
  { hash: "0x8f2a...3b9c", citizen: "did:proofindia:MH...9x2", amount: "10kg", time: "2 mins ago" },
  { hash: "0x1e5c...4a1d", citizen: "did:proofindia:UP...4f1", amount: "5kg", time: "5 mins ago" },
  { hash: "0x9a3d...7c2e", citizen: "did:proofindia:TN...8b3", amount: "15kg", time: "12 mins ago" },
  { hash: "0x2b4e...8d3f", citizen: "did:proofindia:KA...1c4", amount: "5kg", time: "18 mins ago" },
];

export const PDSModule = () => {
  const [activeTab, setActiveTab] = useState<"CITIZEN" | "MERCHANT" | "GOVERNMENT">("CITIZEN");

  // --- Citizen State ---
  const [isZkpVerifying, setIsZkpVerifying] = useState(false);
  const [zkpStep, setZkpStep] = useState(0); // 0: unverified, 1: generating, 2: circom, 3: rsa, 4: verified
  const [isVerified, setIsVerified] = useState(false);
  const [zkpHash, setZkpHash] = useState("");
  
  const [isClaiming, setIsClaiming] = useState(false);
  const [claimStep, setClaimStep] = useState(0); // 0: unclaimed, 1: broadcasting, 2: paymaster, 3: success
  const [isClaimed, setIsClaimed] = useState(false);
  
  const [quota, setQuota] = useState({ 
    rice: { total: 5, claimed: 0 }, 
    wheat: { total: 5, claimed: 0 }, 
    sugar: { total: 1, claimed: 0 } 
  });

  // --- Merchant State ---
  const [merchantBalance, setMerchantBalance] = useState(2450);
  const [unauthDemoState, setUnauthDemoState] = useState<"IDLE" | "PROCESSING" | "ERROR">("IDLE");
  const [merchantClaims, setMerchantClaims] = useState(RECENT_TXS);

  // --- Citizen Functions ---
  const handleVerifyZkp = () => {
    setIsZkpVerifying(true);
    setZkpStep(1); // Generating ZKP

    setTimeout(() => setZkpStep(2), 1000); // Circom Circuit
    setTimeout(() => setZkpStep(3), 2000); // RSA Signature
    setTimeout(() => {
      setZkpStep(4); // Verified
      setIsZkpVerifying(false);
      setIsVerified(true);
      setZkpHash("0x" + Array.from({length: 8}, () => Math.floor(Math.random() * 16).toString(16)).join("") + "..." + Array.from({length: 4}, () => Math.floor(Math.random() * 16).toString(16)).join(""));
    }, 3000);
  };

  const handleClaimRation = () => {
    setIsClaiming(true);
    setClaimStep(1); // Broadcasting
    
    setTimeout(() => setClaimStep(2), 1500); // Paymaster
    setTimeout(() => {
      setClaimStep(3); // Success
      setIsClaiming(false);
      setIsClaimed(true);
      setQuota({
        rice: { total: 5, claimed: 5 },
        wheat: { total: 5, claimed: 5 },
        sugar: { total: 1, claimed: 1 }
      });
      setMerchantBalance(prev => prev + 110); // Simulation: + value
      setMerchantClaims([{ hash: "0x4f2a...b831", citizen: "did:proofindia:TN...migrate", amount: "11kg", time: "Just now" }, ...merchantClaims.slice(0, 3)]);
    }, 3000);
  };

  // --- Merchant Functions ---
  const handleUnauthorizedTransfer = () => {
    setUnauthDemoState("PROCESSING");
    setTimeout(() => {
      setUnauthDemoState("ERROR");
      setTimeout(() => setUnauthDemoState("IDLE"), 5000);
    }, 1500);
  };

  // --- Helper Components ---
  const ProgressBar = ({ label, claimed, total, unit }: { label: string, claimed: number, total: number, unit: string }) => {
    const percentage = (claimed / total) * 100;
    return (
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-300 font-medium">{label}</span>
          <span className="text-gray-400">{claimed}/{total}{unit} Claimed</span>
        </div>
        <div className="h-3 w-full bg-primary rounded-full overflow-hidden border border-white/5">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={`h-full ${percentage === 100 ? 'bg-secondary' : 'bg-accent'}`}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* ── Tabs ── */}
      <div className="flex p-1 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl mb-8 w-full max-w-md mx-auto">
        {(["CITIZEN", "MERCHANT", "GOVERNMENT"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all ${
              activeTab === tab 
                ? "bg-accent text-primary shadow-lg" 
                : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="w-full max-w-5xl mx-auto">
        <AnimatePresence mode="wait">
          
          {/* ══════════════ CITIZEN VIEW ══════════════ */}
          {activeTab === "CITIZEN" && (
            <motion.div
              key="citizen"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="glass rounded-2xl p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 blur-[80px] rounded-full pointer-events-none mb-10"></div>
                
                {/* Profile Side */}
                <div className="w-full md:w-1/3 space-y-6 relative z-10">
                  <div className="flex items-center gap-4 border-b border-white/10 pb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border-2 border-accent flex items-center justify-center shadow-lg">
                      <UserCheck className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">Ramesh Kumar</h2>
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-secondary/20 text-secondary text-xs font-medium border border-secondary/30 mt-1">
                        <CheckCircle2 className="w-3 h-3" /> NFSA Eligible
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="text-sm">
                      <span className="text-gray-500 block mb-0.5">Location Status</span>
                      <span className="text-gray-300 font-medium flex gap-2 items-center">
                        Bihar <ArrowRight className="w-3 h-3 text-accent" /> Tamil Nadu (Migrant)
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-500 block mb-0.5">DID</span>
                      <span className="text-gray-300 font-mono text-xs break-all">did:proofindia:0x8f4c...3e1a</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <h3 className="text-sm font-semibold text-white mb-4">Monthly Quota</h3>
                    <ProgressBar label="Rice" claimed={quota.rice.claimed} total={quota.rice.total} unit="kg" />
                    <ProgressBar label="Wheat" claimed={quota.wheat.claimed} total={quota.wheat.total} unit="kg" />
                    <ProgressBar label="Sugar" claimed={quota.sugar.claimed} total={quota.sugar.total} unit="kg" />
                  </div>
                </div>

                {/* Action Side */}
                <div className="w-full md:w-2/3 md:pl-8 md:border-l border-white/10 relative z-10 h-full flex flex-col justify-center">
                  
                  {!isVerified ? (
                    <div className="flex flex-col items-center justify-center text-center py-8">
                      <div className="w-20 h-20 rounded-full bg-primary border-4 border-background flex items-center justify-center mb-6 relative">
                        {isZkpVerifying && (
                          <div className="absolute inset-0 rounded-full border-4 border-accent border-t-transparent animate-spin"></div>
                        )}
                        <Fingerprint className={`w-10 h-10 ${isZkpVerifying ? "text-accent animate-pulse" : "text-gray-400"}`} />
                      </div>
                      
                      <h3 className="text-2xl font-bold text-white mb-2">ZKP Identity Verification</h3>
                      <p className="text-gray-400 text-sm mb-8 max-w-sm">
                        Prove eligibility without revealing your Aadhaar number or biometrics to the network.
                      </p>

                      {!isZkpVerifying ? (
                        <button 
                          onClick={handleVerifyZkp}
                          className="w-full max-w-xs px-6 py-4 rounded-xl bg-accent text-primary font-bold hover:bg-opacity-90 transition-all shadow-lg hover:-translate-y-1 flex justify-center items-center gap-2"
                        >
                          <Fingerprint className="w-5 h-5" /> Verify via Aadhaar ZKP
                        </button>
                      ) : (
                        <div className="w-full max-w-xs p-4 rounded-xl bg-black/40 border border-white/10 text-left">
                          <div className="flex items-center gap-3 mb-2">
                            <Loader2 className="w-5 h-5 text-accent animate-spin" />
                            <span className="text-sm font-medium text-accent">
                              {zkpStep === 1 && "Generating Zero-Knowledge Proof..."}
                              {zkpStep === 2 && "Executing Circom Circuit..."}
                              {zkpStep === 3 && "Verifying RSA Signature..."}
                            </span>
                          </div>
                          <div className="w-full bg-primary h-1.5 rounded-full overflow-hidden">
                            <motion.div 
                              className="h-full bg-accent"
                              initial={{ width: "0%" }}
                              animate={{ width: zkpStep === 1 ? "30%" : zkpStep === 2 ? "60%" : "90%" }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center justify-center text-center py-4"
                    >
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/30 text-secondary mb-6">
                        <ShieldCheck className="w-5 h-5" />
                        <span className="text-sm font-medium">Identity Verified ✓ — Aadhaar secured on device</span>
                      </div>

                      <div className="px-4 py-3 rounded-lg bg-black/40 border border-white/5 font-mono text-xs text-gray-400 mb-8 break-all max-w-md w-full">
                        <span className="text-gray-600 block mb-1 uppercase text-[10px] tracking-wider font-sans">Zero-Knowledge Proof Hash</span>
                        zkProof: {zkpHash}
                      </div>

                      {!isClaimed ? (
                        <div className="w-full max-w-xs">
                          {!isClaiming ? (
                            <button
                              onClick={handleClaimRation}
                              className="w-full px-6 py-4 rounded-xl bg-accent text-primary font-bold hover:bg-opacity-90 transition-all shadow-lg hover:-translate-y-1 flex justify-center items-center gap-2"
                            >
                              <Wheat className="w-5 h-5" /> Claim Full Ration
                            </button>
                          ) : (
                            <div className="p-4 rounded-xl bg-black/40 border border-white/10 text-left">
                              <div className="flex items-center gap-3 mb-2">
                                <Loader2 className="w-5 h-5 text-accent animate-spin" />
                                <span className="text-sm font-medium text-white">
                                  {claimStep === 1 && "Broadcasting transaction..."}
                                  {claimStep === 2 && "Paymaster covering gas fee..."}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="w-full max-w-md p-6 rounded-xl border border-secondary/30 bg-secondary/10 flex flex-col items-center"
                        >
                          <CheckCircle2 className="w-12 h-12 text-secondary mb-3" />
                          <h4 className="text-lg font-bold text-white mb-2">Ration Claimed Successfully</h4>
                          <a href="#" className="text-xs text-secondary hover:underline font-mono">
                            Transaction: 0x4f2a...b831
                          </a>
                        </motion.div>
                      )}
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ══════════════ MERCHANT VIEW ══════════════ */}
          {activeTab === "MERCHANT" && (
            <motion.div
              key="merchant"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="glass rounded-2xl p-6 md:p-8 relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[80px] rounded-full pointer-events-none mb-10"></div>
                 
                 <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-6 mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-white flex items-center gap-3 mb-1">
                        <Store className="w-6 h-6 text-blue-400" />
                        FPS Dealer Portal
                      </h2>
                      <p className="text-gray-400 text-sm">Ram Stores, Tamil Nadu (Whitelisted Node)</p>
                    </div>

                    <div className="mt-4 md:mt-0 p-4 rounded-xl bg-primary border border-white/10 min-w-[200px]">
                      <span className="text-xs text-gray-500 uppercase tracking-wider block mb-1">Programmable e-RUPI Balance</span>
                      <div className="text-3xl font-bold text-white flex items-center gap-1">
                        <IndianRupee className="w-6 h-6 text-accent" />
                        {merchantBalance.toLocaleString()}
                      </div>
                    </div>
                 </div>

                 <div className="grid md:grid-cols-2 gap-8">
                    {/* Left: Txs */}
                    <div>
                      <h3 className="text-base font-semibold text-white mb-4">Incoming Claims Feed</h3>
                      <div className="space-y-3">
                        {merchantClaims.map((tx, idx) => (
                           <div key={idx} className="p-3 rounded-lg border border-white/5 bg-black/40 flex flex-col gap-2">
                             <div className="flex justify-between items-center">
                               <span className="text-xs font-mono text-gray-300 bg-primary px-2 py-0.5 rounded">{tx.hash}</span>
                               <span className="text-xs text-gray-500">{tx.time}</span>
                             </div>
                             <div className="flex justify-between items-center">
                               <span className="text-sm text-gray-400 font-mono truncate mr-2">{tx.citizen}</span>
                               <span className="text-sm font-bold text-secondary bg-secondary/10 px-2 py-1 rounded">+{tx.amount} & e-Rupi</span>
                             </div>
                           </div>
                        ))}
                      </div>
                    </div>

                    {/* Right: Demo */}
                    <div className="p-6 rounded-2xl bg-black/40 border border-white/5 flex flex-col">
                      <div className="flex items-center gap-2 mb-4">
                        <Factory className="w-5 h-5 text-gray-400" />
                        <h3 className="text-base font-semibold text-white">Security Demonstration</h3>
                      </div>
                      <p className="text-sm text-gray-400 mb-6 flex-grow leading-relaxed">
                        e-Rupi subsidies are cryptographically locked to food distribution. Try moving funds to an unauthorized non-FPS wallet.
                      </p>

                      {unauthDemoState === "IDLE" && (
                        <button 
                          onClick={handleUnauthorizedTransfer}
                          className="w-full py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-medium transition-all"
                        >
                          Attempt Unauthorized Transfer
                        </button>
                      )}

                      {unauthDemoState === "PROCESSING" && (
                        <div className="w-full py-3 rounded-xl bg-primary flex justify-center items-center border border-white/5">
                          <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                        </div>
                      )}

                      {unauthDemoState === "ERROR" && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="w-full p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3"
                        >
                          <AlertOctagon className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                          <div className="text-sm">
                            <span className="font-bold text-red-400 block mb-1">❌ SMART CONTRACT REJECTED</span>
                            <span className="text-red-200/70 font-mono text-xs">Error: UNAUTHORIZED_RECIPIENT_NOT_FPS. Funds are cryptographically locked to food distribution only.</span>
                          </div>
                        </motion.div>
                      )}
                    </div>
                 </div>
              </div>
            </motion.div>
          )}

          {/* ══════════════ GOVERNMENT VIEW ══════════════ */}
          {activeTab === "GOVERNMENT" && (
            <motion.div
              key="government"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="grid md:grid-cols-3 gap-6">
                <div className="glass rounded-2xl p-6 border-l-4 border-l-accent">
                  <span className="text-xs text-gray-400 uppercase tracking-wider mb-1 block">Total Claims Today</span>
                  <div className="text-3xl font-bold text-white">142,593</div>
                </div>
                <div className="glass rounded-2xl p-6 border-l-4 border-l-secondary">
                  <span className="text-xs text-gray-400 uppercase tracking-wider mb-1 block">Total Subsidy Disbursed</span>
                  <div className="text-3xl font-bold text-white flex items-center gap-1">
                    <IndianRupee className="w-6 h-6" /> 18.2M
                  </div>
                </div>
                <div className="glass rounded-2xl p-6 border-l-4 border-l-blue-500">
                  <span className="text-xs text-gray-400 uppercase tracking-wider mb-1 block">Active FPS Nodes</span>
                  <div className="text-3xl font-bold text-white">5,204</div>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="glass rounded-2xl p-6 md:col-span-2">
                  <h3 className="text-base font-semibold text-white mb-6">Claims & Subsidy Flow by State</h3>
                  <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={CHART_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                        <XAxis dataKey="state" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                        <RechartsTooltip 
                          cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                          contentStyle={{ backgroundColor: '#0D1B3E', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} 
                        />
                        <Bar dataKey="claims" fill="#FF9933" radius={[4, 4, 0, 0]} name="Claims" />
                        <Bar dataKey="subsidy" fill="#10B981" radius={[4, 4, 0, 0]} name="Subsidy (Thou ₹)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass rounded-2xl p-6 md:col-span-1 overflow-auto">
                  <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gray-400" /> Recent Network Txs
                  </h3>
                  <div className="space-y-4">
                    {RECENT_TXS.map((tx, idx) => (
                      <div key={idx} className="pb-3 border-b border-white/5 last:border-0 last:pb-0">
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-xs font-mono text-gray-400 truncate max-w-[120px]">{tx.hash}</span>
                          <span className="text-xs text-gray-500">{tx.time}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-white truncate pr-2">Citizen **{tx.citizen.slice(-4)}</span>
                          <span className="font-semibold text-secondary">{tx.amount}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};
