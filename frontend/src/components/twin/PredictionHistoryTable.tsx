"use client";

import React from "react";
import { PredictionRecord } from "@/lib/api";
import { formatTime, formatDateTime } from "@/lib/utils";
import { CheckCircle2, Clock, AlertTriangle, XCircle, ArrowUpRight, HelpCircle, Minus } from "lucide-react";

interface PredictionHistoryTableProps {
  predictions: PredictionRecord[];
  isLoading: boolean;
}

export function PredictionHistoryTable({
  predictions,
  isLoading,
}: PredictionHistoryTableProps) {
  if (isLoading) {
    return (
      <div className="glass-panel rounded-2xl p-5 border border-slate-800 animate-pulse space-y-3">
        <div className="h-5 bg-slate-800 rounded w-1/4" />
        <div className="h-24 bg-slate-800 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl p-5 border border-slate-800 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <span>Prediction History &amp; 120-Min Outcome Verification</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/60 font-mono">
              Audit Trail
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Compares model forecasts made at timestamp <span className="font-mono text-slate-300">t</span> with subsequent observations over the 120-min window.
          </p>
        </div>
        <div className="text-xs text-slate-400 font-mono">
          Total Predictions: {predictions.length}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900/90 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
            <tr>
              <th className="py-2.5 px-3">As of (t)</th>
              <th className="py-2.5 px-3">Model</th>
              <th className="py-2.5 px-3">Predicted Risk</th>
              <th className="py-2.5 px-3">120-min Horizon</th>
              <th className="py-2.5 px-3">Observed Peak</th>
              <th className="py-2.5 px-3">Verification Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-300">
            {predictions.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-slate-500 italic">
                  No prediction history yet. Trigger a prediction or advance the replay simulator to generate entries.
                </td>
              </tr>
            ) : (
              predictions.slice(0, 10).map((p) => {
                const probPercent = Math.round(p.probability * 100);
                const isVerified = p.outcome_verified === 1;
                const exceeded = p.actual_outcome === 1;
                const predictedHigh = p.probability >= 0.5;

                let auditBadge;
                if (!isVerified) {
                  auditBadge = (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-slate-800 text-slate-300 border border-slate-700">
                      <Clock className="w-3 h-3 text-sky-400" />
                      <span>Window In Progress</span>
                    </span>
                  );
                } else if (exceeded && predictedHigh) {
                  auditBadge = (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-rose-500/15 text-rose-300 border border-rose-500/40">
                      <CheckCircle2 className="w-3 h-3 text-rose-400" />
                      <span>True Positive (Excursion Hit)</span>
                    </span>
                  );
                } else if (!exceeded && !predictedHigh) {
                  auditBadge = (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>True Negative (Safe Baseline)</span>
                    </span>
                  );
                } else if (exceeded && !predictedHigh) {
                  auditBadge = (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-amber-500/15 text-amber-300 border border-amber-500/40">
                      <AlertTriangle className="w-3 h-3 text-amber-400" />
                      <span>Under-estimated (&gt;180 reached)</span>
                    </span>
                  );
                } else {
                  auditBadge = (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-slate-800 text-slate-400 border border-slate-700">
                      <Minus className="w-3 h-3" />
                      <span>False Positive (Excursion Averted)</span>
                    </span>
                  );
                }

                return (
                  <tr key={p.id} className="hover:bg-slate-900/60 transition font-mono">
                    <td className="py-2.5 px-3 text-slate-200">
                      {formatDateTime(p.prediction_timestamp)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-400 font-sans">
                      {p.model_version || "XGBoost v1.2"}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`font-bold ${
                        probPercent >= 70 ? 'text-rose-400' : (probPercent >= 40 ? 'text-amber-300' : 'text-emerald-400')
                      }`}>
                        {probPercent}%
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-400 font-sans">
                      +120 min horizon
                    </td>
                    <td className="py-2.5 px-3">
                      {p.peak_glucose_in_window !== null ? (
                        <span className={`font-bold ${p.peak_glucose_in_window > 180 ? 'text-rose-400' : 'text-slate-300'}`}>
                          {p.peak_glucose_in_window.toFixed(1)} mg/dL
                        </span>
                      ) : (
                        <span className="text-slate-500 italic font-sans">Evaluating...</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      {auditBadge}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      
      <div className="flex items-center justify-between text-[11px] text-slate-500">
        <span>Evaluations update dynamically as new observations complete the 120-minute post-prediction observation window.</span>
        <span>Target: Glucose &gt; 180 mg/dL</span>
      </div>
    </div>
  );
}
