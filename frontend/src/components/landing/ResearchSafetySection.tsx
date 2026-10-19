"use client";

import React from "react";
import { ShieldCheck, AlertOctagon, FileCheck, Eye, Lock, Scale } from "lucide-react";

export function ResearchSafetySection() {
  const safetyCards = [
    {
      title: "Synthetic & Licensed Datasets Only",
      icon: Lock,
      tag: "Zero PHI Exposure",
      color: "border-teal-200 bg-teal-50 text-[#0D826C]",
      description:
        "All patient personas, longitudinal EHR histories, and sensor streams utilized in GlucoTwin are generated using open synthetic frameworks (such as Synthea) and simulated Dexcom CGM stream protocols. No real patient data or Protected Health Information (PHI) is ingested, cached, or processed.",
    },
    {
      title: "Cohort-Dependent Model Performance",
      icon: Scale,
      tag: "Validation Bounds",
      color: "border-amber-200 bg-amber-50 text-amber-800",
      description:
        "The XGBoost prediction engine's sensitivity and specificity are intrinsically bound to the training distribution and retrospective validation methodology. Signal anomalies, dropped sensor pings, or out-of-distribution physiological extremes automatically trigger data-quality penalties.",
    },
    {
      title: "Non-Diagnostic Research Disclaimer",
      icon: AlertOctagon,
      tag: "Regulatory Notice",
      color: "border-rose-200 bg-rose-50 text-rose-800",
      description:
        "GlucoTwin is an academic and hackathon proof-of-concept demonstration platform. It has not received FDA clearance, CE mark certification, or clinical trial validation. Predictions and trajectories must never be used for therapeutic dosing, medical triage, or clinical intervention.",
    },
    {
      title: "Algorithmic Transparency & Supervision",
      icon: Eye,
      tag: "Human-in-the-Loop",
      color: "border-indigo-200 bg-indigo-50 text-indigo-800",
      description:
        "To avoid opaque 'black box' automation, every 120-minute hyperglycemic forecast is paired with explainable feature importance drivers and historical outcome audits. The platform is designed solely to augment clinician situational awareness under human oversight.",
    },
  ];

  return (
    <section id="research-safety" className="py-20 bg-white border-b border-[#E2E8F0] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] shadow-2xs mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              RESEARCH ETHICS &amp; GOVERNANCE
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0D1726] tracking-tight">
            Research integrity and clinical safety guardrails.
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600">
            Transparent boundaries governing synthetic data modeling, algorithmic accountability, and regulatory classification.
          </p>
        </div>

        {/* 4 Deep-Dive Safety Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {safetyCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="clinical-card p-6 sm:p-7 bg-[#F5F8FC] hover:bg-white flex flex-col justify-between transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${card.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200">
                      {card.tag}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#0D1726] mb-2.5">
                    {card.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500 font-mono">
                  <span>Audit status: Compliant</span>
                  <span className="text-teal-700 font-semibold">Strict Boundaries</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
