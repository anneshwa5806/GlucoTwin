"use client";

import React from "react";
import { Database, Activity, Cpu, LineChart, ArrowRight, Check } from "lucide-react";

export function HowItWorksSection() {
  const steps = [
    {
      step: "01",
      title: "Historical EHR Ingestion",
      tag: "Baseline Clinical Context",
      icon: Database,
      summary:
        "Ingests longitudinal EHR data including baseline HbA1c, renal filtration (eGFR), cardiovascular comorbidities, and prescribed pharmacotherapy.",
      details: [
        "Synthea FHIR/relational baseline",
        "Laboratory ranges & organ status",
        "Active medication dosage profile",
      ],
    },
    {
      step: "02",
      title: "Dynamic Sensor Stream",
      tag: "5-Min Telemetry Ingestion",
      icon: Activity,
      summary:
        "Streams continuous glucose monitoring (CGM) signals synchronized with wearable biometrics: continuous heart rate, heart-rate variability, and step activity.",
      details: [
        "5-minute continuous CGM readings",
        "Wearable autonomic stress metrics",
        "Physical exertion & sleep telemetry",
      ],
    },
    {
      step: "03",
      title: "Patient-Specific Twin",
      tag: "Synchronized State Vector",
      icon: Cpu,
      summary:
        "Continuously computes real-time physiological dynamics: rolling glycemic rate of change, insulin sensitivity proxies, and sensor freshness validation.",
      details: [
        "Rolling 15m & 60m velocity vectors",
        "Autonomous data-quality screening",
        "Physiological state reconciliation",
      ],
    },
    {
      step: "04",
      title: "Forecast & Feedback",
      tag: "120-Min Risk & Audit",
      icon: LineChart,
      summary:
        "Evaluates calibrated XGBoost models predicting probability of glucose > 180 mg/dL over a 120-minute horizon, paired with SHAP explainability and audit tracking.",
      details: [
        "Calibrated 120-min risk probability",
        "Top SHAP feature drivers",
        "Persistent ground-truth outcome ledger",
      ],
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-white border-b border-[#E2E8F0] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#17BFA0]/10 border border-[#17BFA0]/30 shadow-2xs mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#17BFA0]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#0D826C]">
              END-TO-END PIPELINE
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0D1726] tracking-tight">
            How GlucoTwin works.
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600">
            A four-stage closed-loop data architecture transforming static medical records and high-frequency sensor streams into actionable clinical foresight.
          </p>
        </div>

        {/* 4 Steps Flow */}
        <div className="relative">
          
          {/* Desktop Connecting Line */}
          <div className="hidden lg:block absolute top-20 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-slate-200 via-[#17BFA0]/50 to-slate-200 -z-0" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={index}
                  className="clinical-card p-6 bg-[#F5F8FC] hover:bg-white flex flex-col justify-between transition-all"
                >
                  <div>
                    {/* Step Number & Icon Node */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-white border border-[#E2E8F0] shadow-xs flex items-center justify-center text-[#17BFA0] group-hover:border-[#17BFA0] transition">
                        <Icon className="w-6 h-6 text-[#17BFA0]" />
                      </div>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-500">
                        STAGE {step.step}
                      </span>
                    </div>

                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D826C] block mb-1">
                      {step.tag}
                    </span>

                    <h3 className="text-base font-bold text-[#0D1726] mb-2.5">
                      {step.title}
                    </h3>

                    <p className="text-xs text-slate-600 leading-relaxed mb-4">
                      {step.summary}
                    </p>
                  </div>

                  {/* Bullet points */}
                  <div className="pt-4 border-t border-slate-200/80 space-y-1.5">
                    {step.details.map((detail, dIdx) => (
                      <div key={dIdx} className="flex items-center gap-2 text-[11px] text-slate-600">
                        <Check className="w-3 h-3 text-[#17BFA0] shrink-0" />
                        <span>{detail}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Pipeline Summary Bar */}
        <div className="mt-12 text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-3 px-5 py-2.5 rounded-full bg-[#F5F8FC] border border-[#E2E8F0] text-xs text-slate-600 font-medium">
            <span className="text-slate-900 font-semibold">Continuous Pipeline:</span>
            <span>Synthea EHR</span>
            <span className="text-slate-400">→</span>
            <span>Streaming Biosensors</span>
            <span className="text-slate-400">→</span>
            <span className="text-[#0D826C] font-semibold">State Reconciliation</span>
            <span className="text-slate-400">→</span>
            <span className="text-amber-700 font-semibold">XGBoost 120m Prediction</span>
          </div>
        </div>

      </div>
    </section>
  );
}
