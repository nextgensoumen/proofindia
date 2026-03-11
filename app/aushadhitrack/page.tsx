import { HealthcareModule } from "@/components/modules/HealthcareModule";

export const metadata = {
  title: "AushadhiTrack | ProofIndia",
  description: "End-to-end transparent healthcare supply chain and counterfeit drug detection.",
};

export default function HealthcarePage() {
  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">
            Aushadhi<span className="text-emerald-500">Track</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Securing India's pharmaceutical supply chain. Eliminating counterfeit medicines with immutable origin-to-retail tracking.
          </p>
        </div>
        
        <HealthcareModule />
      </div>
    </div>
  );
}
