"use client";

import React from "react";
import { PatientDetail } from "@/lib/api";
import { User, Activity, AlertCircle, Pill, FileSpreadsheet, ShieldCheck } from "lucide-react";

interface PatientSummaryProps {
  patient: PatientDetail | null;
  isLoading: boolean;
}

export function PatientSummary({ patient, isLoading }: PatientSummaryProps) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs animate-pulse space-y-4">
        <div className="h-6 bg-slate-200 rounded w-1/3 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="h-16 bg-slate-100 rounded-2xl" />
          <div className="h-16 bg-slate-100 rounded-2xl" />
          <div className="h-16 bg-slate-100 rounded-2xl" />
          <div className="h-16 bg-slate-100 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 text-center text-slate-400">
        No patient data loaded. Select a patient cohort to begin.
      </div>
    );
  }

  const diagnoses = patient.clinical_records.filter((r) => r.category === "diagnosis");
  const medications = patient.clinical_records.filter((r) => r.category === "medication");
  const labs = patient.clinical_records.filter((r) => r.category === "lab");

  return (
    <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs space-y-5">
      
      {/* Top Banner: Patient ID & Clinical Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3.5">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-white text-base shadow-sm"
            style={{ backgroundColor: patient.avatar_color || "#0D5C3A" }}
          >
            {patient.id.replace("GT-", "")}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                {patient.name}
              </h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-mono font-bold">
                {patient.id}
              </span>
              <span className="text-xs px-3 py-0.5 rounded-full bg-emerald-50 text-[#0D5C3A] border border-emerald-200 font-bold">
                Active Cohort
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-2">
              <span>{patient.age} yrs · {patient.gender} · {patient.cohort_type}</span>
              <span className="text-slate-300">·</span>
              <span className="text-emerald-700 font-bold">
                Lang: {patient.preferred_language === "bn" ? "বাংলা (Bengali)" : patient.preferred_language === "hi" ? "हिन्दी (Hindi)" : patient.preferred_language === "ta" ? "தமிழ் (Tamil)" : patient.preferred_language === "te" ? "తెలుగు (Telugu)" : patient.preferred_language || "English"}
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-600 font-medium">
                ICMR: {patient.state || "Tamil Nadu"} ({patient.setting || "Urban"})
              </span>
            </p>
          </div>
        </div>

        {/* Clinical Baseline Metric Chips */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Baseline HbA1c</span>
            <span className={`text-sm font-extrabold font-mono mt-0.5 ${patient.baseline_hba1c && patient.baseline_hba1c > 8.0 ? 'text-rose-600' : 'text-slate-800'}`}>
              {patient.baseline_hba1c ? `${patient.baseline_hba1c}%` : "Not recorded"}
            </span>
          </div>

          <div className="px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">eGFR</span>
            <span className="text-sm font-extrabold font-mono text-slate-800 mt-0.5">
              {patient.baseline_egfr ? `${patient.baseline_egfr} mL/min` : "Not recorded"}
            </span>
          </div>

          <div className="px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Baseline BMI</span>
            <span className="text-sm font-extrabold font-mono text-slate-800 mt-0.5">
              {patient.baseline_bmi ? `${patient.baseline_bmi} kg/m²` : "Not recorded"}
            </span>
          </div>
        </div>
      </div>

      {/* Patient Clinical Profile & EHR Context */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Active Diagnoses */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/60 space-y-2.5">
          <div className="flex items-center gap-2 text-slate-800 font-bold">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <span>Documented Diagnoses ({diagnoses.length})</span>
          </div>
          <div className="space-y-1.5">
            {diagnoses.length === 0 ? (
              <span className="text-slate-400 italic">No formal diagnoses recorded</span>
            ) : (
              diagnoses.map((d) => (
                <div key={d.id || d.name} className="flex items-center justify-between text-slate-700 bg-white px-3 py-2 rounded-xl border border-slate-200/60 shadow-2xs">
                  <span className="font-bold text-slate-800">{d.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">{d.notes}</span>
                    <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-mono font-bold">
                      {d.value}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Current Medications */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/60 space-y-2.5">
          <div className="flex items-center gap-2 text-slate-800 font-bold">
            <Pill className="w-4 h-4 text-[#0D5C3A]" />
            <span>Active Medications ({medications.length})</span>
          </div>
          <div className="space-y-1.5">
            {medications.length === 0 ? (
              <span className="text-slate-400 italic">No medications documented</span>
            ) : (
              medications.map((m) => (
                <div key={m.id || m.name} className="flex items-center justify-between text-slate-700 bg-white px-3 py-2 rounded-xl border border-slate-200/60 shadow-2xs">
                  <div>
                    <span className="font-bold text-[#0D5C3A]">{m.name}</span>
                    <span className="text-[11px] text-slate-400 ml-2">{m.value} ({m.unit})</span>
                  </div>
                  <span className="text-[11px] text-slate-400 italic">{m.notes}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Clinical Provenance Footer */}
      <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-100">
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Synthea longitudinal clinical record linked to simulated glucoregulatory time-series.</span>
        </span>
        <span>Explicit missing value handling active (no unmeasured labs imputed).</span>
      </div>

    </div>
  );
}
