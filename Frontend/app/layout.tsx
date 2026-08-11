import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Navbar from "@/components/Navbar";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BeanSense — AI Dry Bean Variety Classifier",
  description:
    "Predict dry bean variety from 7 shape measurements using a cluster-aware MLP neural network trained on the UCI Dry Bean Dataset.",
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
    <html lang="en" className={jakarta.variable}>
      <body className={jakarta.className}>
        {/* Ambient background glow accents */}
        <div className="ambient-glow ambient-glow-1" aria-hidden="true" />
        <div className="ambient-glow ambient-glow-2" aria-hidden="true" />

        <Navbar />
        <main className="main-content">{children}</main>
        <footer className="footer">
          <div className="footer-content">
            <p className="footer-brand">
              <strong>🫘 BeanSense</strong> — AI-Powered Dry Bean Variety Classifier
            </p>
            <p className="footer-sub">
              BSc Hons in Data Science • ML Final Project
            </p>
            <div className="footer-badges">
              <span className="tech-badge">Next.js 16</span>
              <span className="tech-badge">FastAPI</span>
              <span className="tech-badge">Scikit-Learn</span>
              <span className="tech-badge">Optuna MLP</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
