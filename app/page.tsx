"use client";

import { motion } from "framer-motion";
import { 
  Wheat, Building2, FileSignature, Pill, 
  ArrowRight, Activity, ShieldCheck, Database, Fingerprint
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

// ── Components ────────────────────────────────────────────────────────────

const AnimatedCounter = ({ value, label }: { value: string, label: string }) => (
  <div className="flex flex-col items-center p-4">
    <span className="text-3xl md:text-4xl font-bold text-white mb-1">{value}</span>
    <span className="text-xs md:text-sm text-gray-400 uppercase tracking-wider">{label}</span>
  </div>
);

const ModuleCard = ({ 
  title, description, icon: Icon, colorClass, link, txCount 
}: any) => {
  const [tx, setTx] = useState(txCount);

  // Simulate live transactions
  useEffect(() => {
    const interval = setInterval(() => {
      setTx((prev: number) => prev + Math.floor(Math.random() * 3));
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className={`glass rounded-2xl p-6 md:p-8 flex flex-col relative overflow-hidden group border-t border-t-white/10`}
    >
      {/* Glow effect on hover */}
      <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] opacity-0 group-hover:opacity-20 transition-opacity duration-500 ${colorClass.bg}`}></div>
      
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 shadow-lg ${colorClass.bg} ${colorClass.text} bg-opacity-20`}>
        <Icon className={`w-6 h-6 ${colorClass.text}`} />
      </div>
      
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-gray-400 text-sm mb-6 flex-grow leading-relaxed">{description}</p>
      
      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center gap-2">
          <Activity className={`w-4 h-4 ${colorClass.text} animate-pulse`} />
          <span className="text-xs text-gray-300 font-mono">{tx.toLocaleString()} live txs</span>
        </div>
        
        <Link href={link} className={`flex items-center gap-1 text-sm font-medium ${colorClass.text} group-hover:underline underline-offset-4`}>
          Enter Module <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────

export default function LandingPage() {
  const FADE_UP = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  return (
    <div className="flex flex-col items-center">
      
      {/* ── Hero Section ───────────────────────────────────────────────── */}
      <section className="w-full max-w-7xl mx-auto px-4 pt-20 pb-16 md:pt-32 md:pb-24 text-center mt-12 md:mt-24">
        <motion.div initial="hidden" animate="visible" variants={FADE_UP} className="max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-white/10 text-xs font-medium text-gray-300 mb-4 mx-auto w-fit">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse-slow"></span>
            Version 1.0 (Amoy Testnet)
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-[1.1]">
            Cryptographic Trust for <br className="hidden md:block"/>
            <span className="text-gradient">1.4 Billion People</span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed mt-6">
            Eliminating corruption across India's governance systems using Zero-Knowledge Proofs, Smart Contracts, and Programmable CBDCs (e-Rupee).
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
            <Link href="/dashboard" className="px-8 py-4 rounded-xl bg-accent text-primary font-bold hover:bg-opacity-90 transition-all shadow-lg hover:-translate-y-1">
              View Government Dashboard
            </Link>
            <Link href="#modules" className="px-8 py-4 rounded-xl glass text-white font-medium hover:bg-white/5 transition-all outline outline-1 outline-white/10">
              Explore Modules
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ── Stats Bar ──────────────────────────────────────────────────── */}
      <section className="w-full border-y border-white/5 bg-black/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/5">
            <AnimatedCounter value="800M+" label="Citizens Protected" />
            <AnimatedCounter value="₹60B" label="Subsidies Secured" />
            <AnimatedCounter value="34Cr" label="Documents On-Chain" />
            <AnimatedCounter value="0" label="Leakages" />
          </div>
        </div>
      </section>

      {/* ── Modules Grid ───────────────────────────────────────────────── */}
      <section id="modules" className="w-full max-w-7xl mx-auto px-4 py-24 scroll-mt-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Unified Governance OS</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">Four core pillars interconnected by a central identity layer.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 md:gap-8">
          <ModuleCard 
            title="AnnaPurna"
            description="PDS Food Distribution with Programmable CBDCs. Rations can only be claimed by ZKP-verified citizens at whitelisted dealers."
            icon={Wheat}
            colorClass={{ bg: 'bg-accent', text: 'text-accent' }} // Saffron
            link="/annapurna"
            txCount={84203}
          />
          <ModuleCard 
            title="BhumiChain"
            description="Immutable Land Registry. Two-step digital title transfers preventing illegal encroachments and double-selling."
            icon={Building2}
            colorClass={{ bg: 'bg-blue-500', text: 'text-blue-500' }}
            link="/bhumichain"
            txCount={12904}
          />
          <ModuleCard 
            title="NyayaTender"
            description="Public Procurement automation. Cryptographic bid submissions and smart contract evaluation to ensure fair outcomes."
            icon={FileSignature}
            colorClass={{ bg: 'bg-purple-500', text: 'text-purple-500' }}
            link="/nyayatender"
            txCount={530}
          />
          <ModuleCard 
            title="AushadhiTrack"
            description="Healthcare Supply Chain. End-to-end traceablity to detect counterfeit medicines and monitor temperature excursions."
            icon={Pill}
            colorClass={{ bg: 'bg-secondary', text: 'text-secondary' }} // Emerald
            link="/aushadhitrack"
            txCount={203194}
          />
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────────────────── */}
      <section className="w-full max-w-7xl mx-auto px-4 py-24">
        <div className="glass rounded-[2rem] p-8 md:p-16 border-white/5 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent via-secondary to-blue-500"></div>
          
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">How It Works</h2>
            <p className="text-gray-400">A completely trustless architecture for public service delivery.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connecting Line (desktop only) */}
            <div className="hidden md:block absolute top-[28px] left-[15%] right-[15%] h-px bg-white/10 z-0 border-t border-dashed border-white/20"></div>

            <div className="flex flex-col items-center text-center relative z-10">
              <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center border-4 border-background mb-6 shadow-xl">
                <Fingerprint className="w-8 h-8 text-accent" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">1. Verify Identity (ZKP)</h3>
              <p className="text-gray-400 text-sm leading-relaxed">Citizens prove their eligibility cryptographically without exposing private biometric or demographic data to the network.</p>
            </div>

            <div className="flex flex-col items-center text-center relative z-10">
              <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center border-4 border-background mb-6 shadow-xl">
                <ShieldCheck className="w-8 h-8 text-secondary" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">2. Smart Contract Execution</h3>
              <p className="text-gray-400 text-sm leading-relaxed">Rules are hardcoded. Subsidies (e-Rupee) flow automatically only when mathematical conditions are met, eliminating intermediaries.</p>
            </div>

            <div className="flex flex-col items-center text-center relative z-10">
              <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center border-4 border-background mb-6 shadow-xl">
                <Database className="w-8 h-8 text-blue-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">3. Immutable Record</h3>
              <p className="text-gray-400 text-sm leading-relaxed">The transaction is permanently written to the ProofIndia ledger, providing a 100% auditable trail accessible to the public.</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
