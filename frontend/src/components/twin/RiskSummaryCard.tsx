"use client";

import React from "react";
import { TwinState, PredictionResponse } from "@/lib/api";
import { AlertTriangle, TrendingUp, TrendingDown, Minus, Clock, ShieldCheck, Zap } from "lucide-react";

interface RiskSummaryCardProps {
  twinState: TwinState | null;
  prediction: PredictionResponse | null;
  onRefreshPredict: () => void;
  isPredicting: boolean;
}

export function RiskSummaryCard({
  twinState,
  prediction,
  onRefreshPredict,
  isPredicting,
}: RiskSummaryCardProps) {
  const riskScore = prediction?.probability ?? twinState?.risk_score ?? null;
  const riskPercent = riskScore !== null ? Math.round(riskScore * 100) : null;
  const latestGlucose = twinState?.latest_glucose ?? null;
  const rateOfChange = twinState?.rate_of_change ?? 0;

  // Determine risk category badge style
  const getRiskBadge = (prob: number | null) => {
    if (prob === null) {
      return { label: "Awaiting Model", bg: "bg-slate-800 text-slate-300 border-slate-700" };
    }
    if (prob >= 0.70) {
      return { label: "High Excursion Risk", bg: "bg-rose-500/15 text-rose-300 border-rose-500/40 shadow-rose-900/20" };
    }
    if (prob >= 0.40) {
      return { label: "Elevated Risk", bg: "bg-amber-500/15 text-amber-300 border-amber-500/40 shadow-amber-900/20" };
    }
    if (prob >= 0.20) {
      return { label: "Moderate Risk", bg: "bg-sky-500/15 text-sky-300 border-sky-500/40" };
    }
    return { label: "Low Risk (<180 mg/dL)", bg: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40 shadow-emerald-900/20" };
  };

  const badge = getRiskBadge(riskScore);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      
      {/* 1. LATEST GLUCOSE READOUT CARD */}
      <div className="glass-panel rounded-2xl p-5 border border-slate-800 relative overflow-hidden group">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
            Latest Glucose (CGM)
          </span>
          <span className="flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
            Live Stream
          </span>
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className={`text-4xl font-extrabold tracking-tight font-mono ${
            latestGlucose && latestGlucose > 180 ? 'text-rose-400' : (latestGlucose && latestGlucose > 140 ? 'text-amber-300' : 'text-slate-100')
          }`}>
            {latestGlucose !== null ? latestGlucose.toFixed(1) : "—"}
          </span>
          <span className="text-sm font-semibold text-slate-400">mg/dL</span>
        </div>

        {/* Rate of Change and Clinical Target reference */}
        <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-slate-800/60">
          <div className="flex items-center gap-1.5">
            {rateOfChange > 0.5 ? (
              <span className="flex items-center text-rose-400 font-semibold">
                <TrendingUp className="w-3.5 h-3.5 mr-0.5" />
                +{rateOfChange.toFixed(1)} mg/dL / 15m
              </span>
            ) : rateOfChange < -0.5 ? (
              <span className="flex items-center text-emerald-400 font-semibold">
                <TrendingDown className="w-3.5 h-3.5 mr-0.5" />
                {rateOfChange.toFixed(1)} mg/dL / 15m
              </span>
            ) : (
              <span className="flex items-center text-slate-400">
                <Minus className="w-3.5 h-3.5 mr-0.5" />
                Stable (±{Math.abs(rateOfChange).toFixed(1)})
              </span>
            )}
          </div>
          <span className="text-slate-500">Target: 70–140 mg/dL</span>
        </div>
      </div>

      {/* 2. 120-MIN EVENT RISK CARD */}
      <div className="glass-panel rounded-2xl p-5 border border-slate-800 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wider uppercase text-slate-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            120-Min Event Risk
          </span>
          <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${badge.bg}`}>
            {badge.label}
          </span>
        </div>

        <div className="mt-3 flex items-baseline justify-between">
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-extrabold tracking-tight font-mono ${
              riskPercent !== null && riskPercent >= 70 ? 'text-rose-400' : (riskPercent !== null && riskPercent >= 40 ? 'text-amber-300' : 'text-emerald-400')
            }`}>
              {riskPercent !== null ? `${riskPercent}%` : "—"}
            </span>
            <span className="text-xs text-slate-400">P(Glucose &gt; 180 mg/dL)</span>
          </div>
        </div>

        {/* Risk Probability Meter Bar */}
        <div className="mt-3">
          <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                riskScore && riskScore >= 0.70
                  ? "bg-gradient-to-r from-amber-500 to-rose-500"
                  : riskScore && riskScore >= 0.40
                  ? "bg-gradient-to-r from-sky-500 to-amber-500"
                  : "bg-gradient-to-r from-emerald-500 to-cyan-500"
              }`}
              style={{ width: `${Math.min(100, Math.max(5, (riskScore ?? 0) * 100))}%` }}
            />
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
          <span>Horizon: Next 120 min</span>
          <button
            onClick={onRefreshPredict}
            disabled={isPredicting}
            className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2 transition cursor-pointer"
          >
            {isPredicting ? "Computing..." : "Re-estimate risk"}
          </button>
        </div>
      </div>

      {/* 3. DIGITAL TWIN SYNC & MODEL AUDIT SUMMARY */}
      <div className="glass-panel rounded-2xl p-5 border border-slate-800 relative">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wider uppercase text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            Twin Synchronization
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 font-mono">
            {twinState?.twin_status?.toUpperCase() ?? "SYNCED"}
          </span>
        </div>

        <div className="mt-3 space-y-1.5 text-xs text-slate-300">
          <div className="flex justify-between">
            <span className="text-slate-400">Stream Timestamp:</span>
            <span className="font-mono text-slate-200">
              {twinState?.current_timestamp ? twinState.current_timestamp.replace("T", " ") : "Loading..."}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Model Pipeline:</span>
            <span className="font-mono text-cyan-300">XGBoost v1.2.0-prod</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Data Freshness:</span>
            <span className="text-emerald-400 font-medium">
              {twinState?.data_freshness_minutes !== undefined ? `${twinState.data_freshness_minutes}m (Real-time)` : "—"}
            </span>
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-slate-800/60 text-[10px] text-slate-500">
          Maintains persistent state across simulated observations & compares forecasts with outcomes.
        </div>
      </div>

    </div>
  );
}
