"use client";

import { motion } from "framer-motion";

export const BlockchainBadge = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-secondary/30 bg-secondary/10 text-secondary text-xs sm:text-sm font-medium tracking-wide"
    >
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-secondary"></span>
      </span>
      Blockchain: LIVE
    </motion.div>
  );
};
