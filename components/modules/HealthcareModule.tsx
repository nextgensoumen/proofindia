"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Pill, Navigation, Activity, ShieldAlert,
  Thermometer, CheckCircle2, Factory, Truck, 
  Warehouse, Store, AlertOctagon, Loader2, Link2, 
  Search, PackageCheck
} from "lucide-react";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine 
} from "recharts";

// --- Mock Data ---
const TEMP_DATA = [
  { time: '00:00', temp: 4.2 }, { time: '04:00', temp: 4.5 },
  { time: '08:00', temp: 4.8 }, { time: '12:00', temp: 4.1 },
  { time: '16:00', temp: 6.8 }, // Spike during transit
  { time: '20:00', temp: 4.3 }, { time: '24:00', temp: 4.4 },
];

const RECENT_BATCHES = [
  { id: "B-2026-8821", name: "Amoxicillin 500mg", mfg: "Sun Pharma", status: "VERIFIED", temp: "Maintained" },
  { id: "B-2026-8822", name: "Paracetamol IV", mfg: "Cipla", status: "VERIFIED", temp: "Maintained" },
  { id: "B-2026-8823", name: "Insulin Glargine", mfg: "Biocon", status: "VERIFIED", temp: "Excursion Detected" },
  { id: "X-993-FAKE", name: "Azithromycin 250", mfg: "Unknown", status: "COUNTERFEIT", temp: "N/A" },
];

const TRACKING_STEPS = [
  { id: 1, label: "Manufacturer", icon: Factory, date: "10 Oct 2026, 09:12 AM", handler: "Sun Pharma Baddi", hash: "0x8f2a...3b9c", location: "Baddi, HP", temp: "22°C" },
  { id: 2, label: "Distributor", icon: Truck, date: "12 Oct 2026, 14:30 PM", handler: "North Express Logistics", hash: "0x1e5c...4a1d", location: "Transit (NH-44)", temp: "4.5°C" },
  { id: 3, label: "State Warehouse", icon: Warehouse, date: "15 Oct 2026, 08:45 AM", handler: "Delhi State Depot", hash: "0x9a3d...7c2e", location: "New Delhi", temp: "4.2°C" },
  { id: 4, label: "Retail / Hospital", icon: Store, date: "18 Oct 2026, 11:20 AM", handler: "AIIMS Pharmacy", hash: "0x2b4e...8d3f", location: "New Delhi", temp: "5.1°C", current: true },
];

