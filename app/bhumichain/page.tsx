import { LandModule } from "@/components/modules/LandModule";

export const metadata = {
  title: "BhumiChain | ProofIndia",
  description: "Immutable Land Registry with transparent title transfers.",
};

export default function BhumiChainPage() {
  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">
            Bhumi<span className="text-blue-500">Chain</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            A transparent and immutable land registry ending property disputes and unauthorized title transfers.
          </p>
        </div>
        
        <LandModule />
      </div>
    </div>
  );
}
