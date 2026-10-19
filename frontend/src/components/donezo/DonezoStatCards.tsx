"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";

interface DonezoStatCardsProps {
  currentGlucose?: number | null;
  rateOfChange?: number | null;
  excursionRisk?: number | null;
  timeInRange?: number;
  heartRate?: number | null;
}

export function DonezoStatCards({
  currentGlucose = 161,
  rateOfChange = 2.6,
  excursionRisk = 0.86,
  timeInRange = 74,
  heartRate = 82,
}: DonezoStatCardsProps) {
  const riskPercent = Math.round((excursionRisk || 0.86) * 100);
  const rocDisplay = rateOfChange ? (rateOfChange > 0 ? `+${rateOfChange.toFixed(1)}` : `${rateOfChange.toFixed(1)}`) : "+2.6";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      
      {/* CARD 1: THE SIGNATURE SOLID DEEP GREEN CARD */}
      <div className="bg-[#0D5C3A] rounded-[24px] p-5 text-white shadow-sm flex flex-col justify-between space-y-4 hover:brightness-105 transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-emerald-100">
            Current Glucose
          </span>
          <div className="w-8 h-8 rounded-full bg-emerald-800/60 border border-emerald-600/40 flex items-center justify-center text-white">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-4xl font-extrabold tracking-tight">
              {Math.round(currentGlucose || 161)}
            </span>
            <span className="text-xs font-bold text-emerald-200">mg/dL</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-200">
          <span className="px-1.5 py-0.5 rounded bg-emerald-800/80 text-white font-bold text-[10px]">
            {rocDisplay}
          </span>
          <span>mg/dL/min continuous velocity</span>
        </div>
      </div>

      {/* CARD 2: WHITE CARD - 120-MIN EXCURSION RISK */}
      <div className="bg-white rounded-[24px] p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-4 hover:shadow-xs transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">
            120-Min Excursion Risk
          </span>
          <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-700">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        <div>
          <span className="text-4xl font-extrabold text-slate-900 tracking-tight">
            {riskPercent}%
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 font-bold text-[10px] border border-rose-200">
            &gt;180 mg/dL
          </span>
          <span>High Excursion Target</span>
        </div>
      </div>

      {/* CARD 3: WHITE CARD - TIME IN RANGE (TIR) */}
      <div className="bg-white rounded-[24px] p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-4 hover:shadow-xs transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">
            Time In Range (TIR)
          </span>
          <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-700">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        <div>
          <span className="text-4xl font-extrabold text-slate-900 tracking-tight">
            {timeInRange}%
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
            70 - 140
          </span>
          <span>Target corridor adhered</span>
        </div>
      </div>

      {/* CARD 4: WHITE CARD - RESTING HEART RATE */}
      <div className="bg-white rounded-[24px] p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-4 hover:shadow-xs transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">
            Resting Heart Rate
          </span>
          <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-700">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-4xl font-extrabold text-slate-900 tracking-tight">
              {Math.round(heartRate || 82)}
            </span>
            <span className="text-xs font-bold text-slate-600">BPM</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px] border border-slate-200">
            Synced
          </span>
          <span>Wearable vitals active</span>
        </div>
      </div>

    </div>
  );
}
