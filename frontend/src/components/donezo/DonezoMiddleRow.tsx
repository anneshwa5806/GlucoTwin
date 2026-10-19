"use client";

import React from "react";
import {
  Video,
  Plus,
  Activity,
  User,
  ShieldAlert,
  Sparkles,
  Bot,
  Database,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { PatientSummary } from "@/lib/api";

interface DonezoMiddleRowProps {
  patients: PatientSummary[];
  selectedPatientId: string;
  onPatientChange: (id: string) => void;
  onLaunchVoiceIntake?: () => void;
}

export function DonezoMiddleRow({
  patients,
  selectedPatientId,
  onPatientChange,
  onLaunchVoiceIntake,
}: DonezoMiddleRowProps) {
  // Weekly / Continuous interval pill bars matching reference image Project Analytics
  const barData = [
    { label: "S", type: "striped", height: "42%" },
    { label: "M", type: "solid-dark", height: "78%" },
    { label: "T", type: "solid-mint", height: "65%", tooltip: "161 mg/dL" },
    { label: "W", type: "solid-dark", height: "88%" },
    { label: "T", type: "striped", height: "54%" },
    { label: "F", type: "striped", height: "46%" },
    { label: "S", type: "striped", height: "60%" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      
      {/* 1. PROJECT ANALYTICS CARD (Glycemic Telemetry Bars) - 5 cols */}
      <div className="lg:col-span-5 bg-white rounded-[26px] p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-4">
        <div>
          <h3 className="font-bold text-sm text-slate-900">
            Glycemic Telemetry Profile
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Continuous glucose distribution across evaluation windows
          </p>
        </div>

        {/* Pill Bar Chart matching reference image */}
        <div className="h-44 flex items-end justify-between px-2 pt-4 relative">
          
          {barData.map((bar, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end group relative">
              {/* Tooltip on Tuesday matching reference '74%' */}
              {bar.tooltip && (
                <div className="absolute -top-7 px-2 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold shadow-sm whitespace-nowrap animate-bounce">
                  {bar.tooltip}
                </div>
              )}

              {/* Pill shaped bar */}
              <div
                style={{ height: bar.height }}
                className={`w-7 sm:w-8 rounded-full transition-all group-hover:scale-105 ${
                  bar.type === "solid-dark"
                    ? "bg-[#0D5C3A]"
                    : bar.type === "solid-mint"
                    ? "bg-[#34D399]"
                    : "bg-slate-100 border border-slate-300 relative overflow-hidden"
                }`}
              >
                {/* Diagonal striped texture on projection bars */}
                {bar.type === "striped" && (
                  <div
                    className="absolute inset-0 opacity-40"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(45deg, #0D5C3A, #0D5C3A 2px, transparent 2px, transparent 6px)",
                    }}
                  />
                )}
              </div>

              {/* Day label */}
              <span className="text-xs font-semibold text-slate-400">
                {bar.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. REMINDERS CARD (Clinical Advisory & Action CTA) - 3 cols */}
      <div className="lg:col-span-3 bg-white rounded-[26px] p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-3">
        <span className="text-xs font-semibold text-slate-400">
          Reminders
        </span>

        <div>
          <h4 className="text-base font-extrabold text-slate-900 leading-snug tracking-tight">
            Impending Hyperglycemia Advisory
          </h4>
          <p className="text-xs text-slate-400 mt-1">
            Time : 02.00 pm - 04.00 pm (T+120m)
          </p>
        </div>

        {/* Signature Deep Green Pill Button matching reference "Start Meeting" */}
        <button
          onClick={onLaunchVoiceIntake}
          className="w-full py-3 px-4 rounded-2xl bg-[#0D5C3A] hover:bg-[#0A472C] text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <Video className="w-3.5 h-3.5 fill-white" />
          <span>Start Consultation</span>
        </button>
      </div>

      {/* 3. PROJECT CARD (Active Patient Cohort) - 4 cols */}
      <div className="lg:col-span-4 bg-white rounded-[26px] p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900">
            Active Patients
          </h3>
          <button
            onClick={() => onPatientChange("GT-0001")}
            className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Select</span>
          </button>
        </div>

        {/* List of patients matching reference icons and due dates */}
        <div className="space-y-2.5">
          {patients.slice(0, 4).map((p, idx) => {
            const isSelected = p.id === selectedPatientId;
            const colors = [
              "bg-indigo-50 text-indigo-600",
              "bg-teal-50 text-teal-600",
              "bg-emerald-50 text-emerald-600",
              "bg-amber-50 text-amber-600",
            ];
            const colorClass = colors[idx % colors.length];

            return (
              <button
                key={p.id}
                onClick={() => onPatientChange(p.id)}
                className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition cursor-pointer ${
                  isSelected
                    ? "bg-emerald-50/80 border border-emerald-200"
                    : "hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${colorClass}`}>
                    <Activity className="w-3.5 h-3.5" />
                  </div>
                  <div className="truncate">
                    <h5 className="text-xs font-bold text-slate-800 truncate">
                      {p.name}
                    </h5>
                    <span className="text-[10px] text-slate-400 block truncate">
                      {p.cohort_type}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0 pl-2">
                  <span className="text-[10px] font-mono font-bold text-slate-500 block">
                    {p.id}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}
