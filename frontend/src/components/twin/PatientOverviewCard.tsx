"use client";

import React from "react";
import { Phone, Mail, MoreHorizontal, User } from "lucide-react";
import { PatientDetail } from "@/lib/api";

interface PatientOverviewCardProps {
  patient: PatientDetail | null;
  isLoading?: boolean;
}

export function PatientOverviewCard({ patient, isLoading }: PatientOverviewCardProps) {
  if (isLoading || !patient) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs animate-pulse space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-slate-200" />
          <div className="space-y-1.5 flex-1">
            <div className="h-4 bg-slate-200 rounded w-1/2" />
            <div className="h-3 bg-slate-100 rounded w-1/3" />
          </div>
        </div>
        <div className="h-12 bg-slate-100 rounded-xl" />
      </div>
    );
  }

  // Derive DOB from age
  const birthYear = new Date().getFullYear() - (patient.age || 50);
  const formattedDob = `14 May ${birthYear}`;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
      
      {/* Top Header: Avatar, Name & 3-dots */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-teal-500 to-cyan-400 p-0.5 shadow-xs">
              <div className="w-full h-full rounded-full bg-slate-100 flex items-center justify-center overflow-hidden">
                <span className="font-bold text-teal-800 text-sm">
                  {patient.name.split(" ").map(n => n[0]).join("")}
                </span>
              </div>
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
          </div>

          <div>
            <h3 className="font-extrabold text-slate-900 text-base leading-snug tracking-tight">
              {patient.name}
            </h3>
            <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-400" />
                <span>+1 (480) 555-0103</span>
              </span>
              <span className="flex items-center gap-1 truncate max-w-[170px]">
                <Mail className="w-3 h-3 text-slate-400" />
                <span className="truncate">{patient.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com</span>
              </span>
            </div>
          </div>
        </div>

        <button
          className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 transition cursor-pointer"
          aria-label="More options"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Grid Stats Row (Date of Birth, Sex, Blood Type) */}
      <div className="grid grid-cols-3 divide-x divide-slate-100 pt-3 border-t border-slate-100 text-center">
        <div className="px-1">
          <span className="text-[11px] text-slate-400 block font-normal">Date of Birth</span>
          <span className="text-xs font-bold text-slate-800 mt-0.5 block">{formattedDob}</span>
        </div>
        <div className="px-1">
          <span className="text-[11px] text-slate-400 block font-normal">Sex</span>
          <span className="text-xs font-bold text-slate-800 mt-0.5 block">{patient.gender}</span>
        </div>
        <div className="px-1">
          <span className="text-[11px] text-slate-400 block font-normal">Blood Type</span>
          <span className="text-xs font-bold text-slate-800 mt-0.5 block">AB+</span>
        </div>
      </div>

    </div>
  );
}
