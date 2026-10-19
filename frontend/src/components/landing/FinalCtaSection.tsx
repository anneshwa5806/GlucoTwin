"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Cpu, Sparkles, CheckCircle2 } from "lucide-react";

interface FinalCtaSectionProps {
  onOpenArchitecture: () => void;
}

export function FinalCtaSection({ onOpenArchitecture }: FinalCtaSectionProps) {
  return (
    <section className="py-20 bg-[#F5F8FC] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navy CTA Surface */}
        <div className="relative rounded-3xl bg-[#0D1726] border border-[#1E2D44] shadow-2xl p-8 sm:p-12 lg:p-16 text-center text-white overflow-hidden">
          
          {/* Subtle background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-[#17BFA0]/20 via-[#F2B84B]/10 to-transparent blur-3xl pointer-events-none -z-0" />

          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            
            {/* Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#132034] border border-[#1E2D44] text-xs font-semibold text-[#17BFA0]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>RESEARCH HACKATHON PROOF-OF-CONCEPT</span>
            </div>

            {/* Headline */}
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Explore the patient behind the prediction.
            </h2>

            {/* Subhead */}
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Step into the clinician cockpit. Replay 5-minute continuous glucose streams, test scenario interventions in silico, and evaluate calibrated 120-minute hyperglycemic risk forecasts.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <Link
                href="/dashboard"
                className="group inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[#17BFA0] hover:bg-[#13A88C] text-[#0D1726] font-bold text-sm shadow-lg hover:shadow-xl transition-all transform active:scale-[0.98]"
              >
                <span>Launch Clinician Platform</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <button
                onClick={onOpenArchitecture}
                className="inline-flex items-center gap-2 px-6 py-4 rounded-xl bg-[#132034] hover:bg-[#1a2b44] text-slate-200 font-semibold text-sm border border-[#1E2D44] hover:border-slate-500 transition-all cursor-pointer"
              >
                <Cpu className="w-4 h-4 text-[#17BFA0]" />
                <span>View Architecture</span>
              </button>
            </div>

            {/* Reassurance Feature List */}
            <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#17BFA0]" />
                Synthetic cohorts pre-loaded
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#17BFA0]" />
                No registration required
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#17BFA0]" />
                Full audit ledger included
              </span>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
