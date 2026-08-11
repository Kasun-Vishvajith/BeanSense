import type { Metadata } from "next";
import { Calistoga, Inter, JetBrains_Mono } from "next/font/google";
import { Cpu } from "lucide-react";
import Navbar from "@/components/Navbar";
import "./globals.css";

const calistoga = Calistoga({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-calistoga",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BeanSense — Minimalist Modern Dry Bean Variety Classifier",
  description:
    "Predict dry bean variety from 7 morphological shape measurements using an Optuna-tuned, cluster-aware Multi-Layer Perceptron neural network.",
  keywords: [
    "Machine Learning",
    "Dry Bean",
    "MLP Neural Network",
    "Data Science",
    "Classification",
    "UCI Dataset",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${calistoga.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#FAFAFA] text-slate-900 min-h-screen flex flex-col font-sans antialiased selection:bg-[#0052FF]/15 selection:text-[#0052FF]">
        {/* Subtle Ambient Radial Glow */}
        <div
          className="fixed top-0 right-1/4 w-[600px] h-[600px] rounded-full bg-[#0052FF]/[0.03] blur-[150px] pointer-events-none -z-10"
          aria-hidden="true"
        />
        <div
          className="fixed bottom-10 left-10 w-[500px] h-[500px] rounded-full bg-[#4D7CFF]/[0.03] blur-[150px] pointer-events-none -z-10"
          aria-hidden="true"
        />

        <Navbar />
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          {children}
        </main>
        
        {/* Inverted Contrast Footer */}
        <footer className="w-full bg-[#0F172A] text-slate-300 border-t border-slate-800 py-12 px-4 sm:px-6 relative overflow-hidden">
          {/* Subtle Dot Pattern Texture */}
          <div className="absolute inset-0 bg-dot-pattern opacity-[0.03] pointer-events-none" />
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-2.5 font-display text-xl text-white">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-r from-[#0052FF] to-[#4D7CFF] text-white shadow-sm">
                  <Cpu className="w-4 h-4 text-white" />
                </span>
                <span>BeanSense</span>
              </div>
              <p className="text-sm text-slate-400 mt-1">
                BSc Hons in Data Science • ML Final Project • Optuna-Tuned Cluster-Aware MLP
              </p>
            </div>
            
            <div className="flex items-center gap-3 font-mono text-xs text-slate-400 uppercase tracking-wider">
              <span className="px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700">
                Next.js 16
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700">
                FastAPI
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700">
                Optuna MLP
              </span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

