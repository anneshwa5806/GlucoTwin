"use client";

import React from "react";
import {
  Layers,
  TrendingUp,
  RefreshCw,
  LineChart,
  History,
  FlaskConical,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";

export function CapabilitiesSection() {
  const capabilities = [
    {
      title: "Unified Clinical & Sensor Data",
      icon: Layers,
      tag: "Dual Ingestion",
      color: "border-teal-200 bg-teal-50/50 text-[#0D826C]",
      description:
        "Seamlessly fuses longitudinal EHR records (baseline HbA1c, renal eGFR, cardiac diagnoses, medications) with dynamic 5-minute CGM readings and wearable telemetry into a unified clinical canvas.",
      metrics: "Synthea standard EHR + Dexcom CGM format",
    },
    {
      title: "Glucose Event Forecasting",
      icon: TrendingUp,
      tag: "120-Min Target",
      color: "border-amber-200 bg-amber-50/50 text-amber-700",
      description:
        "Projects the quantitative probability of interstitial glucose breaching 180 mg/dL within the next 120 minutes, allowing clinicians to intervene well before acute symptoms emerge.",
      metrics: "Predicts >180 mg/dL critical boundary",
    },
    {
      title: "Continuously Updated Twin State",
      icon: RefreshCw,
      tag: "5-Min Cadence",
      color: "border-cyan-200 bg-cyan-50/50 text-cyan-800",
      description:
        "Maintains a stateful physiological twin that updates on every sensor packet—monitoring rolling 15m and 60m glycemic slope, autonomic stress indicators, and data freshness health.",
      metrics: "State reconciliation with staleness checks",
    },
    {
      title: "Live Time-Series Visualization",
      icon: LineChart,
      tag: "Confidence Cone",
      color: "border-blue-200 bg-blue-50/50 text-blue-700",
      description:
        "High-density clinical charts rendering continuous observed CGM streams, forward-looking projected means, 80% confidence interval corridors, and clinical target reference bands.",
      metrics: "Target zone (70–140) & Critical line (180)",
    },
    {
      title: "Prediction History & Feedback",
      icon: History,
      tag: "Auditable Ledger",
      color: "border-emerald-200 bg-emerald-50/50 text-emerald-700",
      description:
        "Maintains an immutable historical log of every machine learning inference, auditing predicted probabilities against verified ground-truth patient peak glucose outcomes.",
      metrics: "Continuous calibration & model drift audit",
    },
    {
      title: "Hypothetical Scenario Comparison",
      icon: FlaskConical,
      tag: "In Silico Lab",
      color: "border-purple-200 bg-purple-50/50 text-purple-700",
      description:
        "Empowers clinicians to simulate 'what-if' physiological scenarios in silico—testing the glycemic impact of meal carbohydrate load adjustments, physical exercise, or missed medications.",
      metrics: "Interactive counterfactual simulation",
    },
  ];

  return (
    <section id="capabilities" className="py-20 bg-[#F5F8FC] border-b border-[#E2E8F0] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] shadow-2xs mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#17BFA0]" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                PLATFORM CAPABILITIES
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0D1726] tracking-tight">
              Engineered for proactive glycemic decision support.
            </h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600">
              Six core technological pillars delivering high-confidence clinical intelligence without algorithmic obscurity.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D826C] hover:text-[#0D1726] transition group"
          >
            <span>Explore all clinical capabilities</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        {/* 6 Capabilities Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="clinical-card p-6 sm:p-7 flex flex-col justify-between group hover:border-[#17BFA0]/40"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${item.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#0D1726] mb-2.5 group-hover:text-[#0D826C] transition-colors">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono">
                  <span>{item.metrics}</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
