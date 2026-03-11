"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Building2, Search, FileText, CheckCircle2, AlertOctagon,
  ArrowRightCircle, User, MapPin, Hash, ShieldCheck, 
  Loader2, BadgeCheck
} from "lucide-react";

// --- Mock Initial Data ---
const INITIAL_HISTORY = [
  { date: "2019-03-12", owner: "Suresh Patel", hash: "0x8f2a...3b9c", note: "Original Registration" },
  { date: "2022-07-08", owner: "Priya Sharma", hash: "0x1e5c...4a1d", note: "Title Transfer" },
];

export const LandModule = () => {
  const [activeSegment, setActiveSegment] = useState<"REGISTER" | "VERIFY" | "TRANSFER">("REGISTER");

  // --- Register State ---
  const [regForm, setRegForm] = useState({ owner: "", aadhaar: "", location: "", area: "", type: "Residential" });
  const [regStatus, setRegStatus] = useState<"IDLE" | "PROCESSING" | "SUCCESS">("IDLE");
  const [registeredParcel, setRegisteredParcel] = useState<any>(null);

  // --- Verify State ---
  const [searchQuery, setSearchQuery] = useState("");
  const [searchStatus, setSearchStatus] = useState<"IDLE" | "SEARCHING" | "FOUND" | "NOT_FOUND">("IDLE");
  const [parcelHistory, setParcelHistory] = useState(INITIAL_HISTORY);
  const [currentOwner, setCurrentOwner] = useState("Priya Sharma");
  const [isDisputed, setIsDisputed] = useState(false);

  // --- Transfer State ---
  const [transferForm, setTransferForm] = useState({ from: "", to: "", parcelId: "" });
  const [transferStatus, setTransferStatus] = useState<"IDLE" | "PENDING_APPROVAL" | "PROCESSING" | "SUCCESS">("IDLE");

  // --- Handlers ---
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.owner || !regForm.aadhaar || !regForm.location || !regForm.area) return;
    
    setRegStatus("PROCESSING");
    setTimeout(() => {
      setRegStatus("SUCCESS");
      setRegisteredParcel({
        ...regForm,
        block: "48291",
        hash: "0x9f3b...a12c",
        parcelId: `MH-${Math.floor(Math.random() * 9000) + 1000}-2026`
      });
    }, 2500);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    
    setSearchStatus("SEARCHING");
    setTimeout(() => {
        if (searchQuery.includes("DISPUTE")) {
            setIsDisputed(true);
            setSearchStatus("FOUND");
        } else if (searchQuery.length > 5) {
            setIsDisputed(false);
            setSearchStatus("FOUND");
        } else {
            setSearchStatus("NOT_FOUND");
        }
    }, 1500);
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferForm.from || !transferForm.to || !transferForm.parcelId) return;
    setTransferStatus("PENDING_APPROVAL");
  };

  const handleOfficerApprove = () => {
    setTransferStatus("PROCESSING");
    setTimeout(() => {
      setTransferStatus("SUCCESS");
      // Update dummy state if we view it later
      setCurrentOwner(transferForm.to);
      setParcelHistory([
        ...parcelHistory,
        { 
          date: new Date().toISOString().split("T")[0], 
          owner: transferForm.to, 
          hash: "0xbb4a...8d12", 
          note: "Officer Approved Transfer" 
        }
      ]);
      setTransferForm({ from: "", to: "", parcelId: "" });
    }, 2000);
  };

  return (
    <div className="w-full flex flex-col items-center">
      
      {/* ── STATS BAR ── */}
      <div className="w-full max-w-6xl mb-8 flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-white/10 glass rounded-2xl overflow-hidden border border-white/5 shadow-xl">
        <div className="flex-1 p-4 sm:p-6 flex flex-col items-center text-center">
          <span className="text-3xl font-bold text-white mb-1">67%</span>
          <span className="text-xs uppercase tracking-wider text-gray-400">Land Disputes Reduced</span>
        </div>
        <div className="flex-1 p-4 sm:p-6 flex flex-col items-center text-center bg-blue-500/5">
          <span className="text-3xl font-bold text-blue-400 mb-1">1,24,892</span>
          <span className="text-xs uppercase tracking-wider text-blue-200/50">Properties Registered</span>
        </div>
        <div className="flex-1 p-4 sm:p-6 flex flex-col items-center text-center">
          <span className="text-3xl font-bold text-white mb-1">3,421</span>
          <span className="text-xs uppercase tracking-wider text-gray-400">Frauds Prevented</span>
        </div>
      </div>

      <div className="w-full max-w-6xl grid lg:grid-cols-3 gap-8">
        
        {/* ── LEFT COLUMN: Map & Navigation ── */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Navigation Menu */}
          <div className="glass rounded-2xl p-4 flex flex-col border border-white/10">
            {(["REGISTER", "VERIFY", "TRANSFER"] as const).map((seg) => (
              <button
                key={seg}
                onClick={() => {
                  setActiveSegment(seg);
                  setRegStatus("IDLE");
                  setSearchStatus("IDLE");
                  setTransferStatus("IDLE");
                }}
                className={`py-3 px-4 text-left rounded-xl transition-all font-semibold flex items-center justify-between group ${
                  activeSegment === seg 
                    ? "bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.1)]" 
                    : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  {seg === "REGISTER" && <FileText className="w-5 h-5" />}
                  {seg === "VERIFY" && <Search className="w-5 h-5" />}
                  {seg === "TRANSFER" && <ArrowRightCircle className="w-5 h-5" />}
                  {seg === "REGISTER" && "Register Land Parcel"}
                  {seg === "VERIFY" && "Verify Title / Search"}
                  {seg === "TRANSFER" && "Transfer Title"}
                </div>
                {activeSegment === seg && <motion.div layoutId="land-nav"><div className="w-2 h-2 rounded-full bg-blue-500"></div></motion.div>}
              </button>
            ))}
          </div>

          {/* Abstract Map Graphic */}
          <div className="glass rounded-2xl p-6 border border-white/10 relative overflow-hidden h-64 flex flex-col items-center justify-center group hidden md:flex">
             <div className="absolute inset-0 opacity-20 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-full h-full text-blue-500" fill="currentColor">
                   <path d="M40,10 L70,20 L90,50 L75,80 L40,90 L20,70 L10,40 Z" opacity="0.1" />
                   <path d="M45,15 L65,25 L85,50 L70,75 L45,85 L25,65 L15,40 Z" opacity="0.3" />
                   <path d="M50,20 L60,30 L80,50 L65,70 L50,80 L30,60 L20,40 Z" opacity="0.5" />
                   <circle cx="50" cy="50" r="3" fill="#fff" className="animate-pulse" />
                   <circle cx="70" cy="40" r="2" fill="#fff" />
                   <circle cx="30" cy="60" r="2.5" fill="#fff" />
                   <circle cx="60" cy="70" r="1.5" fill="#fff" />
                   <circle cx="25" cy="45" r="2" fill="#fff" />
                </svg>
             </div>
             <h4 className="text-gray-300 font-medium z-10 text-sm mb-2 uppercase tracking-widest text-center">Live Map Index</h4>
             <div className="flex items-center gap-2 z-10 text-xs text-blue-300 bg-blue-900/30 px-3 py-1.5 rounded-full border border-blue-500/20">
               <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
               Syncing ledgers...
             </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN: Content Area ── */}
        <div className="lg:col-span-2 glass rounded-2xl border border-white/10 p-6 md:p-8 min-h-[500px]">
          <AnimatePresence mode="wait">

            {/* 1. REGISTER LAND PARCEL */}
            {activeSegment === "REGISTER" && (
              <motion.div
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                  <Building2 className="w-6 h-6 text-blue-400" /> Register Land Parcel
                </h2>
                
                {regStatus === "IDLE" && (
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">Owner Name</label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                          <input required type="text" className="w-full bg-black/40 border border-white/10 rounded-xl px-10 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors" placeholder="Full legal name" value={regForm.owner} onChange={e => setRegForm({...regForm, owner: e.target.value})} />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">Aadhaar / DID</label>
                        <div className="relative">
                          <Hash className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                          <input required type="text" className="w-full bg-black/40 border border-white/10 rounded-xl px-10 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors" placeholder="xxxx-xxxx-xxxx" value={regForm.aadhaar} onChange={e => setRegForm({...regForm, aadhaar: e.target.value})} />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-sm text-gray-400 mb-1">Location / District</label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                          <input required type="text" className="w-full bg-black/40 border border-white/10 rounded-xl px-10 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors" placeholder="e.g., Kothrud, Pune, Maharashtra" value={regForm.location} onChange={e => setRegForm({...regForm, location: e.target.value})} />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">Area (sq ft)</label>
                        <input required type="number" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors" placeholder="2400" value={regForm.area} onChange={e => setRegForm({...regForm, area: e.target.value})} />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">Land Type</label>
                        <select className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none" value={regForm.type} onChange={e => setRegForm({...regForm, type: e.target.value})}>
                          <option value="Residential">Residential</option>
                          <option value="Agricultural">Agricultural</option>
                          <option value="Commercial">Commercial</option>
                        </select>
                      </div>
                    </div>
                    <div className="pt-4">
                      <button type="submit" className="w-full py-4 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-500 transition-all flex justify-center items-center gap-2 shadow-lg hover:shadow-blue-500/25">
                        <ShieldCheck className="w-5 h-5" /> Register on Blockchain
                      </button>
                    </div>
                  </form>
                )}

                {regStatus === "PROCESSING" && (
                  <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-6" />
                    <h3 className="text-xl font-bold text-white mb-2">Minting Title Deed</h3>
                    <p className="text-gray-400 text-sm">Deploying smart contract & writing to immutable ledger...</p>
                  </div>
                )}

                {regStatus === "SUCCESS" && registeredParcel && (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center">
                    <div className="w-full p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex flex-col sm:flex-row items-center justify-center gap-3 mb-8 text-sm text-center sm:text-left">
                      <div className="flex-shrink-0 bg-blue-500/20 p-2 rounded-full"><CheckCircle2 className="w-5 h-5" /></div>
                      <div>
                        <strong className="block text-blue-300">Land Title Registered Successfully</strong>
                        Block #{registeredParcel.block} — Hash: {registeredParcel.hash}
                      </div>
                    </div>

                    {/* Generated Title Card */}
                    <div className="w-full max-w-md bg-gradient-to-br from-[#0a1128] to-[#040814] border border-blue-500/20 rounded-2xl p-6 relative overflow-hidden shadow-2xl">
                       <div className="absolute top-0 right-0 p-4 opacity-10">
                         <ShieldCheck className="w-24 h-24 text-blue-500" />
                       </div>
                       <div className="flex justify-between items-start mb-6 relative z-10">
                         <div>
                           <span className="text-xs font-mono text-blue-400 mb-1 block">PARCEL ID</span>
                           <span className="text-lg font-bold text-white tracking-wider">{registeredParcel.parcelId}</span>
                         </div>
                         <div className="bg-blue-600/20 text-blue-400 border border-blue-500/30 px-2 py-1 flex items-center gap-1 rounded text-xs font-medium">
                           <BadgeCheck className="w-3 h-3" /> VERIFIED
                         </div>
                       </div>
                       
                       <div className="space-y-3 relative z-10 text-sm border-t border-white/10 pt-4">
                         <div className="flex justify-between">
                           <span className="text-gray-500">Legal Owner</span>
                           <span className="text-white font-medium">{registeredParcel.owner}</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-gray-500">Owner ID (DID)</span>
                           <span className="text-gray-300 font-mono text-xs">**{registeredParcel.aadhaar.slice(-4)}</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-gray-500">Location</span>
                           <span className="text-gray-300 text-right max-w-[150px] truncate">{registeredParcel.location}</span>
                         </div>
                         <div className="flex justify-between">
                           <span className="text-gray-500">Specs</span>
                           <span className="text-gray-300">{registeredParcel.area} sq ft • {registeredParcel.type}</span>
                         </div>
                       </div>
                    </div>
                    
                    <button onClick={() => setRegStatus("IDLE")} className="mt-8 text-sm text-gray-400 hover:text-white underline underline-offset-4">Register another parcel</button>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* 2. VERIFY TITLE / SEARCH */}
            {activeSegment === "VERIFY" && (
              <motion.div
                key="verify"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                  <Search className="w-6 h-6 text-blue-400" /> Verify Title / Global Search
                </h2>

                <form onSubmit={handleSearch} className="flex gap-2 mb-8">
                  <input 
                    type="text" 
                    placeholder="Enter Parcel ID (e.g., MH-1039-2026) or Owner UID" 
                    className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors placeholder:text-gray-600"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                  <button type="submit" disabled={searchStatus === "SEARCHING"} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl transition-colors font-medium flex items-center justify-center min-w-[120px]">
                    {searchStatus === "SEARCHING" ? <Loader2 className="w-5 h-5 animate-spin" /> : "Search"}
                  </button>
                </form>

                {searchStatus === "NOT_FOUND" && (
                  <div className="text-center py-12 text-gray-500">
                     <Search className="w-12 h-12 mx-auto mb-3 opacity-20" />
                     <p>No records found in the ledger for this query.</p>
                  </div>
                )}

                {searchStatus === "FOUND" && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                    
                    {/* Status Header */}
                    <div className={`p-4 rounded-xl border flex items-center justify-between ${isDisputed ? 'bg-red-500/10 border-red-500/30' : 'bg-green-500/10 border-green-500/30'}`}>
                       <div className="flex items-center gap-3">
                         {isDisputed ? (
                           <AlertOctagon className="w-6 h-6 text-red-500" />
                         ) : (
                           <CheckCircle2 className="w-6 h-6 text-green-500" />
                         )}
                         <div>
                           <h3 className={`font-bold ${isDisputed ? 'text-red-400' : 'text-green-400'}`}>
                             {isDisputed ? 'ACTIVE DISPUTE FLAG' : 'CLEAR TITLE ✓'}
                           </h3>
                           <p className="text-sm text-gray-400">Current Owner: <strong className="text-white">{currentOwner}</strong></p>
                         </div>
                       </div>
                       {!isDisputed && <div className="hidden sm:block text-xs font-mono text-gray-500 max-w-[150px] truncate">LATEST HASH: 0x1e5c...4a1d</div>}
                    </div>

                    {/* Timeline */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">Immutable Ownership History</h4>
                      <div className="space-y-0 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-white/10 before:to-transparent">
                        
                        {parcelHistory.map((record, index) => (
                          <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active py-4">
                            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white/20 bg-[#0a1128] text-white/50 group-[.is-active]:bg-blue-500/20 group-[.is-active]:text-blue-400 group-[.is-active]:border-blue-500/50 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-colors">
                              <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] glass p-4 rounded-xl border border-white/5 shadow-md ml-4 md:ml-0 transition-opacity">
                              <div className="flex justify-between items-start mb-1">
                                <span className="text-sm font-bold text-blue-400">{record.owner}</span>
                                <time className="text-xs text-gray-500">{record.date}</time>
                              </div>
                              <p className="text-sm text-gray-300 mb-2">{record.note}</p>
                              <p className="text-[10px] font-mono text-gray-500 break-all bg-black/40 p-1.5 rounded border border-white/5">Hash: {record.hash}</p>
                            </div>
                          </div>
                        ))}

                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* 3. TRANSFER TITLE */}
            {activeSegment === "TRANSFER" && (
              <motion.div
                key="transfer"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                  <ArrowRightCircle className="w-6 h-6 text-blue-400" /> Transfer Title
                </h2>
                <p className="text-sm text-gray-400 mb-8 max-w-lg">Initiate a cryptographically secure 2-step title transfer. The transfer is not executed until structurally approved by a licensed Land Officer node.</p>

                {transferStatus === "IDLE" && (
                   <form onSubmit={handleTransfer} className="max-w-md space-y-4 relative">
                      {/* Stylistic connector line */}
                      <div className="absolute left-4 top-14 bottom-24 w-0.5 bg-white/10 z-0 border-l border-dashed border-white/20"></div>

                      <div className="relative z-10 bg-[#050A1A] p-1">
                        <label className="block text-sm text-gray-400 mb-1">Parcel ID</label>
                        <input required type="text" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors uppercase font-mono text-sm" placeholder="MH-1039-2026" value={transferForm.parcelId} onChange={e => setTransferForm({...transferForm, parcelId: e.target.value})} />
                      </div>

                      <div className="relative z-10 bg-[#050A1A] p-1">
                        <label className="block text-sm text-gray-400 mb-1">Current Owner ID (Seller)</label>
                        <input required type="text" className="w-full bg-red-900/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-100 placeholder:text-red-900/40 focus:outline-none focus:border-red-500 transition-colors font-mono text-sm" placeholder="Seller's UID / Wallet" value={transferForm.from} onChange={e => setTransferForm({...transferForm, from: e.target.value})} />
                      </div>
                      
                      <div className="relative z-10 bg-[#050A1A] p-1">
                        <label className="block text-sm text-gray-400 mb-1">New Owner ID (Buyer)</label>
                        <input required type="text" className="w-full bg-green-900/10 border border-green-500/20 rounded-xl px-4 py-3 text-green-100 placeholder:text-green-900/40 focus:outline-none focus:border-green-500 transition-colors font-mono text-sm" placeholder="Buyer's UID / Wallet" value={transferForm.to} onChange={e => setTransferForm({...transferForm, to: e.target.value})} />
                      </div>

                      <div className="pt-4 z-10 relative">
                        <div className="flex items-center gap-2 mb-4 text-xs font-medium text-amber-500 bg-amber-500/10 border border-amber-500/20 p-3 rounded-lg">
                           <AlertOctagon className="w-4 h-4 shrink-0" />
                           This action requires multi-sig approval from a State Land Officer.
                        </div>
                        <button type="submit" className="w-full py-4 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-500 transition-all shadow-lg hover:shadow-blue-500/25">
                           Initiate Transfer Request
                        </button>
                      </div>
                   </form>
                )}

                {transferStatus === "PENDING_APPROVAL" && (
                   <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full glass p-6 rounded-2xl border border-amber-500/30 text-center">
                     <div className="w-16 h-16 rounded-full bg-amber-500/20 flex items-center justify-center mx-auto mb-4 border border-amber-500/40">
                        <AlertOctagon className="w-8 h-8 text-amber-500" />
                     </div>
                     <h3 className="text-xl font-bold text-white mb-2">Awaiting Officer Approval</h3>
                     <p className="text-sm text-gray-400 mb-6 font-mono text-center break-all bg-black/40 p-2 rounded border border-white/5">
                        Txn Request Hash: <br/><span className="text-gray-500">0xebd5...f9011a</span>
                     </p>
                     
                     <div className="p-4 rounded-xl border border-white/5 bg-white/5 text-left mb-6">
                       <h4 className="text-xs uppercase text-gray-500 mb-2 font-semibold">Simulate State Official Node</h4>
                       <p className="text-xs text-gray-400 leading-relaxed mb-4">In a real environment, the officer dashboard would review off-chain docs before signing this transaction.</p>
                       <button onClick={handleOfficerApprove} className="w-full py-2.5 rounded-lg bg-white text-black font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4" /> Sign & Approve Transfer
                       </button>
                     </div>
                   </motion.div>
                )}

                {transferStatus === "PROCESSING" && (
                  <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-6" />
                    <h3 className="text-xl font-bold text-white mb-2">Executing Transfer</h3>
                    <p className="text-gray-400 text-sm">Appending to the immutable ownership tree...</p>
                  </div>
                )}

                {transferStatus === "SUCCESS" && (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-10">
                     <div className="w-20 h-20 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mb-6">
                       <CheckCircle2 className="w-10 h-10 text-green-500" />
                     </div>
                     <h3 className="text-2xl font-bold text-white mb-2">Title Successfully Transferred</h3>
                     <p className="text-gray-400 text-center max-w-sm mb-6">
                       Ownership has been cryptographically transferred. The previous owner can no longer execute modifications on this parcel.
                     </p>
                     <button onClick={() => setTransferStatus("IDLE")} className="px-6 py-3 rounded-xl bg-blue-600/20 text-blue-400 font-medium hover:bg-blue-600/30 transition-colors">
                       Process Another Transfer
                     </button>
                  </motion.div>
                )}

              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};
