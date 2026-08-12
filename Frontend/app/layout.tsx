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
            <p className="footer-brand" style={{ fontSize: "1.1rem", fontWeight: 800 }}>
              Group 09
            </p>
            <p className="footer-sub">
              BSc Hons in Data Science · ML Final Project
            </p>
            <div className="footer-badges" style={{ marginTop: "0.5rem", gap: "0.5rem" }}>
              <span className="tech-badge">Kasun Vishvajith</span>
              <span className="tech-badge">Isuru Dulakshan</span>
              <span className="tech-badge">Gayani Wathsala</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
