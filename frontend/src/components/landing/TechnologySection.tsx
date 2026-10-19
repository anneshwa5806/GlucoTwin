"use client";

import React from "react";
import { Terminal, Cpu, Database, Code, BarChart2, Zap, Layers } from "lucide-react";

export function TechnologySection() {
  const techStack = [
    {
      name: "Next.js 16",
      category: "Frontend Framework",
      mark: "NXT",
      description: "App Router architecture with Turbopack for ultra-fast rendering of dense clinical dashboards.",
    },
    {
      name: "TypeScript",
      category: "Type Safety",
      mark: "TS",
      description: "Strict end-to-end typed contracts bridging EHR schemas, sensor signals, and inference outputs.",
    },
    {
      name: "FastAPI",
      category: "Backend Engine",
      mark: "API",
      description: "Asynchronous Python web framework delivering high-concurrency sensor streaming and low-latency endpoints.",
    },
    {
      name: "Python 3.11",
      category: "Core Computing",
      mark: "PY",
      description: "Scientific stack for biosignal digital signal processing, rolling feature windows, and physiological modeling.",
    },
    {
      name: "XGBoost",
      category: "Predictive ML",
      mark: "XGB",
      description: "Calibrated gradient boosted decision trees for 120-minute event classification with SHAP feature attributions.",
    },
    {
      name: "SQLite",
      category: "Relational Persistence",
      mark: "SQL",
      description: "Zero-latency transactional database persisting Synthea synthetic EHR tables, replay buffers, and audit trails.",
    },
    {
      name: "Recharts",
      category: "Data Visualization",
      mark: "RC",
      description: "Vector-based SVG visualization engine rendering multi-layer glucose trajectories, corridors, and confidence bands.",
    },
  ];

  return (
    <section id="technology" className="py-20 bg-[#F5F8FC] border-b border-[#E2E8F0] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] shadow-2xs mb-3">
            <Cpu className="w-3.5 h-3.5 text-slate-700" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              TECHNOLOGY STACK
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0D1726] tracking-tight">
            Engineered with modern, type-safe clinical software standards.
          </h2>
          <p className="mt-3 text-base sm:text-lg text-slate-600">
            A cohesive stack pairing low-latency streaming infrastructure with interpretable machine learning.
          </p>
        </div>

        {/* Technology Grid Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {techStack.map((tech, idx) => (
            <div
              key={idx}
              className={`clinical-card p-5 bg-white flex flex-col justify-between ${
                idx === 6 ? "sm:col-span-2 lg:col-span-2" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {tech.mark}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                    {tech.category}
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#0D1726] mb-1.5">
                  {tech.name}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {tech.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Production grade</span>
                <span className="text-teal-600 font-semibold">Active</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
