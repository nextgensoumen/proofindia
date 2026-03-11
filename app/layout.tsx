import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ThemeProvider } from '@/components/ThemeProvider';

export const metadata: Metadata = {
  title: 'ProofIndia — Blockchain Governance OS',
  description: "India's unified decentralized governance platform eliminating corruption using ZKPs, Smart Contracts, and CBDCs.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased min-h-screen flex flex-col relative overflow-x-hidden">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
        {/* Animated Background Elements */}
        <div className="fixed inset-0 z-[-1] pointer-events-none">
          <div className="absolute top-[-10%] left-[20%] w-[40vw] h-[40vw] rounded-full bg-accent/5 blur-[120px] mix-blend-screen animate-pulse-slow"></div>
          <div className="absolute bottom-[-10%] right-[10%] w-[50vw] h-[50vw] rounded-full bg-secondary/5 blur-[120px] mix-blend-screen animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTAgMGg0MHY0MEgweiIgZmlsbD0ibm9uZSIvPjxwb2x5Z29uIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiIHBvaW50cz0iMCAwIDIgMCAyIDQwIDAgNDAiLz48cG9seWdvbiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDMpIiBwb2ludHM9IjAgMCA0MCAwIDQwIDIgMCAyIi8+PC9zdmc+')] opacity-30"></div>
        </div>

        <Navbar />
        
        <main className="flex-grow pt-20">
          {children}
        </main>

        <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
