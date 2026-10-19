"use client";

import React from "react";
import {
  Activity,
  AlertTriangle,
  Clock,
  Radio,
  TrendingUp,
  User,
  Heart,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

export function HeroDashboardPreview() {
  return (
    <div className="relative group">
      {/* Outer subtle glow */}
      <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-[#17BFA0]/20 via-[#F2B84B]/15 to-[#17BFA0]/10 blur-xl opacity-75 group-hover:opacity-100 transition duration-1000 -z-10" />

      {/* Main Midnight Navy Card Container */}
      <div className="rounded-2xl bg-[#0D1726] border border-[#1E2D44] shadow-2xl p-5 sm:p-6 text-slate-100 font-sans relative overflow-hidden">
        
        {/* Top illustrative watermark tag */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#1E2D44]/80 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#17BFA0] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#17BFA0]" />
            </span>
            <span className="font-semibold text-slate-300">Live Digital Twin State</span>
            <span className="px-1.5 py-0.5 rounded bg-[#132034] text-slate-400 border border-[#1E2D44] font-mono text-[10px]">
              T-0 Ingestion
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-amber-400/90 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 text-[10px] font-medium">
            <AlertTriangle className="w-3 h-3" />
            <span>Synthetic Demonstration Data</span>
          </div>
        </div>

        {/* Patient Profile Quick Summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 bg-[#132034] p-3 rounded-xl border border-[#1E2D44]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-[#17BFA0] font-bold text-sm">
              EV
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-white">Eleanor Vance</h4>
                <span className="text-[11px] font-mono text-slate-400">GT-0001</span>
              </div>
              <p className="text-xs text-slate-400">
                58F · Type 2 Diabetes · Metformin + SGLT2i
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="bg-[#0D1726] px-2.5 py-1.5 rounded-lg border border-[#1E2D44]">
              <span className="text-[10px] text-slate-400 block uppercase">HbA1c</span>
              <span className="font-bold text-white font-mono">8.2%</span>
            </div>
            <div className="bg-[#0D1726] px-2.5 py-1.5 rounded-lg border border-[#1E2D44]">
              <span className="text-[10px] text-slate-400 block uppercase">eGFR</span>
              <span className="font-bold text-white font-mono">68 mL</span>
            </div>
          </div>
        </div>

        {/* Telemetry Status Strip */}
        <div className="grid grid-cols-3 gap-2.5 mb-5 text-xs">
          <div className="bg-[#132034]/70 p-2.5 rounded-xl border border-[#1E2D44]">
            <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
              <span className="flex items-center gap-1">
                <Radio className="w-3 h-3 text-[#17BFA0]" />
                CGM Stream
              </span>
              <span className="text-[10px] text-teal-400 font-mono">Live 2m</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-bold text-white font-mono">162</span>
              <span className="text-[11px] text-slate-400">mg/dL</span>
              <span className="text-[11px] text-amber-400 font-medium flex items-center">
                ↑ +2.4/5m
              </span>
            </div>
          </div>

          <div className="bg-[#132034]/70 p-2.5 rounded-xl border border-[#1E2D44]">
            <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
              <span className="flex items-center gap-1">
                <Heart className="w-3 h-3 text-rose-400" />
                Heart Rate
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Oura</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-bold text-white font-mono">78</span>
              <span className="text-[11px] text-slate-400">bpm</span>
              <span className="text-[10px] text-teal-400">Nominal</span>
            </div>
          </div>

          <div className="bg-[#132034]/70 p-2.5 rounded-xl border border-[#1E2D44]">
            <div className="flex items-center justify-between text-slate-400 text-[11px] mb-1">
              <span className="flex items-center gap-1">
                <Activity className="w-3 h-3 text-amber-400" />
                HRV Telemetry
              </span>
              <span className="text-[10px] text-slate-400 font-mono">rMSSD</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-bold text-white font-mono">34</span>
              <span className="text-[11px] text-slate-400">ms</span>
              <span className="text-[10px] text-amber-400">Stress</span>
            </div>
          </div>
        </div>

        {/* Glucose Trend Visualization & 120-min Forecast Cone */}
        <div className="bg-[#132034] rounded-xl p-3.5 border border-[#1E2D44] mb-5">
          <div className="flex items-center justify-between text-xs mb-2">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-200">Continuous Glucose &amp; Forward Trajectory</span>
              <span className="text-[10px] text-slate-400 font-mono">5-min stream</span>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1 text-teal-400">
                <span className="w-2.5 h-0.5 bg-[#17BFA0]" /> Observed
              </span>
              <span className="flex items-center gap-1 text-amber-400 font-medium">
                <span className="w-2.5 h-0.5 border-t border-dashed border-[#F2B84B]" /> Forecast
              </span>
            </div>
          </div>

          {/* SVG Multi-Layer Trendline with Critical Line */}
          <div className="relative h-44 w-full">
            <svg
              className="w-full h-full overflow-visible"
              viewBox="0 0 500 160"
              preserveAspectRatio="none"
            >
              <defs>
                {/* Forecast confidence interval gradient */}
                <linearGradient id="forecastGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F2B84B" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#F2B84B" stopOpacity="0.03" />
                </linearGradient>
                {/* Observed fill gradient */}
                <linearGradient id="cgmGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#17BFA0" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#17BFA0" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Target 70-140 mg/dL Normal Zone Shading */}
              <rect x="0" y="85" width="500" height="45" fill="#10B981" fillOpacity="0.06" />
              <text x="8" y="125" fill="#10B981" fontSize="9" opacity="0.6">Target Band (70–140)</text>

              {/* Grid lines */}
              <line x1="0" y1="40" x2="500" y2="40" stroke="#E46B73" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
              <text x="490" y="36" textAnchor="end" fill="#E46B73" fontSize="9" fontWeight="600">
                Critical Threshold &gt;180 mg/dL
              </text>

              <line x1="0" y1="85" x2="500" y2="85" stroke="#1E2D44" strokeWidth="1" />
              <line x1="0" y1="130" x2="500" y2="130" stroke="#1E2D44" strokeWidth="1" strokeDasharray="2 2" />

              {/* Forecast Confidence Interval Band (t=280 to 500) */}
              <path
                d="M 280 62 L 340 40 L 400 24 L 460 16 L 500 12 L 500 50 L 460 55 L 400 68 L 340 78 L 280 62 Z"
                fill="url(#forecastGlow)"
              />

              {/* Observed CGM area & line (t=0 to 280) */}
              <path
                d="M 10 110 L 60 108 L 110 102 L 160 92 L 210 78 L 250 70 L 280 62 L 280 150 L 10 150 Z"
                fill="url(#cgmGlow)"
              />
              <path
                d="M 10 110 L 60 108 L 110 102 L 160 92 L 210 78 L 250 70 L 280 62"
                fill="none"
                stroke="#17BFA0"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Current Point (t=280, y=62, 162 mg/dL) */}
              <circle cx="280" cy="62" r="5" fill="#17BFA0" stroke="#0D1726" strokeWidth="2" />
              <circle cx="280" cy="62" r="9" fill="none" stroke="#17BFA0" strokeWidth="1" opacity="0.6" />

              {/* Projected Trajectory Line (t=280 to 500) */}
              <path
                d="M 280 62 L 340 46 L 400 32 L 460 25 L 500 20"
                fill="none"
                stroke="#F2B84B"
                strokeWidth="2.2"
                strokeDasharray="4 3"
              />

              {/* Event breach indicator point at y=40 (180 mg/dL) */}
              <circle cx="365" cy="40" r="4.5" fill="#E46B73" stroke="#0D1726" strokeWidth="1.5" />
              
              {/* Breach callout tooltip */}
              <g transform="translate(320, 10)">
                <rect width="135" height="22" rx="4" fill="#0D1726" stroke="#E46B73" strokeWidth="1" />
                <text x="67" y="15" textAnchor="middle" fill="#E46B73" fontSize="9" fontWeight="bold">
                  Breach &gt;180 in ~65 min
                </text>
              </g>

              {/* Axis labels */}
              <text x="15" y="152" fill="#64748B" fontSize="9">T-90m</text>
              <text x="150" y="152" fill="#64748B" fontSize="9">T-45m</text>
              <text x="275" y="152" fill="#17BFA0" fontSize="9" fontWeight="bold">Now (T-0)</text>
              <text x="380" y="152" fill="#F2B84B" fontSize="9">+60m Forecast</text>
              <text x="460" y="152" fill="#F2B84B" fontSize="9">+120m</text>
            </svg>
          </div>
        </div>

        {/* 120-Minute Labeled Event-Risk Panel */}
        <div className="bg-gradient-to-br from-[#132034] to-[#101b2c] rounded-xl p-4 border border-[#F2B84B]/30 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-[#F2B84B] border border-amber-500/40">
                120-Min Risk Horizon
              </span>
              <span className="text-xs text-slate-300 font-medium">Hyperglycemic Event Window</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono text-[#F2B84B]">84%</span>
              <span className="text-xs font-semibold text-amber-300">Elevated Probability</span>
              <span className="text-[11px] text-slate-400">(Target &gt;180 mg/dL)</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Key Driver: Rapid glycemic ascent velocity (+2.4 mg/dL/min post-lunch)
            </p>
          </div>

          <div className="flex flex-col items-end gap-1.5 text-right">
            <div className="flex items-center gap-1.5 text-xs text-slate-300">
              <Clock className="w-3.5 h-3.5 text-teal-400" />
              <span>Projected Peak: <strong className="text-white font-mono">194 mg/dL</strong></span>
            </div>
            <div className="text-[11px] text-slate-400">
              Confidence Interval: <span className="font-mono text-slate-300">[176 – 212]</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-teal-300 font-mono">
              XGBoost v1.4.2 · Calibrated
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
