"use client";

import React from "react";
import { MoreHorizontal } from "lucide-react";

interface GlucoseGaugeCardProps {
  glucoseValue?: number | null;
  riskCategory?: string;
  riskProbability?: number | null;
}

export function GlucoseGaugeCard({
  glucoseValue = 161,
  riskCategory = "Elevated",
  riskProbability = 0.86,
}: GlucoseGaugeCardProps) {
  const currentGlucose = Math.round(glucoseValue || 161);
  const probPercent = Math.round((riskProbability || 0.86) * 100);

  // Map glucose (range roughly 60 - 300) to angle on semi-circle (180deg to 0deg)
  const minG = 60;
  const maxG = 300;
  const clamped = Math.min(Math.max(currentGlucose, minG), maxG);
  const fraction = (clamped - minG) / (maxG - minG);
  
  // Semi-circle from left (angle = 180 deg, PI rad) to right (angle = 0 deg, 0 rad)
  const angleRad = Math.PI - fraction * Math.PI;
  const radius = 72;
  const cx = 110;
  const cy = 95;
  const dotX = cx + radius * Math.cos(angleRad);
  const dotY = cy - radius * Math.sin(angleRad);

  // Category determination
  let displayCategory = "Pre-Diabetes";
  if (currentGlucose > 180) {
    displayCategory = "Hyperglycemia";
  } else if (currentGlucose >= 140) {
    displayCategory = "Elevated Risk";
  } else if (currentGlucose >= 70) {
    displayCategory = "Target Corridor";
  } else {
    displayCategory = "Hypoglycemia";
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-2">
      
      {/* Top Header */}
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-medium text-slate-500">Glucose Level</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {currentGlucose}
            </span>
            <span className="text-xs font-bold text-slate-600">mg/dL</span>
          </div>
        </div>

        <button className="text-slate-400 hover:text-slate-600 p-0.5" aria-label="Menu">
          <MoreHorizontal className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* SVG Semi-Circle Rainbow Arc Gauge */}
      <div className="relative flex flex-col items-center justify-center pt-1">
        <svg
          viewBox="0 0 220 120"
          className="w-full max-w-[240px] overflow-visible"
        >
          <defs>
            {/* Smooth Rainbow Gradient matching reference image */}
            <linearGradient id="gaugeRainbow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="25%" stopColor="#F59E0B" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="75%" stopColor="#14B8A6" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>

            {/* Subtle track background */}
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1" stdDeviation="2" floodColor="#000000" floodOpacity="0.15" />
            </filter>
          </defs>

          {/* Background Arc Track */}
          <path
            d="M 38 95 A 72 72 0 0 1 182 95"
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Gradient Rainbow Arc */}
          <path
            d="M 38 95 A 72 72 0 0 1 182 95"
            fill="none"
            stroke="url(#gaugeRainbow)"
            strokeWidth="9"
            strokeLinecap="round"
          />

          {/* Dynamic Indicator Bead */}
          <circle
            cx={dotX}
            cy={dotY}
            r="7"
            fill="#FFFFFF"
            stroke="#F59E0B"
            strokeWidth="3.5"
            filter="url(#glow)"
            className="transition-all duration-500 ease-out"
          />
        </svg>

        {/* Text Inside Arc */}
        <div className="absolute bottom-1 flex flex-col items-center text-center">
          <span className="text-sm font-bold text-slate-800 tracking-tight">
            {displayCategory}
          </span>
          <span className="text-[10px] text-slate-400 font-medium tracking-wide">
            Indicator
          </span>
        </div>
      </div>

      {/* Excursion probability footer */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <span>120m Risk Target:</span>
        <span className="font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
          {probPercent}% prob of &gt;180 mg/dL
        </span>
      </div>

    </div>
  );
}
