import { ProcurementModule } from "@/components/modules/ProcurementModule";

export const metadata = {
  title: "NyayaTender | ProofIndia",
  description: "Cryptographic public procurement and automated tender evaluation.",
};

export default function ProcurementPage() {
  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">
            Nyaya<span className="text-purple-500">Tender</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Zero human interference. Immutable cryptographic bids and smart contract auto-evaluation for fair public procurement.
          </p>
        </div>
        
        <ProcurementModule />
      </div>
    </div>
  );
}
