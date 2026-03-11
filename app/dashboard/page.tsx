"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Building2, Wheat, FileSignature, Pill, Activity, 
  ShieldAlert, TrendingUp, IndianRupee, Users, Network,
  AlertOctagon, CheckCircle2, ShieldBan, MapPin, ShieldCheck
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, Legend
} from "recharts";

// --- Mock Data ---

const PDS_CHART_DATA = [
  { state: "UP", claims: 8450 }, { state: "MH", claims: 7200 }, 
  { state: "BR", claims: 6500 }, { state: "WB", claims: 5800 },
  { state: "MP", claims: 5100 }, { state: "TN", claims: 4900 },
  { state: "RJ", claims: 4100 }, { state: "GJ", claims: 3800 }
];

const DAILY_TXS_DATA = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  txs: Math.floor(Math.random() * 50000) + 100000 + (i * 2000)
}));

const SUBSIDY_DATA = [
  { month: "Jan", amt: 120 }, { month: "Feb", amt: 154 },
  { month: "Mar", amt: 142 }, { month: "Apr", amt: 180 },
  { month: "May", amt: 210 }, { month: "Jun", amt: 235 },
  { month: "Jul", amt: 284 }
]; // in Crores

const MODULE_PIE_DATA = [
  { name: 'AnnaPurna (PDS)', value: 45, color: '#FF9933' },
  { name: 'BhumiChain', value: 20, color: '#3B82F6' },
  { name: 'NyayaTender', value: 10, color: '#8B5CF6' },
  { name: 'AushadhiTrack', value: 25, color: '#10B981' }
];

const INITIAL_TXS = [
  { id: "1", type: "PDS", action: "Ration Claimed", hash: "0x8f2a...3b9c", time: "Just now", color: "text-[#FF9933]", bg: "bg-[#FF9933]/10", border: "border-[#FF9933]/20" },
  { id: "2", type: "LAND", action: "Title Registered", hash: "0x1e5c...4a1d", time: "2s ago", color: "text-[#3B82F6]", bg: "bg-[#3B82F6]/10", border: "border-[#3B82F6]/20" },
  { id: "3", type: "HEALTH", action: "Batch Verified", hash: "0x9a3d...7c2e", time: "5s ago", color: "text-[#10B981]", bg: "bg-[#10B981]/10", border: "border-[#10B981]/20" },
  { id: "4", type: "TENDER", action: "Bid Sealed", hash: "0x2b4e...8d3f", time: "8s ago", color: "text-[#8B5CF6]", bg: "bg-[#8B5CF6]/10", border: "border-[#8B5CF6]/20" },
  { id: "5", type: "PDS", action: "Quota Minted", hash: "0x7c3f...9e1a", time: "12s ago", color: "text-[#FF9933]", bg: "bg-[#FF9933]/10", border: "border-[#FF9933]/20" },
];

