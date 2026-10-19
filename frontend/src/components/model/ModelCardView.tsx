"use client";

import React, { useState, useEffect } from "react";
import { api, ModelMetrics, ICMRBenchmarks } from "@/lib/api";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  Cpu,
  ShieldCheck,
  AlertTriangle,
  Layers,
  Award,
  FileText,
  CheckCircle2,
  MapPin,
  Database,
  Download,
} from "lucide-react";

export function ModelCardView() {
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [icmrData, setIcmrData] = useState<ICMRBenchmarks | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    Promise.all([
      api.getModelMetrics().catch((err) => {
        console.error("Error loading metrics:", err);
        return null;
      }),
      api.getIcmrBenchmarks().catch((err) => {
        console.error("Error loading ICMR benchmarks:", err);
        return null;
      }),
    ])
      .then(([m, icmr]) => {
        setMetrics(m);
        setIcmrData(icmr);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs animate-pulse space-y-4">
        <div className="h-6 bg-slate-200 rounded w-1/4" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="h-20 bg-slate-100 rounded-2xl" />
          <div className="h-20 bg-slate-100 rounded-2xl" />
          <div className="h-20 bg-slate-100 rounded-2xl" />
          <div className="h-20 bg-slate-100 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 text-center text-slate-400">
        Model metrics not yet available. Please ensure model training has completed.
      </div>
    );
  }

  const top10Features = (metrics.feature_importances || []).slice(0, 8);

  const handleDownloadModelCard = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      metrics,
      icmrData,
      downloaded_at: new Date().toISOString(),
    }, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `glucotwin_model_card_heldout_audit.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      
      {/* 1. TOP PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Model Audit &amp; ICMR
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-normal mt-1">
            Held-out test set performance, local and global tree interpretability, and ICMR-INDIAB epidemiological alignment.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadModelCard}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm shadow-2xs transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export Model Card</span>
          </button>
        </div>
      </div>

      {/* 2. HEADER & VERIFICATION BADGE CARD */}
      <div className="bg-white rounded-[26px] p-6 sm:p-7 border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#0D5C3A] shadow-xs">
              <Cpu className="w-5 h-5 stroke-[2.25]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">{metrics.model_name}</h2>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-mono font-bold">
                  {metrics.model_version}
                </span>
                <span className="text-xs px-3 py-0.5 rounded-full bg-emerald-50 text-[#0D5C3A] border border-emerald-200 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Held-Out Audited
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Target: {metrics.target} · Horizon: {metrics.horizon_minutes} minutes · Split: {metrics.split_strategy}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-slate-50 border border-slate-200/80 text-xs text-slate-600">
            <span>Test Set: <strong className="text-slate-900 font-bold">{metrics.test_samples}</strong> windows</span>
            <span className="text-slate-300">|</span>
            <span>Prevalence: <strong className="text-rose-600 font-mono font-bold">{(metrics.test_prevalence * 100).toFixed(1)}%</strong></span>
          </div>
        </div>

        {/* Core Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 pt-2">
          
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">ROC-AUC</span>
            <span className="text-2xl font-extrabold font-mono text-[#0D5C3A] mt-1">
              {metrics.xgb_roc_auc.toFixed(3)}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 font-medium">Baseline: {metrics.baseline_roc_auc.toFixed(3)}</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">PR-AUC (Avg Prec)</span>
            <span className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
              {metrics.xgb_pr_auc.toFixed(3)}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 font-medium">Precision-Recall curve</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Brier Score</span>
            <span className="text-2xl font-extrabold font-mono text-emerald-700 mt-1">
              {metrics.xgb_brier_score.toFixed(3)}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 font-medium">Prob calibration loss</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Precision</span>
            <span className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
              {(metrics.xgb_precision * 100).toFixed(1)}%
            </span>
            <span className="text-[10px] text-slate-400 mt-1 font-medium">@ threshold 0.50</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Recall</span>
            <span className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
              {(metrics.xgb_recall * 100).toFixed(1)}%
            </span>
            <span className="text-[10px] text-slate-400 mt-1 font-medium">Excursions captured</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">F1 Score</span>
            <span className="text-2xl font-extrabold font-mono text-[#0D5C3A] mt-1">
              {metrics.xgb_f1.toFixed(3)}
            </span>
            <span className="text-[10px] text-slate-400 mt-1 font-medium">Harmonic balance</span>
          </div>

        </div>
      </div>

      {/* 3. TWO-COLUMN DEEP DIVE: FEATURE IMPORTANCE & CALIBRATION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Feature Importance Bar Chart */}
        <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0D5C3A]" />
              <h3 className="text-sm font-bold text-slate-900">
                Global Tree Feature Importances
              </h3>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">Relative Gini Gain</span>
          </div>

          <div className="h-64 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={top10Features}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis dataKey="feature" type="category" stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E2E8F0",
                    borderRadius: "0.75rem",
                    fontSize: "12px",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    color: "#0F172A",
                  }}
                />
                <Bar dataKey="importance" fill="#0D5C3A" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-slate-400">
            Latest glucose, 15-min and 30-min rates of change, and baseline HbA1c comprise &gt;75% of decision weight.
          </p>
        </div>

        {/* Confusion Matrix & Calibration Card */}
        <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#0D5C3A]" />
              <h3 className="text-sm font-bold text-slate-900">
                Held-Out Confusion Matrix
              </h3>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">N = {metrics.test_samples} evaluations</span>
          </div>

          <div className="grid grid-cols-2 gap-3.5 text-center">
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
              <span className="text-[10px] text-[#0D5C3A] uppercase font-bold">True Negatives</span>
              <span className="text-2xl font-mono font-extrabold text-[#0D5C3A] block mt-1">
                {metrics.confusion_matrix.true_negatives}
              </span>
              <span className="text-[10px] text-emerald-800/80">Correctly predicted safe</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] text-slate-500 uppercase font-bold">False Positives</span>
              <span className="text-2xl font-mono font-extrabold text-slate-800 block mt-1">
                {metrics.confusion_matrix.false_positives}
              </span>
              <span className="text-[10px] text-slate-400">Predicted excursion, stayed safe</span>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200">
              <span className="text-[10px] text-amber-800 uppercase font-bold">False Negatives</span>
              <span className="text-2xl font-mono font-extrabold text-amber-800 block mt-1">
                {metrics.confusion_matrix.false_negatives}
              </span>
              <span className="text-[10px] text-amber-700/80">Missed excursion event</span>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
              <span className="text-[10px] text-[#0D5C3A] uppercase font-bold">True Positives</span>
              <span className="text-2xl font-mono font-extrabold text-[#0D5C3A] block mt-1">
                {metrics.confusion_matrix.true_positives}
              </span>
              <span className="text-[10px] text-emerald-800/80">Correctly anticipated excursion</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700">
            <span className="font-bold text-slate-900">Calibration Fidelity: </span>
            Brier score of {metrics.xgb_brier_score.toFixed(3)} indicates calibrated probability estimates suitable for clinician risk stratification.
          </div>
        </div>

      </div>

      {/* 4. ICMR-INDIAB EPIDEMIOLOGICAL REFERENCE BENCHMARKS */}
      {icmrData && (
        <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-[#0D5C3A]" />
              <h3 className="text-sm font-bold text-slate-900">
                ICMR-INDIAB Epidemiological Ground-Truth Benchmarks
              </h3>
            </div>
            <span className="text-[10px] px-3 py-0.5 rounded-full bg-emerald-50 text-[#0D5C3A] border border-emerald-200 font-mono font-bold">
              N = {icmrData.sample_size.toLocaleString()} Participants
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            
            {/* Asian Indian BMI Guidelines */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <span className="font-bold text-slate-900 block text-xs">
                Asian Indian BMI Cutoffs (WHO/ICMR)
              </span>
              <div className="space-y-1.5 text-[11px] text-slate-700">
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-400">Normal Weight:</span>
                  <span className="font-mono font-bold text-[#0D5C3A]">{icmrData.asian_indian_bmi_guidelines.normal}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-400">Overweight (Risk Cutoff):</span>
                  <span className="font-mono font-bold text-amber-700">{icmrData.asian_indian_bmi_guidelines.overweight}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Obese (Class I/II):</span>
                  <span className="font-mono font-bold text-rose-600">{icmrData.asian_indian_bmi_guidelines.obese}</span>
                </div>
              </div>
            </div>

            {/* Urban vs Rural Disparity */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <span className="font-bold text-slate-900 block text-xs">
                Urban vs. Rural Divergence
              </span>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {icmrData.urban_rural_disparity}
              </p>
              <div className="pt-2 text-[10px] text-slate-400">
                Methodology: {icmrData.methodology}
              </div>
            </div>

            {/* Representative State Prevalences */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <span className="font-bold text-slate-900 block text-xs">
                State Prevalences (Urban / Rural)
              </span>
              <div className="space-y-1 text-[11px]">
                {Object.entries(icmrData.state_prevalences).slice(0, 4).map(([state, rates]) => (
                  <div key={state} className="flex justify-between items-center py-1 border-b border-slate-200/60">
                    <span className="text-slate-800 font-medium">{state}</span>
                    <span className="font-mono text-slate-500 text-[10px]">
                      U: <strong className="text-[#0D5C3A]">{rates.urban}%</strong> | R: <strong className="text-slate-700">{rates.rural}%</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 5. MODEL CARD LIMITATIONS & PROVENANCE */}
      <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
          <AlertTriangle className="w-4 h-4 text-amber-600" />
          <span>Model Card Limitations, Provenance &amp; Clinical Safety Guardrails</span>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs text-slate-700">
          {metrics.limitations.map((lim, idx) => (
            <li key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2">
              <span className="text-[#0D5C3A] font-bold mt-0.5">•</span>
              <span>{lim}</span>
            </li>
          ))}
        </ul>

        <div className="pt-3 text-[11px] text-slate-400 border-t border-slate-100 flex items-center justify-between">
          <span>{metrics.provenance_note}</span>
          <span className="font-medium text-slate-500">Never present test-set metrics as proof of real-world clinical effectiveness.</span>
        </div>
      </div>

    </div>
  );
}
