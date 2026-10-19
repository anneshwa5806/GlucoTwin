"use client";

import React, { useState } from "react";
import { api, ScenarioResult } from "@/lib/api";
import { formatTime } from "@/lib/utils";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  CartesianGrid,
} from "recharts";
import { Sliders, Zap, ArrowRight, ShieldAlert, Sparkles, Check, AlertCircle, RefreshCw } from "lucide-react";

interface ScenarioLabProps {
  patientId: string;
}

export function ScenarioLab({ patientId }: ScenarioLabProps) {
  const [scenarioType, setScenarioType] = useState<string>("carb_snack_30g");
  const [intensity, setIntensity] = useState<number>(1.0);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<ScenarioResult | null>(null);

  const scenarioOptions = [
    {
      id: "carb_snack_30g",
      title: "Afternoon Snack (+30g Carbs)",
      description: "Fast-acting carbohydrate snack without immediate bolus.",
      category: "Nutritional Challenge",
      tagColor: "bg-amber-50 text-amber-800 border-amber-200",
    },
    {
      id: "carb_meal_60g",
      title: "High-Carb Dinner (+60g Carbs)",
      description: "Large carbohydrate meal causing prolonged glucose ascent.",
      category: "Severe Excursion Risk",
      tagColor: "bg-rose-50 text-rose-800 border-rose-200",
    },
    {
      id: "walk_30m",
      title: "Brisk Walk (30 mins Post-Meal)",
      description: "Moderate aerobic exercise promoting insulin-independent GLUT-4 uptake.",
      category: "Protective Intervention",
      tagColor: "bg-emerald-50 text-[#0D5C3A] border-emerald-200",
    },
    {
      id: "missed_medication",
      title: "Missed Medication Dose",
      description: "Omission of morning secretagogue or insulin sensitizer.",
      category: "Adherence Variance",
      tagColor: "bg-sky-50 text-sky-800 border-sky-200",
    },
  ];

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const res = await api.simulateScenario(patientId, scenarioType, intensity);
      setResult(res);
    } catch (err) {
      console.error("Scenario simulation error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Auto-run simulation on first mount if not loaded
  React.useEffect(() => {
    handleSimulate();
  }, [patientId, scenarioType, intensity]);

  // Combine trajectories for chart
  const chartData = (result?.baseline_trajectory || []).map((b, i) => {
    const h = result?.hypothetical_trajectory?.[i];
    return {
      timeStr: b.timestamp,
      displayTime: `+${b.minute_offset}m`,
      baselineGlucose: b.projected_glucose,
      hypotheticalGlucose: h ? h.projected_glucose : null,
    };
  });

  return (
    <div className="space-y-6">
      
      {/* 1. TOP PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Scenario Lab
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-normal mt-1">
            Evaluate hypothetical perturbations against the active patient Digital Twin without modifying baseline state.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSimulate}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D5C3A] hover:bg-[#09452b] text-white font-bold text-xs sm:text-sm shadow-md transition transform active:scale-95 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Simulating...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Compute Counterfactual</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. SCENARIO CONFIGURATION CARD */}
      <div className="bg-white rounded-[26px] p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#0D5C3A] shadow-xs">
              <Sliders className="w-5 h-5 stroke-[2.25]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                  What-If Counterfactual Sandbox
                </h2>
                <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#0D5C3A] border border-emerald-200 font-mono">
                  FR-06 Simulation
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Select a clinical event perturbation to observe future glycemic divergence.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Statistical ML counterfactual; not causal or clinical prescription.</span>
          </div>
        </div>

        {/* Scenario Selection Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
          {scenarioOptions.map((opt) => {
            const isSelected = scenarioType === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setScenarioType(opt.id)}
                className={`p-4 rounded-2xl text-left border transition-all cursor-pointer relative flex flex-col justify-between ${
                  isSelected
                    ? "bg-emerald-50/70 border-2 border-[#0D5C3A] shadow-xs ring-2 ring-[#0D5C3A]/20"
                    : "bg-slate-50 border-slate-200/80 hover:border-slate-300 hover:bg-slate-100/70"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${opt.tagColor}`}>
                      {opt.category}
                    </span>
                    {isSelected && (
                      <span className="w-2.5 h-2.5 rounded-full bg-[#0D5C3A] shadow-xs" />
                    )}
                  </div>
                  <h4 className="text-xs font-extrabold text-slate-900">{opt.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                    {opt.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Intensity Slider & Action */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-700 font-bold">Scenario Intensity:</span>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.25"
              value={intensity}
              onChange={(e) => setIntensity(parseFloat(e.target.value))}
              className="w-40 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0D5C3A]"
            />
            <span className="text-xs font-mono font-bold text-[#0D5C3A] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              {intensity.toFixed(2)}x
            </span>
          </div>

          <button
            onClick={handleSimulate}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2 rounded-full bg-[#0D5C3A] hover:bg-[#09452b] text-white text-xs font-bold shadow-md transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{loading ? "Simulating..." : "Compute Counterfactual"}</span>
          </button>
        </div>
      </div>

      {/* 3. COMPARISON RESULTS CARD */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left: Metric Comparison Cards */}
          <div className="space-y-4">
            
            {/* Risk comparison */}
            <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                120-Min Excursion Risk Delta
              </h3>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                  <span className="text-[11px] text-slate-400 block font-bold">Baseline Risk</span>
                  <span className="text-3xl font-mono font-extrabold text-slate-900 block mt-1">
                    {Math.round(result.baseline_risk * 100)}%
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-1 font-medium">Current Twin State</span>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                  <span className="text-[11px] text-[#0D5C3A] block font-bold">Scenario Risk</span>
                  <span className="text-3xl font-mono font-extrabold text-[#0D5C3A] block mt-1">
                    {Math.round(result.hypothetical_risk * 100)}%
                  </span>
                  <span className="text-[10px] text-emerald-700/80 block mt-1 font-medium">Counterfactual</span>
                </div>
              </div>

              {/* Net Delta Pill */}
              <div className={`p-4 rounded-2xl flex items-center justify-between border ${
                result.delta_risk > 0
                  ? "bg-rose-50 border-rose-200 text-rose-800"
                  : result.delta_risk < 0
                  ? "bg-emerald-50 border-emerald-200 text-[#0D5C3A]"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}>
                <span className="text-xs font-bold">Projected Risk Shift:</span>
                <span className="text-base font-extrabold font-mono">
                  {result.delta_risk > 0 ? `+${Math.round(result.delta_risk * 100)}%` : `${Math.round(result.delta_risk * 100)}%`}
                </span>
              </div>

              <div className="text-xs text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200/80 leading-relaxed">
                <span className="font-bold text-slate-900 block mb-1">Mechanism:</span>
                {result.summary}
              </div>
            </div>

            {/* Twin Safety Guarantee */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs text-[11px] text-slate-500 space-y-1.5">
              <div className="flex items-center gap-2 text-slate-800 font-bold">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Baseline State Protected</span>
              </div>
              <p>
                The baseline patient Digital Twin state is isolated in SQLite and remains unaffected by hypothetical simulations.
              </p>
            </div>

          </div>

          {/* Right: Comparative Glucose Trajectory Recharts Chart */}
          <div className="lg:col-span-2 bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Projected 120-Min Glycemic Trajectory (Baseline vs Scenario)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Visualizing future glucose divergence following the hypothetical event at t=0
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-0.5 bg-slate-400 inline-block" />
                  <span className="text-slate-500 font-medium">Baseline</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-1 bg-[#0D5C3A] inline-block rounded-full" />
                  <span className="text-[#0D5C3A] font-bold">Scenario</span>
                </div>
              </div>
            </div>

            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  
                  {/* Normal Zone */}
                  <ReferenceArea y1={70} y2={140} fill="#10b981" fillOpacity={0.06} />

                  {/* 180 mg/dL Threshold */}
                  <ReferenceLine
                    y={180}
                    stroke="#ef4444"
                    strokeDasharray="4 4"
                    label={{
                      value: "180 mg/dL Excursion",
                      position: "insideTopRight",
                      fill: "#ef4444",
                      fontSize: 10,
                      fontWeight: 600,
                    }}
                  />

                  <XAxis dataKey="displayTime" stroke="#64748B" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748B" fontSize={11} domain={[60, 260]} tickLine={false} unit=" mg" />
                  
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#E2E8F0",
                      borderRadius: "1rem",
                      fontSize: "12px",
                      boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                      color: "#0F172A",
                    }}
                  />

                  {/* Baseline line */}
                  <Line
                    type="monotone"
                    dataKey="baselineGlucose"
                    stroke="#94a3b8"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    name="Baseline Glucose"
                    dot={false}
                  />

                  {/* Hypothetical Scenario line */}
                  <Line
                    type="monotone"
                    dataKey="hypotheticalGlucose"
                    stroke="#0D5C3A"
                    strokeWidth={3}
                    name="Scenario Glucose"
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-3 border-t border-slate-100">
              <span>Simulation model: Autoregressive physiological response + empirical XGBoost risk shift</span>
              <span className="font-medium text-slate-600">Horizon: 120 minutes</span>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