const ALERTS = [
  { id: 1, type: "critical", msg: "Counterfeit batch detected — Tamil Nadu — Batch B-2026-X99", icon: ShieldAlert, color: "text-red-500", bg: "bg-red-500/10" },
  { id: 2, type: "success", msg: "1,240 rations claimed simultaneously — Pune District", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { id: 3, type: "warning", msg: "Unauthorized fund transfer blocked — FPS Delhi-442", icon: ShieldBan, color: "text-amber-500", bg: "bg-amber-500/10" },
  { id: 4, type: "info", msg: "Tender T-2026-087 successfully awarded to L1 bidder", icon: FileSignature, color: "text-purple-400", bg: "bg-purple-500/10" },
];

const generateRandomTx = () => {
    const modules = [
        { type: "PDS", actions: ["Ration Claimed", "ZKP Verified", "Quota Minted"], color: "text-[#FF9933]", bg: "bg-[#FF9933]/10", border: "border-[#FF9933]/20" },
        { type: "LAND", actions: ["Title Registered", "Transfer Initiated", "Dispute Flagged"], color: "text-[#3B82F6]", bg: "bg-[#3B82F6]/10", border: "border-[#3B82F6]/20" },
        { type: "HEALTH", actions: ["Batch Registered", "Cold Chain Log", "Transit Scan"], color: "text-[#10B981]", bg: "bg-[#10B981]/10", border: "border-[#10B981]/20" },
        { type: "TENDER", actions: ["Bid Sealed", "Evaluation Run", "Contract Awarded"], color: "text-[#8B5CF6]", bg: "bg-[#8B5CF6]/10", border: "border-[#8B5CF6]/20" }
    ];
    const mod = modules[Math.floor(Math.random() * modules.length)];
    const act = mod.actions[Math.floor(Math.random() * mod.actions.length)];
    const hash = "0x" + Array.from({length: 4}, () => Math.floor(Math.random() * 16).toString(16)).join("") + "..." + Array.from({length: 4}, () => Math.floor(Math.random() * 16).toString(16)).join("");
    return { id: Math.random().toString(), type: mod.type, action: act, hash, time: "Just now", color: mod.color, bg: mod.bg, border: mod.border };
};

// --- Components ---

const AnimatedCounter = ({ end, suffix = "", prefix = "" }: { end: number, suffix?: string, prefix?: string }) => {
    const [count, setCount] = useState(end > 1000 ? end - 500 : 0);
    
    useEffect(() => {
        let current = count;
        const step = end > 1000 ? 5 : 1;
        const interval = setInterval(() => {
            current += step;
            if (current >= end) {
                setCount(end);
                clearInterval(interval);
            } else {
                setCount(current);
            }
        }, 10);
        return () => clearInterval(interval);
    }, [end]);

    return <span>{prefix}{count.toLocaleString()}{suffix}</span>;
};


export default function DashboardPage() {
    const [liveTxs, setLiveTxs] = useState(INITIAL_TXS);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const interval = setInterval(() => {
            setLiveTxs(prev => [generateRandomTx(), ...prev].slice(0, 10)); // Keep last 10
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    if (!mounted) return <div className="min-h-screen bg-background text-white flex justify-center items-center">Loading Data Node...</div>;

    return (
        <div className="min-h-screen bg-background text-white p-4 sm:p-6 lg:p-8 xl:p-10">
            <div className="max-w-[1600px] mx-auto space-y-8">
                
                {/* ── HEADER ── */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10 border-b border-white/10 pb-6">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-bold tracking-wider mb-4 animate-pulse">
                            <span className="w-2 h-2 rounded-full bg-red-500"></span> LIVE COMMAND CENTER
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight flex items-center gap-3">
                            <Activity className="w-10 h-10 text-accent" /> ProofIndia Oversight
                        </h1>
                        <p className="text-gray-400 mt-2 max-w-2xl">National distributed ledger analytics. Real-time observability across PDS, Land Registry, Public Procurement, and Healthcare nodes.</p>
                    </div>
                    <div className="text-right flex items-center gap-2 px-4 py-2 rounded-xl bg-black/40 border border-white/10 font-mono text-sm">
                        <Network className="w-4 h-4 text-emerald-500" /> Network: <span className="text-emerald-400">AMOY_TESTNET_SECURE</span>
                    </div>
                </div>

                {/* ── TOP STATS ── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="glass rounded-2xl p-6 border-l-4 border-l-blue-500 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[40px] rounded-full group-hover:bg-blue-500/20 transition-colors"></div>
                        <div className="flex items-center gap-3 mb-2 opacity-70">
                            <Activity className="w-5 h-5 text-blue-400" />
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-300">Txs Today</h3>
                        </div>
                        <div className="text-4xl font-extrabold text-white font-mono"><AnimatedCounter end={124782} /></div>
                        <div className="mt-2 text-xs text-green-400 flex items-center gap-1">+14% vs yesterday <TrendingUp className="w-3 h-3"/></div>
                    </div>
                    
                    <div className="glass rounded-2xl p-6 border-l-4 border-l-[#FF9933] relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF9933]/10 blur-[40px] rounded-full group-hover:bg-[#FF9933]/20 transition-colors"></div>
                        <div className="flex items-center gap-3 mb-2 opacity-70">
                            <IndianRupee className="w-5 h-5 text-[#FF9933]" />
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-300">Subsidies Protected</h3>
                        </div>
                        <div className="text-4xl font-extrabold text-white font-mono"><AnimatedCounter end={2847} prefix="₹" suffix=" Cr" /></div>
                        <div className="mt-2 text-xs text-green-400 flex items-center gap-1">Zero leakage detected <ShieldCheck className="w-3 h-3"/></div>
                    </div>
                    
                    <div className="glass rounded-2xl p-6 border-l-4 border-l-purple-500 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-[40px] rounded-full group-hover:bg-purple-500/20 transition-colors"></div>
                        <div className="flex items-center gap-3 mb-2 opacity-70">
                            <Users className="w-5 h-5 text-purple-400" />
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-300">Citizens Served</h3>
                        </div>
                        <div className="text-4xl font-extrabold text-white font-mono"><AnimatedCounter end={842193} /></div>
                        <div className="mt-2 text-xs text-gray-400">Total unique DIDs authenticated</div>
                    </div>
                    
                    <div className="glass rounded-2xl p-6 border-l-4 border-l-emerald-500 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[40px] rounded-full group-hover:bg-emerald-500/20 transition-colors"></div>
                        <div className="flex items-center gap-3 mb-2 opacity-70">
                            <ShieldBan className="w-5 h-5 text-emerald-400" />
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-300">Frauds Blocked</h3>
                        </div>
                        <div className="text-4xl font-extrabold text-white font-mono"><AnimatedCounter end={3421} /></div>
                        <div className="mt-2 text-xs text-red-400 flex items-center gap-1">Actionable alerts generated <AlertOctagon className="w-3 h-3"/></div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    
                    {/* ── LEFT COLUMN: LIVE FEED ── */}
                    <div className="lg:col-span-1 space-y-8">
                        
                        {/* Feed */}
                        <div className="glass rounded-2xl border border-white/10 p-5 flex flex-col h-[500px]">
                            <h3 className="text-sm font-semibold text-white mb-6 flex justify-between items-center uppercase tracking-wider border-b border-white/10 pb-4">
                                Live Transaction Firehose
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            </h3>
                            <div className="flex-1 overflow-hidden relative">
                                {/* Gradient fade at bottom */}
                                <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-[#050A1A] to-transparent z-10 pointer-events-none"></div>
                                
                                <div className="space-y-3">
                                    <AnimatePresence initial={false}>
                                        {liveTxs.map((tx) => (
                                            <motion.div
                                                key={tx.id}
                                                initial={{ opacity: 0, height: 0, y: -20 }}
                                                animate={{ opacity: 1, height: "auto", y: 0 }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ duration: 0.3 }}
                                                className={`p-3 rounded-xl border ${tx.border} bg-black/40 flex flex-col gap-1.5`}
                                            >
                                                <div className="flex justify-between items-center">
                                                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${tx.bg} ${tx.color}`}>
                                                        {tx.type} MOD
                                                    </span>
                                                    <span className="text-[10px] text-gray-500">{tx.time}</span>
                                                </div>
                                                <div className="text-sm text-white font-medium">{tx.action}</div>
                                                <div className="text-xs text-gray-500 font-mono">Hash: {tx.hash}</div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </div>

                        {/* Map Abstract */}
                        <div className="glass rounded-2xl border border-white/10 p-5 relative overflow-hidden h-64 flex flex-col">
                            <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider z-10">Network Nodes Topology</h3>
                            <div className="absolute inset-0 flex items-center justify-center opacity-30 mt-8">
                                <svg viewBox="0 0 100 100" className="w-full h-full" overflow="visible">
                                    <path d="M50,10 L80,30 L75,70 L50,90 L25,70 L20,30 Z" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.5" />
                                    <path d="M50,10 L50,90 M20,30 L80,30 M25,70 L75,70 M20,30 L50,50 M80,30 L50,50 L25,70 M75,70 L50,50" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
                                    
                                    {/* Animated Dots */}
                                    <circle cx="50" cy="50" r="2" fill="#FF9933"><animate attributeName="opacity" values="0.2;1;0.2" dur="2s" repeatCount="indefinite" /></circle>
                                    <circle cx="65" cy="40" r="1.5" fill="#3B82F6"><animate attributeName="opacity" values="0.2;1;0.2" dur="1.5s" repeatCount="indefinite" /></circle>
                                    <circle cx="35" cy="65" r="2" fill="#10B981"><animate attributeName="opacity" values="0.2;1;0.2" dur="2.5s" repeatCount="indefinite" /></circle>
                                    <circle cx="60" cy="70" r="1.5" fill="#8B5CF6"><animate attributeName="opacity" values="0.2;1;0.2" dur="3s" repeatCount="indefinite" /></circle>
                                    <circle cx="40" cy="30" r="1" fill="#FF9933"><animate attributeName="opacity" values="0.2;1;0.2" dur="1.8s" repeatCount="indefinite" /></circle>
                                </svg>
                            </div>
                            <div className="mt-auto z-10 grid grid-cols-2 gap-2 text-[9px] uppercase tracking-wider text-gray-400 bg-black/50 p-2 rounded backdrop-blur-sm border border-white/5">
                                <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-[#FF9933]"></div> FPS Nodes</div>
                                <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]"></div> Land Offices</div>
                                <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></div> Pharmacies</div>
                                <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]"></div> Tender Eval</div>
                            </div>
                        </div>

                    </div>

                    {/* ── RIGHT COLUMN: CHARTS & ALERTS ── */}
                    <div className="lg:col-span-3 space-y-8">
                        
                        {/* Top Chart Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             {/* Line Chart */}
                             <div className="glass rounded-2xl border border-white/10 p-5">
                                <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                                    <Activity className="w-4 h-4 text-blue-400" /> Daily Network Txs (30 Days)
                                </h3>
                                <div className="h-48">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={DAILY_TXS_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                                            <XAxis dataKey="day" stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `D${val}`} minTickGap={10} />
                                            <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `${val/1000}k`} />
                                            <RechartsTooltip contentStyle={{ backgroundColor: '#0D1B3E', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }} />
                                            <Line type="monotone" dataKey="txs" stroke="#3B82F6" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                             </div>

                             {/* Bar Chart */}
                             <div className="glass rounded-2xl border border-white/10 p-5">
                                <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                                    <Wheat className="w-4 h-4 text-[#FF9933]" /> PDS Claims by State (Thousands)
                                </h3>
                                <div className="h-48">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={PDS_CHART_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                                            <XAxis dataKey="state" stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                                            <RechartsTooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#0D1B3E', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }} />
                                            <Bar dataKey="claims" fill="#FF9933" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                             </div>
                        </div>

                        {/* Middle Chart Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                             {/* Area Chart */}
                             <div className="md:col-span-2 glass rounded-2xl border border-white/10 p-5">
                                <h3 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                                    <IndianRupee className="w-4 h-4 text-emerald-400" /> E-Rupi Subsidy Disbursement (Crores)
                                </h3>
                                <div className="h-48">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={SUBSIDY_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                                            <XAxis dataKey="month" stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                                            <RechartsTooltip contentStyle={{ backgroundColor: '#0D1B3E', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }} />
                                            <Area type="monotone" dataKey="amt" stroke="#10B981" fillOpacity={1} fill="url(#colorAmt)" strokeWidth={2} />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                             </div>

                             {/* Pie Chart */}
                             <div className="glass rounded-2xl border border-white/10 p-5">
                                <h3 className="text-sm font-semibold text-white mb-2 uppercase tracking-wider text-center">Module Distribution</h3>
                                <div className="h-48 w-full flex items-center justify-center -ml-4">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={MODULE_PIE_DATA} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={5} dataKey="value" stroke="none">
                                                {MODULE_PIE_DATA.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <RechartsTooltip contentStyle={{ backgroundColor: '#0D1B3E', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }} itemStyle={{color: '#fff'}} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="grid grid-cols-2 gap-2 mt-2">
                                    {MODULE_PIE_DATA.map(d => (
                                        <div key={d.name} className="flex items-center gap-1 text-[10px] text-gray-400">
                                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }}></div>
                                            <span className="truncate">{d.name}</span>
                                        </div>
                                    ))}
                                </div>
                             </div>
                        </div>

                        {/* ── ALERTS PANEL ── */}
                        <div className="glass rounded-2xl border border-white/10 p-5">
                            <h3 className="text-sm font-semibold text-white mb-6 uppercase tracking-wider flex items-center gap-2 border-b border-white/10 pb-4">
                                <ShieldAlert className="w-4 h-4 text-gray-400" /> Operational Alerts & Anomalies
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {ALERTS.map((alert) => {
                                    const Icon = alert.icon;
                                    return (
                                        <div key={alert.id} className={`p-4 rounded-xl border border-white/5 flex items-start gap-4 ${alert.bg}`}>
                                            <Icon className={`w-6 h-6 shrink-0 mt-0.5 ${alert.color}`} />
                                            <p className={`text-sm md:text-base font-medium ${alert.type === 'critical' || alert.type === 'warning' ? 'text-white' : 'text-gray-200'}`}>
                                                {alert.msg}
                                            </p>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                    </div>

                </div>
            </div>
        </div>
    );
}