export const HealthcareModule = () => {
  const [activeTab, setActiveTab] = useState<"REGISTER" | "TRACK" | "DASHBOARD">("REGISTER");

  // --- Register State ---
  const [regForm, setRegForm] = useState({ batchId: "", drug: "", mfg: "", qty: "", mfgDate: "", expDate: "", storage: "2-8°C (Cold Chain)" });
  const [regStatus, setRegStatus] = useState<"IDLE" | "PROCESSING" | "SUCCESS">("IDLE");

  // --- Track State ---
  const [trackQuery, setTrackQuery] = useState("");
  const [trackStatus, setTrackStatus] = useState<"IDLE" | "SEARCHING" | "FOUND" | "COUNTERFEIT">("IDLE");

  // --- Handlers ---
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.batchId || !regForm.drug || !regForm.mfg) return;
    
    setRegStatus("PROCESSING");
    setTimeout(() => {
      setRegStatus("SUCCESS");
    }, 2500);
  };

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackQuery) return;
    
    setTrackStatus("SEARCHING");
    setTimeout(() => {
      if (trackQuery.toLowerCase().includes("fake") || trackQuery.includes("999")) {
        setTrackStatus("COUNTERFEIT");
      } else {
        setTrackStatus("FOUND");
      }
    }, 2000);
  };

  return (
    <div className="w-full flex flex-col items-center">
      
      {/* ── STATS BAR ── */}
      <div className="w-full max-w-6xl mb-8 flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-white/10 glass rounded-2xl overflow-hidden border border-white/5 shadow-xl">
        <div className="flex-1 p-4 sm:p-6 flex flex-col items-center text-center bg-red-500/5">
          <span className="text-3xl font-bold text-red-500 mb-1 flex items-center gap-1">
             <ShieldAlert className="w-6 h-6" /> 12,847
          </span>
          <span className="text-xs uppercase tracking-wider text-red-200/50 flex items-center gap-1">Counterfeit Drugs Blocked</span>
        </div>
        <div className="flex-1 p-4 sm:p-6 flex flex-col items-center text-center">
          <span className="text-3xl font-bold text-white mb-1">2,34,891</span>
          <span className="text-xs uppercase tracking-wider text-gray-400">Total Batches Tracked</span>
        </div>
        <div className="flex-1 p-4 sm:p-6 flex flex-col items-center text-center bg-emerald-500/5">
          <span className="text-3xl font-bold text-emerald-400 mb-1">99.2%</span>
          <span className="text-xs uppercase tracking-wider text-emerald-200/50">Cold Chain Compliance</span>
        </div>
      </div>

      <div className="w-full max-w-6xl">
         
         {/* Navigation */}
         <div className="flex p-1 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl mb-8 w-full max-w-xl mx-auto">
          {(["REGISTER", "TRACK", "DASHBOARD"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                 setActiveTab(tab);
                 setRegStatus("IDLE");
                 setTrackStatus("IDLE");
              }}
              className={`flex-1 py-3 text-sm font-semibold rounded-xl transition-all flex justify-center items-center gap-2 ${
                activeTab === tab 
                  ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)]" 
                  : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              {tab === "REGISTER" && <PackageCheck className="w-4 h-4" />}
              {tab === "TRACK" && <Navigation className="w-4 h-4" />}
              {tab === "DASHBOARD" && <Activity className="w-4 h-4" />}
              <span className="hidden sm:inline">
                 {tab === "REGISTER" && "Register Batch"}
                 {tab === "TRACK" && "Track Supply Chain"}
                 {tab === "DASHBOARD" && "Verification Dash"}
              </span>
              <span className="sm:hidden">{tab}</span>
            </button>
          ))}
        </div>

        <div className="glass rounded-2xl border border-white/10 p-6 md:p-10 min-h-[500px] relative overflow-hidden">
          {/* Subtle Background Glow */}
          <div className="absolute -top-[20%] right-[10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none"></div>

          <AnimatePresence mode="wait">

            {/* 1. REGISTER DRUG BATCH */}
            {activeTab === "REGISTER" && (
              <motion.div
                key="register"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
                className="max-w-3xl mx-auto"
              >
                 <div className="text-center mb-10">
                    <h2 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-2">
                       <Pill className="w-8 h-8 text-emerald-400" /> Register Drug Batch
                    </h2>
                    <p className="text-gray-400 text-sm">Create the genesis immutable record for a pharmaceutical batch.</p>
                 </div>

                 {regStatus === "IDLE" && (
                    <form onSubmit={handleRegister} className="space-y-4">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div>
                            <label className="block text-sm text-gray-400 mb-1">Batch ID</label>
                            <input required type="text" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors uppercase font-mono" placeholder="B-2024-8821" value={regForm.batchId} onChange={e => setRegForm({...regForm, batchId: e.target.value})} />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-400 mb-1">Drug Name / Molecule</label>
                            <input required type="text" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors" placeholder="Amoxicillin 500mg" value={regForm.drug} onChange={e => setRegForm({...regForm, drug: e.target.value})} />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm text-gray-400 mb-1">Manufacturer</label>
                            <input required type="text" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors" placeholder="Licensed Pharmaceutical Corp" value={regForm.mfg} onChange={e => setRegForm({...regForm, mfg: e.target.value})} />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-400 mb-1">Quantity (Units)</label>
                            <input required type="number" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors" placeholder="50000" value={regForm.qty} onChange={e => setRegForm({...regForm, qty: e.target.value})} />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-400 mb-1">Storage Condition</label>
                            <select className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors appearance-none" value={regForm.storage} onChange={e => setRegForm({...regForm, storage: e.target.value})}>
                              <option value="Ambient (15-25°C)">Ambient (15-25°C)</option>
                              <option value="Cold Chain (2-8°C)">Cold Chain (2-8°C)</option>
                              <option value="Frozen (-20°C)">Frozen (-20°C)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm text-gray-400 mb-1">Manufacture Date</label>
                            <input required type="date" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors [color-scheme:dark]" value={regForm.mfgDate} onChange={e => setRegForm({...regForm, mfgDate: e.target.value})} />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-400 mb-1">Expiry Date</label>
                            <input required type="date" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors [color-scheme:dark]" value={regForm.expDate} onChange={e => setRegForm({...regForm, expDate: e.target.value})} />
                          </div>
                       </div>

                       <div className="pt-6">
                         <button type="submit" className="w-full flex justify-center items-center gap-2 py-4 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-500 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:scale-[1.01]">
                           <Link2 className="w-5 h-5" /> Register Batch on Blockchain
                         </button>
                       </div>
                    </form>
                 )}

                 {regStatus === "PROCESSING" && (
                    <div className="py-20 flex flex-col items-center">
                       <Loader2 className="w-16 h-16 text-emerald-500 animate-spin mb-6" />
                       <h3 className="text-xl font-bold text-white mb-2">Deploying Batch to Network...</h3>
                       <p className="text-gray-400 text-sm">Creating an unalterable genesis block for {regForm.batchId || "B-2024-8821"}</p>
                    </div>
                 )}

                 {regStatus === "SUCCESS" && (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-16 text-center">
                       <div className="w-24 h-24 bg-emerald-500/20 border-2 border-emerald-500 rounded-full flex flex-col items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(16,185,129,0.4)]">
                          <CheckCircle2 className="w-12 h-12 text-emerald-400" />
                       </div>
                       <h3 className="text-2xl font-bold text-white mb-3">Batch Registered Successfully</h3>
                       <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mb-6 font-mono text-sm max-w-sm mx-auto">
                          <span className="truncate">Batch {regForm.batchId || "B-2024-8821"}</span> — Immutable manufacturing record created
                       </div>
                       <div className="text-xs font-mono text-gray-500 max-w-xs mx-auto break-all bg-black/40 p-3 rounded-xl border border-white/5 mb-8">
                          Tx Hash: 0x2f9a{Array.from({length: 40}, () => Math.floor(Math.random() * 16).toString(16)).join("")}
                       </div>
                       <button onClick={() => {setRegStatus("IDLE"); setRegForm({...regForm, batchId: ""});}} className="text-sm font-medium text-gray-400 hover:text-white underline underline-offset-4">
                          Register another batch
                       </button>
                    </motion.div>
                 )}
              </motion.div>
            )}

            {/* 2. TRACK SUPPLY CHAIN (WOW MOMENT) */}
            {activeTab === "TRACK" && (
              <motion.div
                key="track"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
              >
                 <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-white mb-2 flex items-center justify-center gap-2">
                       <Navigation className="w-6 h-6 text-emerald-400" /> Verify Batch Origin
                    </h2>
                    <p className="text-sm text-gray-400 max-w-lg mx-auto">
                       Scan or enter a Batch ID to trace its entire lifecycle on the blockchain. <br/>
                       <span className="text-emerald-500/50 mt-1 block">Try "fake" or "999" to trigger counterfeit detection.</span>
                    </p>
                 </div>

                 <form onSubmit={handleTrack} className="flex gap-2 max-w-xl mx-auto mb-12">
                   <div className="relative flex-1">
                      <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-500" />
                      <input 
                        type="text" 
                        placeholder="Enter Batch ID (e.g., B-2026-8821)" 
                        className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors uppercase font-mono"
                        value={trackQuery}
                        onChange={e => setTrackQuery(e.target.value)}
                      />
                   </div>
                   <button type="submit" disabled={trackStatus === "SEARCHING"} className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                     {trackStatus === "SEARCHING" ? <Loader2 className="w-5 h-5 animate-spin" /> : "Trace"}
                   </button>
                 </form>

                 {trackStatus === "FOUND" && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full">
                       
                       <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 md:px-8">
                          <div>
                             <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                                <CheckCircle2 className="w-6 h-6 text-emerald-500" /> Authentic Batch Verified
                             </h3>
                             <p className="text-sm font-mono text-emerald-400 mt-1">ID: {trackQuery.toUpperCase() || "B-2026-8821"} — Amoxicillin 500mg</p>
                          </div>
                          <div className="mt-4 md:mt-0 p-3 rounded-xl bg-black/40 border border-white/10 text-right">
                             <span className="text-[10px] text-gray-500 block uppercase tracking-wider mb-1">Cold Chain Integrity</span>
                             <span className="text-sm font-bold text-emerald-500 flex items-center gap-1 justify-end"><Thermometer className="w-4 h-4"/> 100% Maintained</span>
                          </div>
                       </div>

                       {/* Horizontal Stepper */}
                       <div className="relative max-w-5xl mx-auto px-4 md:px-0">
                          {/* Connector Line */}
                          <div className="absolute top-8 left-10 right-10 h-1 bg-white/10 hidden md:block">
                             <motion.div 
                               initial={{ width: "0%" }}
                               animate={{ width: "100%" }}
                               transition={{ duration: 2, ease: "easeInOut" }}
                               className="h-full bg-emerald-500 relative"
                             >
                                <div className="absolute top-0 right-0 w-8 h-full bg-emerald-300 blur-[4px]"></div>
                             </motion.div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
                             {TRACKING_STEPS.map((step, idx) => {
                                const Icon = step.icon;
                                return (
                                   <div key={step.id} className="relative flex md:flex-col items-start md:items-center text-left md:text-center gap-4 md:gap-0">
                                      
                                      <motion.div 
                                        initial={{ scale: 0 }} 
                                        animate={{ scale: 1 }} 
                                        transition={{ delay: idx * 0.5, type: "spring" }}
                                        className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex flex-col items-center justify-center shrink-0 border-4 mb-4 ${step.current ? 'bg-emerald-600 border-[#050A1A] text-white shadow-[0_0_20px_rgba(16,185,129,0.5)] z-20' : 'bg-[#050A1A] border-emerald-500 text-emerald-500'}`}
                                      >
                                         <Icon className="w-6 h-6" />
                                      </motion.div>

                                      <motion.div 
                                        initial={{ opacity: 0, y: 10 }} 
                                        animate={{ opacity: 1, y: 0 }} 
                                        transition={{ delay: (idx * 0.5) + 0.3 }}
                                        className="flex-1 w-full"
                                      >
                                         <h4 className="text-sm font-bold text-white mb-1 whitespace-nowrap">{step.label}</h4>
                                         <p className="text-xs font-semibold text-emerald-400 mb-2 truncate">{step.handler}</p>
                                         
                                         <div className="bg-black/60 p-2 rounded-lg border border-white/5 space-y-1.5 min-w-[140px] shadow-sm">
                                            <div className="flex justify-between items-center text-[10px]">
                                               <span className="text-gray-500">Date</span>
                                               <span className="text-gray-300">{step.date.split(",")[0]}</span>
                                            </div>
                                            <div className="flex justify-between items-center text-[10px]">
                                               <span className="text-gray-500">Temp</span>
                                               <span className={`font-mono ${parseFloat(step.temp) > 8 ? 'text-red-400' : 'text-emerald-400'}`}>{step.temp}</span>
                                            </div>
                                            <div className="flex justify-between items-center text-[10px]">
                                               <span className="text-gray-500">Tx</span>
                                               <span className="text-gray-400 font-mono truncate max-w-[60px]">{step.hash}</span>
                                            </div>
                                         </div>
                                      </motion.div>
                                   </div>
                                )
                             })}
                          </div>
                       </div>
                    </motion.div>
                 )}

                 {trackStatus === "COUNTERFEIT" && (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-10 max-w-xl mx-auto text-center">
                       <div className="w-24 h-24 bg-red-500/10 border-4 border-dashed border-red-500/50 rounded-full flex flex-col items-center justify-center mx-auto mb-6 relative">
                          <div className="absolute inset-0 rounded-full bg-red-500/20 blur-xl animate-pulse"></div>
                          <AlertOctagon className="w-12 h-12 text-red-500 relative z-10" />
                       </div>
                       <h3 className="text-3xl font-extrabold text-white mb-3 tracking-tight">COUNTERFEIT DETECTED</h3>
                       
                       <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-5 mb-8 text-left">
                          <p className="text-red-200 text-sm leading-relaxed mb-4">
                             <strong>CRITICAL ALERT:</strong> The batch ID <strong className="font-mono bg-red-500/20 px-1 py-0.5 rounded">{trackQuery.toUpperCase()}</strong> does not exist in the national ProofIndia ledger.
                          </p>
                          <ul className="space-y-2 text-xs text-red-200/80 font-mono list-disc pl-4">
                             <li>No genesis block minted by a licensed manufacturer.</li>
                             <li>Cryptographic signature absent.</li>
                             <li>Do not consume. Product has been flagged to regulatory authorities.</li>
                          </ul>
                       </div>

                       <button onClick={() => {setTrackStatus("IDLE"); setTrackQuery("");}} className="text-sm font-medium text-gray-500 hover:text-white underline underline-offset-4">Reset Search</button>
                    </motion.div>
                 )}
              </motion.div>
            )}

            {/* 3. VERIFICATION DASHBOARD */}
            {activeTab === "DASHBOARD" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
              >
                 <div className="flex justify-between items-end mb-8 border-b border-white/10 pb-6">
                    <div>
                       <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                         <Activity className="w-6 h-6 text-emerald-400" /> Regulatory Analytics
                       </h2>
                       <p className="text-gray-400 text-sm mt-1">Live national monitoring of cold chain compliance and authentication.</p>
                    </div>
                 </div>

                 <div className="grid lg:grid-cols-2 gap-8">
                    
                    {/* Left: Recharts */}
                    <div className="p-6 rounded-2xl bg-black/40 border border-white/5 flex flex-col">
                       <h3 className="text-base font-semibold text-white mb-6 flex justify-between items-center">
                          Cold Chain Integrity (Batch B-2026-8823)
                          <span className="text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-1 rounded-full uppercase tracking-wider">Excursion Detected</span>
                       </h3>
                       <div className="flex-1 w-full min-h-[250px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={TEMP_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                              <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                              <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} domain={[0, 10]} />
                              <RechartsTooltip 
                                contentStyle={{ backgroundColor: '#0D1B3E', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} 
                              />
                              <ReferenceLine y={8} label={{ position: 'top', value: 'Max Limit (8°C)', fill: '#ef4444', fontSize: 10 }} stroke="#ef4444" strokeDasharray="3 3" />
                              <ReferenceLine y={2} label={{ position: 'bottom', value: 'Min Limit (2°C)', fill: '#3b82f6', fontSize: 10 }} stroke="#3b82f6" strokeDasharray="3 3" />
                              <Line type="monotone" dataKey="temp" stroke="#10B981" strokeWidth={3} dot={{ fill: '#10B981', r: 4 }} activeDot={{ r: 6 }} name="Temperature °C" />
                            </LineChart>
                          </ResponsiveContainer>
                       </div>
                    </div>

                    {/* Right: Table */}
                    <div className="p-6 rounded-2xl bg-black/40 border border-white/5 overflow-hidden flex flex-col">
                       <h3 className="text-base font-semibold text-white mb-6">Recent Verifications</h3>
                       <div className="overflow-x-auto flex-1">
                          <table className="w-full text-left text-sm whitespace-nowrap">
                             <thead>
                                <tr className="text-gray-500 border-b border-white/10">
                                   <th className="pb-3 font-medium">Batch ID</th>
                                   <th className="pb-3 font-medium">Drug</th>
                                   <th className="pb-3 font-medium">Status / Integrity</th>
                                </tr>
                             </thead>
                             <tbody className="divide-y divide-white/5">
                                {RECENT_BATCHES.map((batch, idx) => (
                                   <tr key={idx} className="hover:bg-white/5 transition-colors">
                                      <td className={`py-4 font-mono ${batch.status === 'COUNTERFEIT' ? 'text-red-400' : 'text-gray-300'}`}>{batch.id}</td>
                                      <td className="py-4 text-white">
                                         {batch.name}
                                         <span className="block text-[10px] text-gray-500">{batch.mfg}</span>
                                      </td>
                                      <td className="py-4 flex flex-col gap-1 items-start">
                                         {batch.status === 'VERIFIED' ? (
                                            <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[10px] uppercase font-bold border border-emerald-500/20 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> {batch.status}</span>
                                         ) : (
                                            <span className="bg-red-500/10 text-red-500 px-2 py-0.5 rounded text-[10px] uppercase font-bold border border-red-500/20 flex items-center gap-1"><AlertOctagon className="w-3 h-3"/> {batch.status}</span>
                                         )}
                                         <span className={`text-[10px] mt-1 ${batch.temp === 'Maintained' ? 'text-gray-400' : batch.temp === 'N/A' ? 'text-gray-600' : 'text-amber-500'}`}>{batch.temp}</span>
                                      </td>
                                   </tr>
                                ))}
                             </tbody>
                          </table>
                       </div>
                    </div>

                 </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};
