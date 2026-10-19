"use client";

import React from "react";
import { MoreHorizontal } from "lucide-react";

interface VitalsMiniCardsProps {
  latestHr?: number | null;
  systolicBp?: number;
  diastolicBp?: number;
}

export function VitalsMiniCards({
  latestHr = 82,
  systolicBp = 142,
  diastolicBp = 80,
}: VitalsMiniCardsProps) {
  const displayHr = Math.round(latestHr || 82);

  // Stylized vertical pulse waveform heights matching reference
  const pulseBars = [
    12, 18, 28, 14, 22, 36, 18, 26, 32, 14, 20, 28, 42, 18, 24, 30, 16, 22, 34, 18, 24
  ];

  // Stylized lollipop blood pressure pins matching reference
  const bpPins = [
    { height: 28, dot: true },
    { height: 38, dot: true },
    { height: 22, dot: true },
    { height: 44, dot: true },
    { height: 32, dot: true },
    { height: 20, dot: true },
    { height: 36, dot: true },
    { height: 26, dot: true },
    { height: 42, dot: true },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      
      {/* CARD 1: HEART RATE */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between space-y-2">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">Heart Rate</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {displayHr}
              </span>
              <span className="text-xs font-bold text-slate-700">BPM</span>
            </div>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F43F5E]" />
              <span className="text-[10px] font-bold text-[#F43F5E]">{displayHr} BPM</span>
            </div>
          </div>
          <button className="text-slate-400 hover:text-slate-600 p-0.5" aria-label="Menu">
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* ECG pulse bars chart */}
        <div className="h-10 flex items-end justify-between gap-1 pt-2">
          {pulseBars.map((h, i) => (
            <div
              key={i}
              style={{ height: `${h}px` }}
              className="w-1 rounded-full bg-[#F43F5E] opacity-85 hover:opacity-100 transition-all"
            />
          ))}
        </div>
      </div>

      {/* CARD 2: BLOOD PRESSURE */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between space-y-2">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500">Blood Pressure</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {systolicBp}/{diastolicBp}
              </span>
            </div>
          </div>
          <button className="text-slate-400 hover:text-slate-600 p-0.5" aria-label="Menu">
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Lollipop Blood Pressure pin chart */}
        <div className="h-10 flex items-end justify-between px-2 pt-2">
          {bpPins.map((pin, i) => (
            <div key={i} className="flex flex-col items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F43F5E] shadow-2xs mb-0.5" />
              <div
                style={{ height: `${pin.height}px` }}
                className="w-0.5 bg-gradient-to-t from-[#FDA4AF] to-[#F43F5E] rounded-full"
              />
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
