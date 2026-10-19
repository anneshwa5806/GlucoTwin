"use client";

import React, { useState, useEffect } from "react";
import { api, PatientDetail } from "@/lib/api";
import { PatientSummary } from "@/components/patient/PatientSummary";
import {
  Users,
  FileText,
  Download,
  RefreshCw,
  ShieldCheck,
  Activity,
  Heart,
  Pill,
  Stethoscope,
  Clock,
  CheckCircle2,
} from "lucide-react";

export default function PatientEHRPage() {
  const [patientId, setPatientId] = useState<string>("GT-0001");
  const [patientDetail, setPatientDetail] = useState<PatientDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("glucotwin_user");
      if (stored) {
        const u = JSON.parse(stored);
        if (u.patientId) {
          setPatientId(u.patientId);
          loadPatientData(u.patientId);
          return;
        }
      }
    } catch {
      // ignore
    }

    loadPatientData("GT-0001");
  }, []);

  const loadPatientData = async (id: string) => {
    setLoading(true);
    try {
      const data = await api.getPatientProfile(id);
      setPatientDetail(data);
    } catch (err) {
      console.error("Failed to load patient EHR:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(
        JSON.stringify(
          {
            patient: patientDetail,
            exported_at: new Date().toISOString(),
          },
          null,
          2
        )
      );
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `glucotwin_ehr_${patientId}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const diagnoses =
    patientDetail?.clinical_records?.filter((r) => r.category === "diagnosis") || [];
  const medications =
    patientDetail?.clinical_records?.filter((r) => r.category === "medication") || [];
  const recentLabs =
    patientDetail?.clinical_records?.filter(
      (r) => r.category === "lab" || r.category === "vital"
    ) || [];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-[28px] p-6 shadow-2xs">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#0D5C3A]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified Synthea Longitudinal Health Record · স্বাস্থ্য প্রোফাইল</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Patients &amp; EHR Records
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-normal">
            আপনার সম্পূর্ণ স্বাস্থ্য ইতিহাস, ডায়াবেটিক ও কার্ডিয়াক ডায়াগনসিস, এবং বর্তমান প্রেসক্রিপশন।
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadPatientData(patientId)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs shadow-2xs transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleExportData}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D5C3A] hover:bg-[#09452b] text-white font-bold text-xs shadow-md transition transform active:scale-95 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export My EHR</span>
          </button>
        </div>
      </div>

      {/* Patient Demographic Profile Summary Card */}
      <PatientSummary patient={patientDetail} isLoading={loading} />

      {/* Grid of Clinical EHR Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Diagnoses Card */}
        <div className="bg-white border border-slate-200/80 rounded-[26px] p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#0D5C3A] flex items-center justify-center">
                <Heart className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">
                Diagnoses &amp; Comorbidities
              </h4>
            </div>
            <span className="text-xs text-[#0D5C3A] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-bold">
              {diagnoses.length} active
            </span>
          </div>

          <div className="space-y-2.5">
            {diagnoses.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                No chronic diagnoses recorded.
              </div>
            ) : (
              diagnoses.map((diag, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs space-y-1"
                >
                  <span className="font-extrabold text-slate-900 block">
                    {diag.name}
                  </span>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>ICD-10 Categorized</span>
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Documented
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Active Medications Card */}
        <div className="bg-white border border-slate-200/80 rounded-[26px] p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Pill className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">
                Active Medications
              </h4>
            </div>
            <span className="text-xs text-[#0D5C3A] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-bold">
              {medications.length} active
            </span>
          </div>

          <div className="space-y-2.5">
            {medications.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                No active medications listed.
              </div>
            ) : (
              medications.map((med, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs space-y-1"
                >
                  <span className="font-extrabold text-[#0D5C3A] block">
                    {med.name}
                  </span>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Dosage: {med.value} {med.unit || ""}</span>
                    <span className="text-slate-400 font-medium">Daily</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Longitudinal Labs & Vitals Card */}
        <div className="bg-white border border-slate-200/80 rounded-[26px] p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">
                Labs &amp; Clinical Vitals
              </h4>
            </div>
            <span className="text-xs text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 font-bold">
              {recentLabs.length} records
            </span>
          </div>

          <div className="space-y-2.5">
            {recentLabs.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                No laboratory vitals recorded.
              </div>
            ) : (
              recentLabs.map((lab, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs flex justify-between items-center"
                >
                  <div>
                    <span className="font-extrabold text-slate-900 block">
                      {lab.name}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {lab.recorded_at
                        ? new Date(lab.recorded_at).toLocaleDateString()
                        : "Recent"}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-amber-700 bg-amber-50/80 px-2.5 py-1 rounded-lg border border-amber-200/60">
                    {lab.value} {lab.unit || ""}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
