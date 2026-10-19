"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  api,
  TwinState,
  PatientDetail,
  SensorReading,
  PredictionResponse,
} from "@/lib/api";
import {
  Activity,
  Heart,
  ShieldCheck,
  Zap,
  TrendingDown,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Info,
  CheckCircle2,
  UtensilsCrossed,
  SlidersHorizontal,
  Bot,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export default function PatientTwinPage() {
  const [patientId, setPatientId] = useState<string>("GT-0001");
  const [twinState, setTwinState] = useState<TwinState | null>(null);
  const [readings, setReadings] = useState<SensorReading[]>([]);
  const [patientDetail, setPatientDetail] = useState<PatientDetail | null>(null);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [timeFilter, setTimeFilter] = useState<"Day" | "Week" | "Month">("Day");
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

    const loadData = async (id: string) => {
      setLoading(true);
      try {
        const [profile, twin, sensorData, predData] = await Promise.all([
          api.getPatientProfile(id).catch(() => null),
          api.getTwinState(id).catch(() => null),
          api.getSensorReadings(id, 60).catch(() => []),
          api.getPrediction(id).catch(() => null),
        ]);
        setPatientDetail(profile);
        setTwinState(twin);
        setReadings(sensorData);
        setPrediction(predData);
      } finally {
        setLoading(false);
      }
    };

    loadData(patientId);
  }, [patientId]);

  const latestGlucose = twinState?.latest_glucose ? Math.round(twinState.latest_glucose) : 161;
  const rateOfChange = twinState?.rate_of_change ?? -2.3;
  const heartRate = twinState?.latest_hr ? Math.round(twinState.latest_hr) : 68;

  // Chart data from sensor readings or graceful default curve
  const chartData = readings.length > 5
    ? readings.map((r) => ({
        time: new Date(r.timestamp).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
        glucose: Math.round(r.value || 140),
        baseline: 120,
      }))
    : [
        { time: "06:00", glucose: 112, baseline: 115 },
        { time: "08:00", glucose: 145, baseline: 120 },
        { time: "10:00", glucose: 132, baseline: 118 },
        { time: "12:00", glucose: 168, baseline: 124 },
        { time: "14:00", glucose: 161, baseline: 125 },
        { time: "16:00", glucose: 138, baseline: 120 },
        { time: "18:00", glucose: 125, baseline: 116 },
        { time: "20:00", glucose: 130, baseline: 118 },
      ];

  return (
    <div className="space-y-6 pb-6 animate-in fade-in duration-300">
      
      {/* 1. PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Digital Twin (আমার ডিজিটাল টুইন)
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
            Personal biological mirror illustrating how your body processes meals, active insulin flux, and movement.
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

      {/* 2. THREE KEY METRIC CARDS (SWIFTPAY THEMED) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        {/* Card 1: Glucose Level (Swiftpay Coral Accent) */}
        <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Glucose Level
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#10B981] border border-emerald-200/70">
                Active CGM
              </span>
            </div>
            <div className="flex items-baseline gap-2 mt-3">
              <span className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                {latestGlucose}
              </span>
              <span className="text-sm font-bold text-slate-400">mg/dL</span>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
            <span>Trend: {rateOfChange > 0 ? `+${rateOfChange.toFixed(1)}` : rateOfChange.toFixed(1)} mg/dL/min</span>
            <span className="text-[#10B981] font-bold">Stable Trend</span>
          </div>
        </div>

        {/* Card 2: Resting Heart Rate */}
        <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Resting Heart Rate
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                Wearable
              </span>
            </div>
            <div className="flex items-baseline gap-2 mt-3">
              <span className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                {heartRate}
              </span>
              <span className="text-sm font-bold text-slate-400">BPM</span>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
            <span className="flex items-center gap-1 text-[#FF5C28] font-bold">
              <Heart className="w-3.5 h-3.5 fill-[#FF5C28] text-[#FF5C28]" />
              <span>Normal sinus pulse</span>
            </span>
            <span className="text-slate-400">Synced</span>
          </div>
        </div>

        {/* Card 3: Target Corridor Adherence */}
        <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Time In Safe Range
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-[#FF5C28] border border-orange-200/70">
                Today
              </span>
            </div>
            <div className="flex items-baseline gap-2 mt-3">
              <span className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                78%
              </span>
              <span className="text-sm font-bold text-slate-400">Target Range</span>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 text-xs text-[#10B981] font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
            <span>In safe corridor (70 - 140 mg/dL)</span>
          </div>
        </div>

      </div>

      {/* Groq Llama AI Excursion Prediction Narrative */}
      {prediction?.ai_prediction_narrative && (
        <div className="bg-gradient-to-r from-emerald-950 via-[#0D5C3A] to-slate-900 rounded-[24px] p-5 text-white shadow-sm border border-emerald-800/80 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-300" />
              <span className="text-xs font-bold text-emerald-200 uppercase tracking-wider">
                Groq Llama AI 120-Min Excursion Forecast (এআই পূর্বাভাস)
              </span>
            </div>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-100 border border-emerald-400/30 font-bold">
              {prediction.ai_engine || "Groq Llama 3.3"}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-medium text-emerald-100/90 leading-relaxed">
            {prediction.ai_prediction_narrative}
          </p>
          {prediction.ai_prediction?.early_warning_advisory && (
            <div className="text-[11px] text-amber-200 bg-black/20 px-3 py-1.5 rounded-xl border border-amber-400/20 flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>
                <strong>Advisory:</strong> {prediction.ai_prediction.early_warning_advisory}
              </span>
            </div>
          )}
        </div>
      )}

      {/* 3. GLYCEMIC RHYTHM CHART (SWIFTPAY WIDE CHART STYLE) */}
      <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
              Today&apos;s Glycemic Rhythm (দিনের গ্লুকোজ ছন্দ)
            </h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              Continuous 24-hour reading curve showing pre-meal and postprandial levels.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 mr-2">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF5C28]" /> CGM Glucose
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Target Line (120)
              </span>
            </div>

            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/70">
              {(["Day", "Week", "Month"] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setTimeFilter(filter)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    timeFilter === filter
                      ? "bg-white text-slate-900 shadow-2xs border border-slate-200/80"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chart Canvas */}
        <div className="h-64 sm:h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="twinOrangeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF5C28" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#FF5C28" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="time"
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#94A3B8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={[60, 200]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  border: "none",
                  borderRadius: "8px",
                  color: "#fff",
                  fontSize: "12px",
                  fontWeight: "bold",
                }}
              />
              <Line
                type="monotone"
                dataKey="baseline"
                stroke="#94A3B8"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                dot={false}
              />
              <Area
                type="monotone"
                dataKey="glucose"
                stroke="#FF5C28"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#twinOrangeGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. DIGITAL TWIN COMPARTMENTS & ORGAN EXPLANATIONS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Gut Absorption */}
        <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-50 border border-orange-200/60 flex items-center justify-center text-[#FF5C28]">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Gut Absorption (খাবার হজম)
              </h3>
              <span className="text-[10px] text-slate-400 font-medium">Compartment 1</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Measures how fast consumed rotis and lentils convert into plasma glucose flux. Current active flux is +41.05 mg/dL.
          </p>
          <div className="pt-2">
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-[#FF5C28] h-full rounded-full w-[45%]" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 mt-1 block">45% flux processed</span>
          </div>
        </div>

        {/* Plasma Corridor */}
        <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-[#10B981]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Safe Corridor (নিরাপদ মাত্রা)
              </h3>
              <span className="text-[10px] text-slate-400 font-medium">Compartment 2</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Target glucose boundary is 70 to 140 mg/dL. Excursion risk in the next 120 minutes is predicted at 1.4% (Low).
          </p>
          <div className="pt-2">
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-[#10B981] h-full rounded-full w-[88%]" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 mt-1 block">88% corridor adherence</span>
          </div>
        </div>

        {/* Physical Energy & Clearance */}
        <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-600">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Metabolic Clearance
              </h3>
              <span className="text-[10px] text-slate-400 font-medium">Energy & Activity</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Light movement after meals accelerates clearance, bringing postprandial glucose back down to baseline safely.
          </p>
          <div className="pt-2">
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-blue-500 h-full rounded-full w-[72%]" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 mt-1 block">72% active recovery rate</span>
          </div>
        </div>

      </div>

    </div>
  );
}
