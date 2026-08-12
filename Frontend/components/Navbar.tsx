"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { fetchHealth } from "@/lib/api";
import { Sparkles } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/predict", label: "Predict" },
  { href: "/batch", label: "Bulk CSV" },
  { href: "/about-beans", label: "About Beans" },
  { href: "/about-model", label: "About Model" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    fetchHealth()
      .then((data) => {
        if (data.loaded || data.status === "healthy" || data.status === "ok") {
          setApiOnline(true);
        } else {
          setApiOnline(false);
        }
      })
      .catch(() => setApiOnline(false));
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link href="/">
          <span className="brand-icon">
            <Sparkles className="w-5 h-5 text-white" />
          </span>
          <span className="brand-text">BeanSense</span>
        </Link>
      </div>

      <div className="navbar-right">
        <ul className="navbar-links">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={pathname === link.href ? "active" : ""}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div
          className="api-status-badge"
          title={
            apiOnline === true
              ? "Backend service is live and ready"
              : apiOnline === false
              ? "Backend service offline or unreachable"
              : "Checking backend status..."
          }
        >
          <span
            className={`status-dot ${
              apiOnline === true
                ? "online"
                : apiOnline === false
                ? "offline"
                : ""
            }`}
          />
          <span>
            {apiOnline === true
              ? "API Online"
              : apiOnline === false
              ? "API Offline"
              : "Checking..."}
          </span>
        </div>
      </div>
    </nav>
  );
}
