import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import Navbar from "@/components/Navbar";
import "katex/dist/katex.min.css";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BeanSense | AI Dry Bean Variety Classifier",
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
    <html lang="en" className={outfit.variable}>
      <body className={outfit.className}>
        <Navbar />
        <main className="main-content">{children}</main>
        <footer className="footer">
          <div className="footer-content">
            <p className="footer-brand">
              <strong>🫘 BeanSense</strong> · AI-Powered Dry Bean Variety Classifier
            </p>
            <p className="footer-sub">
              BSc Hons in Data Science · ML Final Project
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
