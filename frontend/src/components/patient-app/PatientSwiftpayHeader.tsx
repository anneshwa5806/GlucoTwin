"use client";

import React from "react";
import Link from "next/link";
import {
  Sparkles,
  SlidersHorizontal,
  Smile,
  Plus,
  Globe,
  Bell,
  Stethoscope,
  Volume2,
} from "lucide-react";

interface PatientSwiftpayHeaderProps {
  patientName?: string;
  patientId?: string;
  language?: string;
  onLanguageClick?: () => void;
}

export function PatientSwiftpayHeader({
  patientName = "Elena Rostova",
  patientId = "GT-0001",
  language = "bn",
  onLanguageClick,
}: PatientSwiftpayHeaderProps) {
  // Multilingual short greeting
  const greetingByLang: Record<string, string> = {
    bn: "সুপ্রভাত (Good Morning)",
    hi: "नमस्ते (Good Morning)",
    ta: "காலை வணக்கம் (Good Morning)",
    te: "శుభోదయం (Good Morning)",
    en: "Good Morning,",
  };

  const greeting = greetingByLang[language] || "Good Morning,";

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 py-4 px-6 sm:px-8 bg-transparent">
      {/* Left: Greeting and Patient Identity with Pro badge */}
      <div className="space-y-0.5">
        <span className="text-xs font-semibold text-slate-400 block tracking-normal">
          {greeting}
        </span>
        <div className="flex items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {patientName}
          </h1>
          {/* Orange outlined Pro badge matching screenshot */}
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FF5C28] bg-orange-50/70 border border-orange-200/80 px-2 py-0.5 rounded-md">
            <span>☆</span>
            <span>Pro Twin</span>
          </span>
        </div>
      </div>

      {/* Right: Care team avatars, + Invite, Notifications, Customize, and Patient Profile */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Care Team Avatars Stack matching screenshot */}
        <div className="flex items-center">
          <div className="flex -space-x-2 overflow-hidden items-center pr-2">
            <span
              className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-amber-100 text-amber-800 text-[11px] font-extrabold flex items-center justify-center"
              title="Dr. Sharma (Diabetologist)"
            >
              DS
            </span>
            <span
              className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-blue-100 text-blue-800 text-[11px] font-extrabold flex items-center justify-center"
              title="Dr. Priya (Nutritionist)"
            >
              DP
            </span>
            <span
              className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-emerald-100 text-[#0D5C3A] text-[11px] font-extrabold flex items-center justify-center"
              title="Sarah (Caregiver / Daughter)"
            >
              SC
            </span>
            <span
              className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-orange-100 text-[#FF5C28] text-[11px] font-extrabold flex items-center justify-center"
              title="AI Nurse (GlucoTwin Co-Pilot)"
            >
              AI
            </span>
          </div>

          {/* + Invite / + Doctor Button matching screenshot */}
          <Link
            href="/patient/settings"
            className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#FF5C28] text-[#FF5C28] bg-white hover:bg-orange-50 font-bold text-xs transition shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Invite</span>
          </Link>
        </div>

        {/* Smile / Feedback Icon */}
        <Link
          href="/patient/settings"
          className="w-9 h-9 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:border-slate-300 transition shadow-2xs"
          title="Patient Mood & Feedback"
        >
          <Smile className="w-4 h-4" />
        </Link>

        {/* Customize Button matching screenshot */}
        <Link
          href="/patient/settings"
          className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200/80 text-slate-700 font-bold text-xs hover:border-slate-300 transition shadow-2xs"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
          <span>Customize</span>
        </Link>

        {/* Patient Profile Avatar matching screenshot */}
        <div className="flex items-center gap-2 pl-1 border-l border-slate-200/70">
          <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs ring-2 ring-white shadow-xs">
            {patientName.substring(0, 2).toUpperCase()}
          </div>
          <span className="hidden md:inline text-xs font-bold text-slate-800">
            {patientName}
          </span>
        </div>
      </div>
    </header>
  );
}
