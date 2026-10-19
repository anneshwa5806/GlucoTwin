"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  HelpCircle,
  Play,
  Radio,
  RefreshCw,
  Sliders,
  TrendingDown,
  TrendingUp,
  User,
  Zap,
} from "lucide-react";

interface ScenarioPhase {
  id: string;
  label: string;
  timeOffset: string;
  glucose: number;
  roc: number;
  riskProbability: number;
  riskCategory: "Low" | "Moderate" | "Elevated" | "High";
  hr: number;
  hrv: number;
  topDriver: string;
  driverImpact: string;
  forecastPoints: { x: number; y: number }[];
  observedPoints: { x: number; y: number }[];
}

export function InteractiveProductPreview() {
  const [selectedPatient, setSelectedPatient] = useState<"EV" | "MR">("EV");
  const [activePhaseIndex, setActivePhaseIndex] = useState<number>(2); // Default to elevated spike

  const patients = {
    EV: {
      name: "Eleanor Vance",
      id: "GT-0001",
      age: 58,
      gender: "Female",
      condition: "Type 2 Diabetes (6 yrs)",
      hba1c: 8.2,
      egfr: 68,
      bmi: 31.4,
      meds: "Metformin 1000mg BID + Empagliflozin 10mg QD",
    },
    MR: {
      name: "Marcus Reed",
      id: "GT-0002",
      age: 46,
      gender: "Male",
      condition: "Type 2 Diabetes (2 yrs)",
      hba1c: 7.4,
      egfr: 92,
      bmi: 27.8,
      meds: "Metformin 850mg BID + GLP-1 RA Weekly",
    },
  };

  const currentPatient = patients[selectedPatient];

  // Simulation timeline phases
  const phases: ScenarioPhase[] = [
    {
      id: "baseline",
      label: "Fasting Baseline",
      timeOffset: "08:00 AM (T-0)",
      glucose: 112,
      roc: 0.2,
      riskProbability: 14,
      riskCategory: "Low",
      hr: 68,
      hrv: 48,
      topDriver: "Stable fasting basal insulin equilibrium",
      driverImpact: "-18% protective",
      observedPoints: [
        { x: 10, y: 108 },
        { x: 50, y: 110 },
        { x: 90, y: 114 },
        { x: 130, y: 111 },
        { x: 170, y: 112 },
      ],
      forecastPoints: [
        { x: 170, y: 112 },
        { x: 230, y: 115 },
        { x: 290, y: 118 },
        { x: 350, y: 122 },
        { x: 420, y: 125 },
        { x: 490, y: 128 },
      ],
    },
    {
      id: "postprandial",
      label: "Postprandial Surge",
      timeOffset: "08:45 AM (T+45m)",
      glucose: 148,
      roc: 1.8,
      riskProbability: 58,
      riskCategory: "Moderate",
      hr: 76,
      hrv: 39,
      topDriver: "High glycemic index meal ingestion (+54g carbs)",
      driverImpact: "+34% elevating",
      observedPoints: [
        { x: 10, y: 112 },
        { x: 50, y: 118 },
        { x: 90, y: 128 },
        { x: 130, y: 138 },
        { x: 170, y: 148 },
      ],
      forecastPoints: [
        { x: 170, y: 148 },
        { x: 230, y: 162 },
        { x: 290, y: 174 },
        { x: 350, y: 181 },
        { x: 420, y: 185 },
        { x: 490, y: 178 },
      ],
    },
    {
      id: "hyperglycemia",
      label: "Impending Hyperglycemia",
      timeOffset: "09:15 AM (T+75m)",
      glucose: 174,
      roc: 2.6,
      riskProbability: 86,
      riskCategory: "Elevated",
      hr: 82,
      hrv: 32,
      topDriver: "Sustained steep glucose ascent (+2.6 mg/dL/min)",
      driverImpact: "+48% elevating",
      observedPoints: [
        { x: 10, y: 118 },
        { x: 50, y: 132 },
        { x: 90, y: 148 },
        { x: 130, y: 162 },
        { x: 170, y: 174 },
      ],
      forecastPoints: [
        { x: 170, y: 174 },
        { x: 230, y: 188 },
        { x: 290, y: 198 },
        { x: 350, y: 204 },
        { x: 420, y: 196 },
        { x: 490, y: 182 },
      ],
    },
    {
      id: "recovery",
      label: "Recovery & Insulin Action",
      timeOffset: "10:30 AM (T+150m)",
      glucose: 142,
      roc: -1.2,
      riskProbability: 22,
      riskCategory: "Low",
      hr: 71,
      hrv: 44,
      topDriver: "Endogenous & medication glucose clearance",
      driverImpact: "-28% protective",
      observedPoints: [
        { x: 10, y: 192 },
        { x: 50, y: 182 },
        { x: 90, y: 168 },
        { x: 130, y: 154 },
        { x: 170, y: 142 },
      ],
      forecastPoints: [
        { x: 170, y: 142 },
        { x: 230, y: 132 },
        { x: 290, y: 124 },
        { x: 350, y: 118 },
        { x: 420, y: 115 },
        { x: 490, y: 112 },
      ],
    },
  ];

  const currentPhase = phases[activePhaseIndex];

  // Helper to convert point coords to SVG path string
  const toPath = (points: { x: number; y: number }[]) => {
    // scale y from glucose value (60-220) to SVG height (180-20)
    const mapY = (val: number) => {
      const minG = 60;
      const maxG = 220;
      const h = 160;
      const clamped = Math.max(minG, Math.min(maxG, val));
      return 170 - ((clamped - minG) / (maxG - minG)) * 140;
    };

    if (points.length === 0) return "";
    return points.reduce((acc, pt, idx) => {
      const yVal = mapY(pt.y);
      return idx === 0 ? `M ${pt.x} ${yVal}` : `${acc} L ${pt.x} ${yVal}`;
    }, "");
  };

  return (
    <section id="demo-preview" className="py-20 bg-white border-b border-[#E2E8F0] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#17BFA0]/10 border border-[#17BFA0]/30 shadow-2xs mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#17BFA0]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#0D826C]">
              INTERACTIVE DEMO PREVIEW
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0D1726] tracking-tight">
            Explore the Digital Twin Cockpit.
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600">
            Step through an evolving glycemic scenario to see how GlucoTwin calculates real-time event risk as patient physiology updates.
          </p>
        </div>

        {/* Interactive Controls Bar: Patient & Timeline Scrubber */}
        <div className="clinical-card p-4 sm:p-5 mb-8 bg-[#F5F8FC] border-[#E2E8F0]">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            
            {/* Patient Selector */}
            <div className="flex items-center gap-2 w-full lg:w-auto">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0">
                Patient:
              </span>
              <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 text-xs w-full sm:w-auto">
                <button
                  onClick={() => setSelectedPatient("EV")}
                  className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                    selectedPatient === "EV"
                      ? "bg-[#0D1726] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Eleanor Vance (58F · HbA1c 8.2%)
                </button>
                <button
                  onClick={() => setSelectedPatient("MR")}
                  className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                    selectedPatient === "MR"
                      ? "bg-[#0D1726] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Marcus Reed (46M · HbA1c 7.4%)
                </button>
              </div>
            </div>

            {/* Timeline Phase Scrubber */}
            <div className="flex items-center gap-2 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0">
                Scenario Step:
              </span>
              <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 text-xs">
                {phases.map((phase, idx) => (
                  <button
                    key={phase.id}
                    onClick={() => setActivePhaseIndex(idx)}
                    className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                      activePhaseIndex === idx
                        ? "bg-[#17BFA0] text-[#0D1726] font-bold shadow-xs"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                    }`}
                  >
                    <span>{phase.label}</span>
                    {idx === 2 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
                    )}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Live Mockup Clinical Canvas */}
        <div className="rounded-2xl border border-[#CBD5E1] bg-white shadow-xl overflow-hidden">
          
          {/* Top Mockup Header Bar */}
          <div className="bg-[#0D1726] px-5 py-3 text-white flex flex-wrap items-center justify-between gap-3 text-xs border-b border-[#1E2D44]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#17BFA0]/20 border border-[#17BFA0]/40 flex items-center justify-center text-[#17BFA0] font-bold">
                {selectedPatient}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">{currentPatient.name}</span>
                  <span className="text-[11px] font-mono text-slate-400">ID: {currentPatient.id}</span>
                </div>
                <span className="text-[11px] text-slate-400 block">
                  {currentPatient.age}y {currentPatient.gender} · {currentPatient.condition}
                </span>
              </div>
            </div>

            {/* EHR Baseline Badges */}
            <div className="hidden sm:flex items-center gap-3 font-mono text-[11px]">
              <span className="px-2.5 py-1 rounded bg-[#132034] border border-[#1E2D44] text-slate-300">
                HbA1c: <strong className="text-white">{currentPatient.hba1c}%</strong>
              </span>
              <span className="px-2.5 py-1 rounded bg-[#132034] border border-[#1E2D44] text-slate-300">
                eGFR: <strong className="text-white">{currentPatient.egfr} mL</strong>
              </span>
              <span className="px-2.5 py-1 rounded bg-[#132034] border border-[#1E2D44] text-slate-300">
                BMI: <strong className="text-white">{currentPatient.bmi}</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#17BFA0] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#17BFA0]" />
              </span>
              <span className="text-[11px] text-teal-300 font-medium">Replay Synchronized</span>
            </div>
          </div>

          {/* Sensor Freshness & Telemetry Row */}
          <div className="bg-[#F8FAFC] px-5 py-3 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-[#0D826C]">
                <Radio className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Dexcom CGM</span>
                <span className="font-bold text-slate-800 font-mono">{currentPhase.glucose} mg/dL</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                <Heart className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Heart Rate</span>
                <span className="font-bold text-slate-800 font-mono">{currentPhase.hr} bpm</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                <Activity className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold block">HRV (rMSSD)</span>
                <span className="font-bold text-slate-800 font-mono">{currentPhase.hrv} ms</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700">
                <Clock className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Current Offset</span>
                <span className="font-bold text-slate-800 font-mono">{currentPhase.timeOffset}</span>
              </div>
            </div>
          </div>

          {/* Main Dashboard Layout: Chart + Prediction Panel */}
          <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left/Main Column: Trend Chart (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#0D1726]">
                    Glucose Trajectory &amp; 120-Minute Forward Cone
                  </h4>
                  <p className="text-xs text-slate-500">
                    Continuously evaluated against critical &gt;180 mg/dL hyperglycemic boundary
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 text-[#0D826C] font-semibold text-[11px]">
                    <span className="w-2.5 h-1 bg-[#17BFA0] rounded-sm" /> Observed
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-700 font-semibold text-[11px]">
                    <span className="w-2.5 h-1 bg-amber-400 rounded-sm border-t border-dashed" /> Forecast
                  </span>
                </div>
              </div>

              {/* Chart SVG Canvas */}
              <div className="h-60 sm:h-72 w-full bg-[#F8FAFC] rounded-xl border border-slate-200 p-2 relative overflow-hidden">
                <svg
                  className="w-full h-full"
                  viewBox="0 0 500 180"
                  preserveAspectRatio="none"
                >
                  {/* Normal 70-140 Corridor */}
                  <rect x="0" y="70" width="500" height="55" fill="#10B981" fillOpacity="0.08" />
                  <text x="12" y="118" fill="#10B981" fontSize="10" fontWeight="500" opacity="0.8">
                    Target Corridor (70 – 140 mg/dL)
                  </text>

                  {/* Critical 180 Line */}
                  <line x1="0" y1="45" x2="500" y2="45" stroke="#E46B73" strokeWidth="1.5" strokeDasharray="4 4" />
                  <text x="490" y="38" textAnchor="end" fill="#E46B73" fontSize="10" fontWeight="bold">
                    Critical Threshold (&gt;180 mg/dL)
                  </text>

                  {/* Grid Lines */}
                  <line x1="0" y1="125" x2="500" y2="125" stroke="#E2E8F0" strokeWidth="1" />
                  <line x1="170" y1="10" x2="170" y2="160" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="2 2" />
                  <text x="175" y="24" fill="#64748B" fontSize="9" fontWeight="600">
                    Now (T-0)
                  </text>

                  {/* Observed Trajectory */}
                  <path
                    d={toPath(currentPhase.observedPoints)}
                    fill="none"
                    stroke="#17BFA0"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

                  {/* Current observation circle */}
                  <circle
                    cx="170"
                    cy={170 - ((Math.min(220, Math.max(60, currentPhase.glucose)) - 60) / 160) * 140}
                    r="5"
                    fill="#17BFA0"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />

                  {/* Projected Trajectory */}
                  <path
                    d={toPath(currentPhase.forecastPoints)}
                    fill="none"
                    stroke="#F2B84B"
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                  />

                  {/* X Axis ticks */}
                  <text x="10" y="172" fill="#94A3B8" fontSize="9">T-60m</text>
                  <text x="85" y="172" fill="#94A3B8" fontSize="9">T-30m</text>
                  <text x="165" y="172" fill="#0D826C" fontSize="9" fontWeight="bold">Current</text>
                  <text x="280" y="172" fill="#B47814" fontSize="9">+45m</text>
                  <text x="400" y="172" fill="#B47814" fontSize="9">+90m</text>
                  <text x="470" y="172" fill="#B47814" fontSize="9">+120m</text>
                </svg>
              </div>

              {/* Chart Caption */}
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Cadence: 5-minute telemetry intervals</span>
                <span className="font-mono text-slate-600">
                  Current Velocity: {currentPhase.roc > 0 ? `+${currentPhase.roc}` : currentPhase.roc} mg/dL/min
                </span>
              </div>
            </div>

            {/* Right Column: 120-min Risk Score & Drivers (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              
              {/* Event-Risk Card */}
              <div className={`p-4 rounded-xl border ${
                currentPhase.riskProbability > 75
                  ? "bg-rose-50/70 border-rose-200"
                  : currentPhase.riskProbability > 40
                  ? "bg-amber-50/70 border-amber-200"
                  : "bg-teal-50/70 border-teal-200"
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700">
                    120-MIN RISK TARGET
                  </span>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    currentPhase.riskProbability > 75
                      ? "bg-rose-100 text-rose-800"
                      : currentPhase.riskProbability > 40
                      ? "bg-amber-100 text-amber-800"
                      : "bg-teal-100 text-teal-800"
                  }`}>
                    {currentPhase.riskCategory} Risk
                  </span>
                </div>

                <div className="flex items-baseline gap-2 mb-1">
                  <span className={`text-4xl font-extrabold font-mono ${
                    currentPhase.riskProbability > 75
                      ? "text-rose-700"
                      : currentPhase.riskProbability > 40
                      ? "text-amber-700"
                      : "text-[#0D826C]"
                  }`}>
                    {currentPhase.riskProbability}%
                  </span>
                  <span className="text-xs text-slate-600 font-medium">
                    Probability of &gt;180 mg/dL
                  </span>
                </div>

                <div className="w-full bg-slate-200 rounded-full h-2 mt-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      currentPhase.riskProbability > 75
                        ? "bg-rose-600"
                        : currentPhase.riskProbability > 40
                        ? "bg-amber-500"
                        : "bg-[#17BFA0]"
                    }`}
                    style={{ width: `${currentPhase.riskProbability}%` }}
                  />
                </div>
              </div>

              {/* Explainable AI Top Driver */}
              <div className="clinical-card p-4 space-y-2 border-slate-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Zap className="w-3.5 h-3.5 text-[#17BFA0]" />
                  <span>Primary Physiological Driver</span>
                </div>
                <p className="text-xs text-slate-700 font-medium leading-relaxed">
                  {currentPhase.topDriver}
                </p>
                <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100">
                  <span className="text-slate-500">Feature Attribution:</span>
                  <span className="font-mono font-bold text-slate-800">
                    {currentPhase.driverImpact}
                  </span>
                </div>
              </div>

              {/* Action Link to Full Workspace */}
              <Link
                href="/dashboard"
                className="w-full py-3 rounded-xl bg-[#0D1726] hover:bg-[#132034] text-white font-semibold text-xs flex items-center justify-center gap-2 transition shadow-sm"
              >
                <span>Launch Full Clinician Platform</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#17BFA0]" />
              </Link>

            </div>

          </div>

          {/* Bottom Audit Table Strip */}
          <div className="bg-[#F8FAFC] p-4 sm:p-5 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Audited Prediction Ledger (Past Cycles)
              </span>
              <span className="text-[11px] text-slate-500 font-mono">
                XGBoost Model v1.4.2 · Synthetic Test Cohort
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-medium text-[11px]">
                    <th className="pb-2">Timestamp</th>
                    <th className="pb-2">Horizon</th>
                    <th className="pb-2">Predicted Risk</th>
                    <th className="pb-2">Primary Feature</th>
                    <th className="pb-2 text-right">Ground Truth Peak</th>
                    <th className="pb-2 text-right">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  <tr>
                    <td className="py-2 text-slate-800">07:30 AM</td>
                    <td className="py-2">120 min</td>
                    <td className="py-2 text-teal-700 font-bold">12% (Low)</td>
                    <td className="py-2 text-slate-700 font-sans">Basal stability</td>
                    <td className="py-2 text-right text-slate-800">118 mg/dL</td>
                    <td className="py-2 text-right text-teal-700 font-sans">✓ Accurate</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-slate-800">08:00 AM</td>
                    <td className="py-2">120 min</td>
                    <td className="py-2 text-amber-700 font-bold">48% (Moderate)</td>
                    <td className="py-2 text-slate-700 font-sans">Pre-breakfast trend</td>
                    <td className="py-2 text-right text-slate-800">146 mg/dL</td>
                    <td className="py-2 text-right text-teal-700 font-sans">✓ Accurate</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-slate-800">08:30 AM</td>
                    <td className="py-2">120 min</td>
                    <td className="py-2 text-rose-700 font-bold">86% (Elevated)</td>
                    <td className="py-2 text-slate-700 font-sans">Postprandial acceleration</td>
                    <td className="py-2 text-right text-slate-800">194 mg/dL</td>
                    <td className="py-2 text-right text-teal-700 font-sans">✓ Breach Verified</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Reassurance Caption */}
        <p className="mt-4 text-center text-xs text-slate-500 italic">
          *Values shown are illustrative synthetic demonstration data generated for research evaluation. GlucoTwin is a research prototype, not an FDA-approved clinical decision support tool.
        </p>

      </div>
    </section>
  );
}
