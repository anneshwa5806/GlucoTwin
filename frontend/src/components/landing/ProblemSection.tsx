"use client";

import React from "react";
import { FileText, Radio, Hourglass, ArrowRight, AlertCircle, RefreshCw } from "lucide-react";

export function ProblemSection() {
  const problems = [
    {
      step: "01",
      icon: FileText,
      iconColor: "text-slate-700 bg-slate-100 border-slate-200",
      tag: "Lagging Retrospective EHR",
      title: "Historical records alone cannot represent changing physiology.",
      description:
        "Static laboratory values like HbA1c measured every 90 days obscure intra-day glycemic volatility, acute postprandial spikes, and nocturnal excursions. A patient with an acceptable HbA1c can still suffer severe undetected daily glycemic swings.",
      impact: "Clinical chart lacks intra-day physiological resolution",
    },
    {
      step: "02",
      icon: Radio,
      iconColor: "text-amber-700 bg-amber-50 border-amber-200",
      tag: "Isolated Sensor Telemetry",
      title: "Sensor readings alone lack full clinical context.",
      description:
        "An isolated continuous glucose monitor reading of 165 mg/dL carries vastly different physiological consequences for an elderly patient with diabetic nephropathy (eGFR < 45) versus a newly diagnosed patient under active physical exertion.",
      impact: "CGM alerts lack organ reserve & medication baseline",
    },
    {
      step: "03",
      icon: Hourglass,
      iconColor: "text-rose-700 bg-rose-50 border-rose-200",
      tag: "Stale Point-in-Time Models",
      title: "Static predictions do not demonstrate an evolving patient state.",
      description:
        "Standard risk calculators provide a single static probability score. They cannot recalculate when lunch carbohydrates are consumed, heart-rate variability signals acute stress, or insulin-on-board metabolizes.",
      impact: "Fails to project forward trajectory before breach occurs",
    },
  ];

  return (
    <section id="product" className="py-20 bg-[#F5F8FC] border-b border-[#E2E8F0] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] shadow-2xs mb-3">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              THE CLINICAL CHALLENGE
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0D1726] tracking-tight">
            Why isolated health data fails to anticipate glycemic crises.
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600">
            Clinicians are forced to navigate between long-delayed EHR chart reviews and raw, uncontextualized sensor telemetry. Neither provides forward-looking situational awareness.
          </p>
        </div>

        {/* 3 Information Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {problems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="clinical-card p-6 sm:p-7 flex flex-col justify-between relative group hover:border-[#CBD5E1]"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-xs font-mono font-bold text-slate-400">
                      {item.step}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                      {item.tag}
                    </span>
                  </div>

                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-5 border ${item.iconColor}`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#0D1726] mb-3 leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span>{item.impact}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Synthesis Callout Banner */}
        <div className="mt-10 rounded-2xl bg-[#0D1726] p-6 sm:p-7 text-white flex flex-col md:flex-row items-center justify-between gap-6 border border-[#1E2D44] shadow-md">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#17BFA0]/20 border border-[#17BFA0]/40 flex items-center justify-center text-[#17BFA0] shrink-0 mt-0.5">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">
                The GlucoTwin Paradigm: Unified Digital Twin Synthesis
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
                By maintaining a synchronized physiological state vector combining EHR baseline context (eGFR, HbA1c, meds) with streaming 5-minute CGM and wearable telemetry, GlucoTwin calculates forward risk before glucose exceeds critical thresholds.
              </p>
            </div>
          </div>

          <a
            href="#how-it-works"
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#17BFA0] text-[#0D1726] font-bold text-xs hover:bg-[#13A88C] transition shadow-xs"
          >
            <span>See the Architecture</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </section>
  );
}
