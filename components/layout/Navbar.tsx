"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { BlockchainBadge } from "../shared/BlockchainBadge";
import { motion, AnimatePresence } from "framer-motion";

const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "AnnaPurna (PDS)", href: "/annapurna" },
  { name: "BhumiChain (Land)", href: "/bhumichain" },
  { name: "NyayaTender", href: "/nyayatender" },
  { name: "AushadhiTrack", href: "/aushadhitrack" },
  { name: "Dashboard", href: "/dashboard" },
];

export const Navbar = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="bg-white p-1 rounded-lg group-hover:shadow-[0_0_15px_rgba(255,153,51,0.5)] transition-all">
                <img src="/logo.png" alt="ProofIndia Logo" className="w-10 h-10 object-contain" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-white">Proof<span className="text-accent">India</span></span>
                <span className="text-[0.65rem] uppercase tracking-widest text-gray-400 hidden sm:block">India's Gov OS</span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <div className="flex items-center gap-6">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link 
                    key={link.name} 
                    href={link.href}
                    className={`text-sm font-medium transition-colors relative ${isActive ? 'text-accent' : 'text-gray-300 hover:text-white'}`}
                  >
                    {link.name}
                    {isActive && (
                      <motion.div 
                        layoutId="nav-pill"
                        className="absolute -bottom-2 left-0 right-0 h-0.5 bg-accent rounded-full"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
            
            <BlockchainBadge />
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-4">
            <BlockchainBadge />
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-300 hover:text-white p-2"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-t border-white/5 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`block px-3 py-3 rounded-md text-base font-medium ${
                      isActive 
                        ? 'bg-accent/10 border-l-4 border-accent text-accent' 
                        : 'text-gray-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
