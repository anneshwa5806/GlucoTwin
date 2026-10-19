"use client";

import React from "react";
import Link from "next/link";
import { Activity, ShieldAlert, Heart, ExternalLink, Code2 } from "lucide-react";

interface FooterProps {
  onOpenArchitecture?: () => void;
}

export function Footer({ onOpenArchitecture }: FooterProps) {
  return (
    <footer className="bg-[#0D1726] text-slate-400 border-t border-[#1E2D44] pt-16 pb-12 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Columns */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 pb-12 border-b border-[#1E2D44]">
          
          {/* Col 1: Product */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">
              Product
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="#product" className="hover:text-white transition">
                  Overview
                </a>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#17BFA0] transition">
                  Clinician Platform
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#17BFA0] transition">
                  Stream Simulator
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#17BFA0] transition">
                  Scenario Lab
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#17BFA0] transition">
                  Model Card &amp; Audit
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Technology */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">
              Technology
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="#technology" className="hover:text-white transition">
                  Next.js App Router
                </a>
              </li>
              <li>
                <a href="#technology" className="hover:text-white transition">
                  FastAPI Async Core
                </a>
              </li>
              <li>
                <a href="#technology" className="hover:text-white transition">
                  XGBoost Gradient Boost
                </a>
              </li>
              <li>
                <a href="#technology" className="hover:text-white transition">
                  SQLite Persistence
                </a>
              </li>
              <li>
                <a href="#technology" className="hover:text-white transition">
                  Recharts Visuals
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Documentation */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">
              Documentation
            </h4>
            <ul className="space-y-2">
              <li>
                {onOpenArchitecture ? (
                  <button
                    onClick={onOpenArchitecture}
                    className="hover:text-[#17BFA0] transition text-left cursor-pointer"
                  >
                    System Architecture
                  </button>
                ) : (
                  <span className="text-slate-500">System Architecture</span>
                )}
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-white transition">
                  Pipeline Mechanics
                </a>
              </li>
              <li>
                <a href="#capabilities" className="hover:text-white transition">
                  Feature Engineering
                </a>
              </li>
              <li>
                <a href="#research-safety" className="hover:text-white transition">
                  Safety Protocol
                </a>
              </li>
              <li>
                <span className="text-slate-500">FastAPI OpenAPI /docs</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Data Sources */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">
              Data Sources
            </h4>
            <ul className="space-y-2">
              <li>
                <span className="text-slate-300">Synthea Patient Generator</span>
              </li>
              <li>
                <span className="text-slate-300">Simulated Dexcom CGM</span>
              </li>
              <li>
                <span className="text-slate-300">Wearable Biometrics</span>
              </li>
              <li>
                <span className="text-slate-300">PhysioNet References</span>
              </li>
              <li>
                <span className="text-teal-400 font-mono text-[11px]">Zero PHI Ingested</span>
              </li>
            </ul>
          </div>

          {/* Col 5: Research Disclaimer */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">
              Research Disclaimer
            </h4>
            <ul className="space-y-2 text-[11px] text-slate-400 leading-relaxed">
              <li>Non-diagnostic research build</li>
              <li>Not FDA cleared or CE marked</li>
              <li>Demonstration purposes only</li>
              <li>Synthetic cohorts only</li>
              <li>5-day hackathon PoC</li>
            </ul>
          </div>

          {/* Col 6: Contact & Team */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">
              Project &amp; Team
            </h4>
            <ul className="space-y-2">
              <li>
                <span className="text-slate-300">GlucoTwin AI Team</span>
              </li>
              <li>
                <span className="text-slate-400">Healthcare AI Hackathon</span>
              </li>
              <li>
                <span className="text-slate-400">Oct 2026 Submission</span>
              </li>
              <li className="pt-2">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 text-xs text-[#17BFA0] hover:underline font-semibold"
                >
                  <span>Launch Live App</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Banner */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#132034] border border-[#1E2D44] flex items-center justify-center text-[#17BFA0]">
              <Activity className="w-3.5 h-3.5" />
            </div>
            <span>
              © 2026 <strong className="text-slate-300">GlucoTwin</strong>. Next-Generation Clinician Digital Twin Platform.
            </span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span className="bg-[#132034] px-2.5 py-1 rounded border border-[#1E2D44] text-[10px] text-amber-400">
              SYNTHETIC DEMONSTRATION DATA ONLY
            </span>
            <span>Target: &gt;180 mg/dL in &lt;120 mins</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
