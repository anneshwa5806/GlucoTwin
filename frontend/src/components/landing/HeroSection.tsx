"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";

interface HeroSectionProps {
  onExploreDemo?: () => void;
}

export function HeroSection({ onExploreDemo }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24 border-b border-[#E2E8F0]">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-teal-500/5 via-cyan-500/5 to-transparent pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        
        {/* Eyebrow Label */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#17BFA0]/30 shadow-xs">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#17BFA0] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#17BFA0]" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0D826C]">
            PATIENT-SPECIFIC HEALTH INTELLIGENCE
          </span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#0D1726] tracking-tight leading-[1.14]">
          See the risk before it becomes the event.
        </h1>

        {/* Supporting Text */}
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal max-w-3xl mx-auto">
          GlucoTwin fuses longitudinal Electronic Health Records with continuous glucose monitors and wearable telemetry into a personalized physiological Digital Twin—simulating patient-specific metabolic future states up to <strong className="text-slate-900 font-semibold">120 minutes</strong> before acute glycemic excursions occur.
        </p>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/login"
            className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#17BFA0] hover:bg-[#13A88C] text-[#0D1726] font-bold text-sm shadow-md hover:shadow-lg transition-all transform active:scale-[0.98]"
          >
            <span>Access Clinician Platform</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>

          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm border border-[#E2E8F0] shadow-xs hover:border-slate-300 transition-all"
          >
            <span>How It Works</span>
          </a>
        </div>

        {/* Small Reassurance */}
        <div className="pt-2 flex items-center justify-center gap-2 text-xs text-slate-500">
          <Info className="w-3.5 h-3.5 text-teal-600 shrink-0" />
          <span>Research prototype · Synthetic demonstration data · Not for clinical diagnosis</span>
        </div>

        {/* Clinical Value Grid Micro-Metrics */}
        <div className="pt-8 border-t border-[#E2E8F0] grid grid-cols-3 gap-6 max-w-2xl mx-auto">
          <div>
            <span className="text-xl sm:text-2xl font-bold font-mono text-[#0D1726] block">
              120 min
            </span>
            <span className="text-[11px] sm:text-xs text-slate-500 leading-tight block mt-1">
              Forward Risk Horizon
            </span>
          </div>

          <div>
            <span className="text-xl sm:text-2xl font-bold font-mono text-amber-600 block">
              &gt;180 mg
            </span>
            <span className="text-[11px] sm:text-xs text-slate-500 leading-tight block mt-1">
              Target Event Threshold
            </span>
          </div>

          <div>
            <span className="text-xl sm:text-2xl font-bold font-mono text-[#17BFA0] block">
              Dual Stream
            </span>
            <span className="text-[11px] sm:text-xs text-slate-500 leading-tight block mt-1">
              Synthea EHR + CGM/IoT
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}
