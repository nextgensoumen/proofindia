import { PDSModule } from "@/components/modules/PDSModule";

export const metadata = {
  title: "AnnaPurna | ProofIndia",
  description: "Privacy-First PDS Food Distribution powered by ZKPs and Programmable CBDCs.",
};

export default function AnnaPurnaPage() {
  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">
            Anna<span className="text-accent">Purna</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Privacy-First Ration Distribution System eliminating intermediaries and leakages through ZKPs and Programmable e-Rupi.
          </p>
        </div>
        
        <PDSModule />
      </div>
    </div>
  );
}
