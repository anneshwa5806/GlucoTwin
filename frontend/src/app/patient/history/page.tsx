"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  api,
  PredictionRecord,
  PatientDetail,
} from "@/lib/api";
import {
  Clock,
  UtensilsCrossed,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Calendar,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";

export default function PatientHistoryPage() {
  const [patientId, setPatientId] = useState<string>("GT-0001");
  const [patientDetail, setPatientDetail] = useState<PatientDetail | null>(null);
  const [history, setHistory] = useState<PredictionRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("glucotwin_user");
      if (stored) {
        const u = JSON.parse(stored);
        if (u.patientId) setPatientId(u.patientId);
      }
    } catch {
      // ignore
    }

    const loadHistory = async (id: string) => {
      setLoading(true);
      try {
        const [profile, preds] = await Promise.all([
          api.getPatientProfile(id).catch(() => null),
          api.getPredictions(id, 25).catch(() => []),
        ]);
        setPatientDetail(profile);
        setHistory(preds);
      } finally {
        setLoading(false);
      }
    };

    loadHistory(patientId);
  }, [patientId]);

  // Demo meal records
  const sampleEvents = [
    {
      time: "Today, 1:15 PM",
      meal: "2 Masoor Dal Rotis & Curd Bowl",
      native: "২টো আটার রুটি ও এক বাটি ডাল",
      carbs: "45g",
      glucoseAfter: "148 mg/dL",
      stability: "In Safe Range (নিরাপদ)",
      stable: true,
    },
    {
      time: "Today, 8:30 AM",
      meal: "Poha with Roasted Peanuts & Tea",
      native: "এক প্লেট চিঁড়ের পোহা ও চা",
      carbs: "38g",
      glucoseAfter: "142 mg/dL",
      stability: "In Safe Range (নিরাপদ)",
      stable: true,
    },
    {
      time: "Yesterday, 8:00 PM",
      meal: "Khichdi with Steamed Vegetables",
      native: "সবজি খিচুড়ি ও পেঁপে তরকারি",
      carbs: "42g",
      glucoseAfter: "155 mg/dL",
      stability: "Mild Elevation (সামান্য বেশি)",
      stable: false,
    },
    {
      time: "Yesterday, 1:30 PM",
      meal: "Steamed Rice, Fish Curry & Dal",
      native: "ভাত, মাছের ঝোল ও মুগ ডাল",
      carbs: "50g",
      glucoseAfter: "145 mg/dL",
      stability: "In Safe Range (নিরাপদ)",
      stable: true,
    },
  ];

  return (
    <div className="space-y-6 pb-6 animate-in fade-in duration-300">
      
      {/* 1. PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Meal &amp; Glucose History (ইতিহাস)
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
            Review your previously recorded meals, estimated carbs, and verified post-meal glucose stability.
          </p>
        </div>

        <Link
          href="/patient/intake"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5C28] hover:bg-[#E54D1B] text-white font-extrabold text-xs sm:text-sm shadow-xs transition"
        >
          <UtensilsCrossed className="w-4 h-4" />
          <span>Log New Meal</span>
        </Link>
      </div>

      {/* 2. THREE SUMMARY METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Total Logged Meals
            </span>
            <span className="text-3xl sm:text-4xl font-black text-slate-900 mt-2 block">
              18 meals
            </span>
          </div>
          <span className="text-xs text-slate-400 font-medium mt-3 block">
            This week · 100% recorded
          </span>
        </div>

        <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Average Carbs / Meal
            </span>
            <span className="text-3xl sm:text-4xl font-black text-slate-900 mt-2 block">
              43.5 g
            </span>
          </div>
          <span className="text-xs text-[#FF5C28] font-bold mt-3 block">
            Within balanced guidelines
          </span>
        </div>

        <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Post-Meal Stability
            </span>
            <span className="text-3xl sm:text-4xl font-black text-slate-900 mt-2 block">
              83%
            </span>
          </div>
          <span className="text-xs text-[#10B981] font-bold mt-3 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Optimal glucose recovery</span>
          </span>
        </div>

      </div>

      {/* 3. TIMELINE OF LOGGED MEALS (SWIFTPAY CARDS) */}
      <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
            Recorded Food Timeline
          </h2>
          <span className="text-xs font-semibold text-slate-400">
            Showing recent 4 logs
          </span>
        </div>

        <div className="space-y-3">
          {sampleEvents.map((evt, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-slate-50/70 hover:bg-slate-100/80 border border-slate-100 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center text-[#FF5C28] shrink-0 shadow-2xs">
                  <UtensilsCrossed className="w-4 h-4 text-[#FF5C28]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900">
                      {evt.meal}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100/70 text-[#FF5C28]">
                      {evt.carbs}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 font-medium block mt-0.5">
                    {evt.native} · {evt.time}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200/60 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block font-medium">Post-Meal Reading</span>
                  <span className="font-extrabold text-slate-800">{evt.glucoseAfter}</span>
                </div>

                <span
                  className={`px-3 py-1 rounded-full font-bold text-[11px] flex items-center gap-1 ${
                    evt.stable
                      ? "bg-emerald-50 text-[#10B981] border border-emerald-200/60"
                      : "bg-amber-50 text-amber-700 border border-amber-200/60"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{evt.stability}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
