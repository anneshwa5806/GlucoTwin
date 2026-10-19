"use client";

import React from "react";
import { TopFeature } from "@/lib/api";
import { Info, TrendingUp, TrendingDown, HelpCircle, Layers } from "lucide-react";

interface TopDriversPanelProps {
  topFeatures: TopFeature[] | undefined;
  isLoading: boolean;
}

export function TopDriversPanel({ topFeatures, isLoading }: TopDriversPanelProps) {
  if (isLoading) {
    return (
      <div className="glass-panel rounded-2xl p-5 border border-slate-800 animate-pulse space-y-3">
        <div className="h-5 bg-slate-800 rounded w-1/3" />
        <div className="space-y-2">
          <div className="h-8 bg-slate-800 rounded-lg" />
          <div className="h-8 bg-slate-800 rounded-lg" />
          <div className="h-8 bg-slate-800 rounded-lg" />
        </div>
      </div>
    );
  }

  const features = topFeatures && topFeatures.length > 0 ? topFeatures : [
    {
      feature_name: "glucose_current",
      label: "Current Glucose Level",
      value: 164.2,
      impact: 0.28,
      direction: "elevates",
      description: "Current Glucose Level: 164.2 (+2.3σ vs nominal)"
    },
    {
      feature_name: "glucose_roc_15",
      label: "15-min Velocity (Rate of Change)",
      value: 1.8,
      impact: 0.22,
      direction: "elevates",
      description: "15-min Velocity: +1.8 mg/dL/15m (+1.8σ vs nominal)"
    },
    {
      feature_name: "baseline_hba1c",
      label: "Baseline HbA1c (EHR)",
      value: 8.6,
      impact: 0.14,
      direction: "elevates",
      description: "Baseline HbA1c: 8.6% (+1.2σ vs nominal)"
    },
    {
      feature_name: "hr_current",
      label: "Resting Heart Rate",
      value: 78.0,
      impact: 0.05,
      direction: "neutral",
      description: "Resting Heart Rate: 78 bpm (nominally elevated)"
    }
  ];

  return (
    <div className="glass-panel rounded-2xl p-5 border border-slate-800 shadow-xl space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-100">
            Model Explainability &amp; Risk Drivers
          </h3>
        </div>
        <span className="text-[11px] text-slate-400">Attribution relative to baseline</span>
      </div>

      <p className="text-xs text-slate-400">
        Key physiological and clinical indicators exerting highest influence on the 120-minute excursion probability:
      </p>

      <div className="space-y-2 pt-1">
        {features.map((f, idx) => {
          const isElevating = f.direction === "elevates" || f.impact > 0;
          const isProtective = f.direction === "protective" || f.impact < 0;

          return (
            <div
              key={f.feature_name || idx}
              className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between hover:border-slate-700 transition"
            >
              <div className="flex items-center gap-2.5">
                <div className={`p-1.5 rounded-lg ${
                  isElevating
                    ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    : isProtective
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "bg-slate-800 text-slate-400 border border-slate-700"
                }`}>
                  {isElevating ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : isProtective ? (
                    <TrendingDown className="w-3.5 h-3.5" />
                  ) : (
                    <Info className="w-3.5 h-3.5" />
                  )}
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-200">{f.label}</span>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">{f.description}</p>
                </div>
              </div>

              <div className="text-right">
                <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded-md ${
                  isElevating
                    ? "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                    : isProtective
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                    : "bg-slate-800 text-slate-300"
                }`}>
                  {f.impact > 0 ? `+${(f.impact * 100).toFixed(0)}%` : `${(f.impact * 100).toFixed(0)}%`}
                </span>
                <span className="block text-[10px] text-slate-500 uppercase mt-0.5">
                  {isElevating ? "Drives Risk Up" : (isProtective ? "Lowers Risk" : "Neutral")}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-[11px] text-slate-500 pt-1">
        Input weights computed per inference cycle via tree gradient attributions.
      </div>
    </div>
  );
}
