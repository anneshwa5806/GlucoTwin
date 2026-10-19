"use client";

import React from "react";
import Link from "next/link";
import { Search, Mail, Bell, ChevronDown, ExternalLink } from "lucide-react";
import { PatientSummary } from "@/lib/api";

interface DonezoTopBarProps {
  patients: PatientSummary[];
  selectedPatientId: string;
  onPatientChange: (id: string) => void;
  currentUser?: { name?: string; email?: string } | null;
}

export function DonezoTopBar({
  patients,
  selectedPatientId,
  onPatientChange,
  currentUser,
}: DonezoTopBarProps) {
  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4 px-6 sm:px-8 border-b border-slate-200/60 bg-transparent">
      
      {/* Search Input Pill matching reference */}
      <div className="relative w-full max-w-md">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          placeholder="Search patient, telemetry, or biomarker..."
          className="w-full pl-11 pr-12 py-2.5 bg-white border border-slate-200/80 rounded-full text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 shadow-2xs focus:outline-hidden focus:border-[#0D5C3A] transition"
        />
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <kbd className="px-2 py-0.5 text-[10px] font-mono font-bold text-slate-400 bg-slate-100 rounded-md border border-slate-200">
            ⌘F
          </kbd>
        </div>
      </div>

      {/* Right: Quick Patient Dropdown + Mail + Bell + Clinician Profile */}
      <div className="flex items-center gap-3.5">
        
        {/* Patient Switcher */}
        <div className="flex items-center gap-2 bg-white border border-slate-200/80 rounded-full px-3.5 py-1.5 shadow-2xs text-xs">
          <span className="text-slate-400 font-medium">Patient:</span>
          <select
            value={selectedPatientId}
            onChange={(e) => onPatientChange(e.target.value)}
            className="bg-transparent text-slate-800 font-bold focus:outline-hidden cursor-pointer"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.id})
              </option>
            ))}
          </select>
        </div>

        {/* Doctor can view Patient Dashboard button */}
        <Link
          href={`/patient/home?patientId=${selectedPatientId}`}
          className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#0D5C3A] font-bold text-xs border border-emerald-200/80 shadow-2xs transition cursor-pointer"
          title="Open patient dashboard"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Patient View</span>
        </Link>

        {/* Mail Icon in circular white pill */}
        <button
          title="Clinical Communications"
          className="w-10 h-10 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-slate-900 shadow-2xs transition cursor-pointer"
        >
          <Mail className="w-4 h-4" />
        </button>

        {/* Notification Bell in circular white pill */}
        <button
          title="Clinical Alerts"
          className="w-10 h-10 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-slate-900 shadow-2xs transition cursor-pointer relative"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-emerald-500 border border-white" />
        </button>

        {/* Clinician Profile */}
        <div className="flex items-center gap-3 pl-2">
          <div className="w-10 h-10 rounded-full bg-amber-100 border-2 border-white shadow-2xs overflow-hidden flex items-center justify-center text-amber-800 font-bold text-sm">
            <span>{currentUser?.name ? currentUser.name.charAt(0) : "S"}</span>
          </div>
          <div className="hidden sm:block text-left">
            <h4 className="text-xs font-bold text-slate-900 leading-tight">
              Dr. {currentUser?.name || "Sharma"}
            </h4>
            <p className="text-[11px] text-slate-400 leading-tight truncate max-w-[150px]">
              {currentUser?.email || "dr.sharma@glucotwin.ai"}
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
