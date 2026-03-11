import { Shield } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="border-t border-white/5 bg-background mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-accent" />
            <span className="text-lg font-bold text-white">Proof<span className="text-accent">India</span></span>
          </div>
          
          <div className="text-sm text-gray-500 text-center md:text-left">
            &copy; {new Date().getFullYear()} Government of India. Immutable trust secured by cryptography.
          </div>
          
          <div className="flex gap-6 text-sm text-gray-400">
            <a href="#" className="hover:text-accent transition-colors">Privacy</a>
            <a href="#" className="hover:text-accent transition-colors">Terms</a>
            <a href="#" className="hover:text-accent transition-colors">GitHub</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
