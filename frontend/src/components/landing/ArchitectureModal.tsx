"use client";

import React, { useEffect } from "react";
import { X, Database, Activity, Cpu, LineChart, ShieldCheck, ArrowRight } from "lucide-react";

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ArchitectureModal({ isOpen, onClose }: ArchitectureModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 sm:p-8">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-200">
          <div>
            <span className="text-xs font-bold text-[#0D826C] uppercase tracking-wider block">
              SYSTEM ARCHITECTURE
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-[#0D1726]">
              GlucoTwin End-to-End Clinical Dataflow
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Architecture Flow Diagram */}
        <div className="space-y-6">
          
          {/* Layer 1: Data Ingestion */}
          <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200">
            <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
              <Database className="w-4 h-4 text-teal-600" />
              <span>Layer 1 — Dual Ingestion Core</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="font-semibold text-slate-800 block">Synthea EHR Relational Ingestion</span>
                <span className="text-slate-500 text-[11px]">
                  Demographics, baseline HbA1c, renal filtration (eGFR), active insulin &amp; OAD prescriptions.
                </span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="font-semibold text-slate-800 block">Dynamic Sensor Streaming Buffer</span>
                <span className="text-slate-500 text-[11px]">
                  5-minute CGM readings (Dexcom format), wearable continuous heart rate, HRV (rMSSD), and step activity.
                </span>
              </div>
            </div>
          </div>

          {/* Layer 2: Digital Twin State Vector */}
          <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200">
            <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
              <Cpu className="w-4 h-4 text-cyan-700" />
              <span>Layer 2 — Synchronized Twin State Engine</span>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs space-y-1">
              <p className="font-semibold text-slate-800">
                Feature Reconciliation &amp; Signal Quality Validation
              </p>
              <p className="text-slate-500 text-[11px]">
                Calculates rolling 15m and 60m glycemic slope (rate of change), metabolic load approximations, and checks sensor freshness (penalizing inputs stale by &gt;15 minutes).
              </p>
            </div>
          </div>

          {/* Layer 3: ML Inference Service */}
          <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200">
            <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
              <LineChart className="w-4 h-4 text-amber-600" />
              <span>Layer 3 — Calibrated Predictive ML</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="font-semibold text-slate-800 block">XGBoost 120-Min Classifier</span>
                <span className="text-slate-500 text-[11px]">
                  Calibrated probability estimation that interstitial glucose will exceed 180 mg/dL within next 120 minutes.
                </span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="font-semibold text-slate-800 block">Explainability &amp; SHAP Drivers</span>
                <span className="text-slate-500 text-[11px]">
                  Ranks feature impact (glycemic velocity, baseline HbA1c, stress metrics) to prevent black-box decisions.
                </span>
              </div>
            </div>
          </div>

          {/* Layer 4: Outcome Audit & UI */}
          <div className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200">
            <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Layer 4 — Clinician Cockpit &amp; Outcome Ledger</span>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs space-y-1">
              <p className="font-semibold text-slate-800">
                Continuous Audit Trail &amp; In Silico Scenario Lab
              </p>
              <p className="text-slate-500 text-[11px]">
                Logs every predicted risk alongside verified ground-truth peak glucose. Provides counterfactual simulation for carbohydrate shifts and exercise.
              </p>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="mt-8 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>All communications use typed JSON schemas via FastAPI and Next.js.</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#0D1726] text-white font-semibold hover:bg-slate-800 transition"
          >
            Close Architecture
          </button>
        </div>

      </div>
    </div>
  );
}
