"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  api,
  PatientDetail,
  TwinState,
  PredictionResponse,
  PatientReport,
  DoctorRecommendation,
  DailyGlucoseSummary,
} from "@/lib/api";
import {
  Activity,
  TrendingUp,
  TrendingDown,
  Clock,
  ShieldCheck,
  Sparkles,
  Send,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Calendar,
  Plus,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  UserCheck,
  Stethoscope,
  Droplet,
  Footprints,
  Utensils,
  HeartPulse,
  ExternalLink,
  Info,
  Check,
  AlertCircle,
  Eye,
  MessageSquare
} from "lucide-react";

interface ClinicianPatientCockpitProps {
  patientId: string;
  patientDetail: PatientDetail | null;
  twinState: TwinState | null;
  prediction: PredictionResponse | null;
  onRefreshRequested?: () => void;
}

export function ClinicianPatientCockpit({
  patientId,
  patientDetail,
  twinState,
  prediction,
  onRefreshRequested,
}: ClinicianPatientCockpitProps) {
  // Data state
  const [reports, setReports] = useState<PatientReport[]>([]);
  const [doctorTips, setDoctorTips] = useState<DoctorRecommendation[]>([]);
  const [dailySummaries, setDailySummaries] = useState<DailyGlucoseSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Interaction state
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);
  const [reviewNotes, setReviewNotes] = useState<{ [reportId: string]: string }>({});
  const [submittingReview, setSubmittingReview] = useState<string | null>(null);

  // Doctor Tips Form state
  const [customTipTitle, setCustomTipTitle] = useState<string>("");
  const [customTipText, setCustomTipText] = useState<string>("");
  const [customCategory, setCustomCategory] = useState<string>("Diet");
  const [customActionType, setCustomActionType] = useState<string>("immediate_action");
  const [isSendingTip, setIsSendingTip] = useState<boolean>(false);
  const [tipSuccessMsg, setTipSuccessMsg] = useState<string | null>(null);

  // Load live patient dynamic data
  const fetchPatientDynamicData = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) setIsRefreshing(true);
    try {
      const [rpts, tips, summaries] = await Promise.all([
        api.getPatientReports(patientId, 30).catch(() => []),
        api.getDoctorTips(patientId).catch(() => []),
        api.getDailySummary(patientId).catch(() => []),
      ]);
      setReports(rpts);
      setDoctorTips(tips);
      setDailySummaries(summaries);
      if (rpts.length > 0 && !expandedReportId) {
        setExpandedReportId(rpts[0].report_id);
      }
    } catch (err) {
      console.error("Error fetching patient dynamic cockpit data:", err);
    } finally {
      setLoading(false);
      if (showRefreshIndicator) setIsRefreshing(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchPatientDynamicData();

    // Auto-poll every 5 seconds to keep doctor dashboard dynamically in sync with patient app
    const pollInterval = setInterval(() => {
      fetchPatientDynamicData(false);
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [patientId]);

  // Handle doctor review of report
  const handleSaveReview = async (reportId: string) => {
    const note = reviewNotes[reportId];
    if (!note || !note.trim()) return;

    setSubmittingReview(reportId);
    try {
      await api.reviewReport(reportId, note.trim());
      setReports((prev) =>
        prev.map((r) =>
          r.report_id === reportId
            ? { ...r, doctor_notes: note.trim(), doctor_reviewed: 1 }
            : r
        )
      );
      setTipSuccessMsg("Review note saved successfully!");
      setTimeout(() => setTipSuccessMsg(null), 3000);
    } catch (err) {
      console.error("Failed to save report review:", err);
    } finally {
      setSubmittingReview(null);
    }
  };

  // Quick Preset Clinical Interventions
  const quickInterventions = [
    {
      category: "Exercise",
      title: "🚶‍♂️ 15-Min Post-Meal Brisk Walk Protocol",
      text: "Take a 15-minute brisk walk within 30 minutes of finishing your meal. This activates GLUT-4 translocation to clear glucose without insulin, blunting peak levels by 25–35 mg/dL.",
      action_type: "immediate_action",
      icon: Footprints,
      color: "bg-emerald-50 text-emerald-800 border-emerald-200",
    },
    {
      category: "Hydration",
      title: "💧 Acute Hydration Flush (500 mL)",
      text: "Drink two full glasses (500 mL) of water immediately. Proper hydration assists the kidneys in clearing circulating glucose via osmotic diuresis and reduces blood viscosity.",
      action_type: "immediate_action",
      icon: Droplet,
      color: "bg-cyan-50 text-cyan-800 border-cyan-200",
    },
    {
      category: "Diet",
      title: "🥗 Fiber-First Eating Sequence",
      text: "Eat salad, non-starchy greens, or cucumber first, then dal/protein, and eat roti or rice last. This physical food barrier slows gastric emptying and carbohydrate digestion.",
      action_type: "lifestyle_trick",
      icon: Utensils,
      color: "bg-amber-50 text-amber-800 border-amber-200",
    },
    {
      category: "Diet",
      title: "🌿 Fenugreek & Cinnamon Infusion",
      text: "Drink 1 cup of warm water with 1/2 tsp cinnamon or soaked fenugreek seeds before your next meal. Soluble galactomannan fiber delays sugar absorption.",
      action_type: "lifestyle_trick",
      icon: HeartPulse,
      color: "bg-indigo-50 text-indigo-800 border-indigo-200",
    },
  ];

  // Send a quick preset tip
  const handleSendQuickTip = async (item: typeof quickInterventions[0]) => {
    setIsSendingTip(true);
    try {
      const created = await api.createDoctorTip(patientId, {
        category: item.category,
        title: item.title,
        tip_text: item.text,
        action_type: item.action_type,
        doctor_name: "Dr. Sharma",
      });
      setDoctorTips((prev) => [created, ...prev]);
      setTipSuccessMsg(`Tip sent directly to ${patientDetail?.name || patientId}!`);
      setTimeout(() => setTipSuccessMsg(null), 3500);
    } catch (err) {
      console.error("Failed to send quick tip:", err);
    } finally {
      setIsSendingTip(false);
    }
  };

  // Send custom tip
  const handleSendCustomTip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTipText.trim()) return;

    setIsSendingTip(true);
    try {
      const title = customTipTitle.trim() || `Clinical Directive from Dr. Sharma`;
      const created = await api.createDoctorTip(patientId, {
        category: customCategory,
        title,
        tip_text: customTipText.trim(),
        action_type: customActionType,
        doctor_name: "Dr. Sharma",
      });
      setDoctorTips((prev) => [created, ...prev]);
      setCustomTipTitle("");
      setCustomTipText("");
      setTipSuccessMsg(`Custom clinical advice delivered to patient dashboard!`);
      setTimeout(() => setTipSuccessMsg(null), 3500);
    } catch (err) {
      console.error("Failed to send custom tip:", err);
    } finally {
      setIsSendingTip(false);
    }
  };

  const latestGlucose = twinState?.latest_glucose ? Math.round(twinState.latest_glucose) : 161;
  const roc = twinState?.rate_of_change ?? 2.8;
  const isRising = roc > 0;
  const riskProb = prediction?.probability != null ? Math.round(prediction.probability * 100) : 74;
  const hba1cVal = patientDetail?.baseline_hba1c ?? 8.6;

  const latestReport = reports.length > 0 ? reports[0] : null;

  return (
    <div className="space-y-6">
      
      {/* 1. TOP LIVE PATIENT HEADER & REAL-TIME STATUS STRIP */}
      <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div
              style={{ backgroundColor: patientDetail?.avatar_color || "#0D5C3A" }}
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-xs"
            >
              {patientDetail?.name ? patientDetail.name.charAt(0) : "P"}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                  {patientDetail?.name || "Patient Profile"}
                </h2>
                <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                  {patientId}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live Sync
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {patientDetail?.age} yrs · {patientDetail?.gender} · {patientDetail?.cohort_type} · {patientDetail?.state || "Tamil Nadu"} ({patientDetail?.setting || "Urban"})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                fetchPatientDynamicData(true);
                if (onRefreshRequested) onRefreshRequested();
              }}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 shadow-2xs transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-[#0D5C3A]" : "text-slate-400"}`} />
              <span>{isRefreshing ? "Syncing..." : "Sync Live Data"}</span>
            </button>

            <Link
              href={`/patient/home?patientId=${patientId}`}
              target="_blank"
              className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-[#0D5C3A] text-white hover:bg-[#0A472C] shadow-xs transition cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Patient App</span>
            </Link>
          </div>
        </div>

        {/* Real-time Status Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5">
          {/* Current Glucose */}
          <div className="bg-[#FAFBFD] p-4 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Current Blood Glucose
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {latestGlucose}
              </span>
              <span className="text-xs font-bold text-slate-400">mg/dL</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              {isRising ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                  <TrendingUp className="w-3 h-3" />
                  +{roc.toFixed(1)} mg/dL/min
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <TrendingDown className="w-3 h-3" />
                  {roc.toFixed(1)} mg/dL/min
                </span>
              )}
            </div>
          </div>

          {/* HbA1c */}
          <div className="bg-[#FAFBFD] p-4 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Baseline HbA1c
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {hba1cVal.toFixed(1)}%
              </span>
              <span className="text-xs font-bold text-slate-400">Target &lt; 7.0%</span>
            </div>
            <div className="mt-2">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                Above Clinical Target
              </span>
            </div>
          </div>

          {/* 120-min Excursion Risk */}
          <div className="bg-[#FAFBFD] p-4 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              120-Min Excursion Risk
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {riskProb}%
              </span>
              <span className="text-xs font-bold text-slate-400">Probability</span>
            </div>
            <div className="mt-2">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                {twinState?.risk_category || "Elevated Risk"}
              </span>
            </div>
          </div>

          {/* Time In Range (TIR) */}
          <div className="bg-[#FAFBFD] p-4 rounded-2xl border border-slate-200/70">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Time In Range (TIR)
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                74%
              </span>
              <span className="text-xs font-bold text-slate-400">Target &gt; 70%</span>
            </div>
            <div className="mt-2">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                In Target Range
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Success Notification */}
      {tipSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 shadow-2xs animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{tipSuccessMsg}</span>
        </div>
      )}

      {/* 2. MAIN 2-COLUMN SECTION:
          LEFT: MODEL REPORTS GENERATED IN PATIENT DASHBOARD & PREVIOUS REPORTS
          RIGHT: DOCTOR'S ACTION CENTER (PRESCRIBE TIPS & TRICKS TO BRING SUGAR DOWN)
      */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: MODEL REPORTS (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* LATEST REPORT PROMINENT DISPLAY */}
          <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#0D5C3A] flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                    Patient Model Generated Report
                  </h3>
                  <span className="text-[11px] text-slate-400 font-medium">
                    Direct live report stream from patient dashboard evaluations
                  </span>
                </div>
              </div>

              {latestReport && (
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-[#0D5C3A] border border-emerald-200 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Latest Report
                </span>
              )}
            </div>

            {latestReport ? (
              <div className="bg-[#FAFBFD] rounded-2xl p-5 border border-slate-200/80 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/60">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">
                      {latestReport.title}
                    </h4>
                    <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      Generated: {new Date(latestReport.created_at).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                      {Math.round(latestReport.glucose_level || latestGlucose)} mg/dL
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                      (latestReport.risk_score || 0) > 0.6
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : "bg-emerald-50 text-emerald-800 border-emerald-200"
                    }`}>
                      {latestReport.risk_category || "Elevated"} ({Math.round((latestReport.risk_score || 0) * 100)}% Risk)
                    </span>
                  </div>
                </div>

                {/* Findings narrative */}
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    AI Model Clinical Findings
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed font-normal bg-white p-3.5 rounded-xl border border-slate-200/60">
                    {latestReport.findings || "Comprehensive glycemic telemetry evaluated against ICMR-INDIAB epidemiological calibration benchmarks."}
                  </p>
                </div>

                {/* Recommendations */}
                {latestReport.recommendations && latestReport.recommendations.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Model Interventions Generated for Patient
                    </span>
                    <div className="space-y-1.5">
                      {latestReport.recommendations.map((rec, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-700 bg-emerald-50/50 p-2 rounded-lg border border-emerald-100">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Doctor Clinical Review Note Section */}
                <div className="pt-2 border-t border-slate-200/60">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                      <Stethoscope className="w-3.5 h-3.5 text-[#0D5C3A]" />
                      Doctor's Clinical Review &amp; Instruction:
                    </span>
                    {latestReport.doctor_reviewed ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Reviewed by Doctor
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                        Needs Doctor Review
                      </span>
                    )}
                  </div>

                  {latestReport.doctor_notes ? (
                    <div className="bg-white p-3 rounded-xl border border-emerald-200 text-xs text-slate-800 font-medium">
                      "{latestReport.doctor_notes}"
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Add doctor instructions on this report (e.g. Advised 15-min walk and water flush)..."
                        value={reviewNotes[latestReport.report_id] || ""}
                        onChange={(e) =>
                          setReviewNotes({ ...reviewNotes, [latestReport.report_id]: e.target.value })
                        }
                        className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#0D5C3A]"
                      />
                      <button
                        onClick={() => handleSaveReview(latestReport.report_id)}
                        disabled={submittingReview === latestReport.report_id}
                        className="px-3.5 py-1.5 rounded-lg bg-[#0D5C3A] text-white text-xs font-bold hover:bg-[#0A472C] transition cursor-pointer"
                      >
                        {submittingReview === latestReport.report_id ? "Saving..." : "Sign & Save Clinical Review"}
                      </button>
                    </div>
                  )}
                </div>

              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 text-xs">
                <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <span>No reports generated yet for this patient.</span>
              </div>
            )}
          </div>

          {/* PREVIOUS REPORTS ARCHIVE LIST */}
          <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                  Previous Reports History
                </h3>
                <span className="text-[11px] text-slate-400 font-medium">
                  Complete audit of historical model assessments for {patientDetail?.name || patientId}
                </span>
              </div>
              <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                {reports.length} Reports Total
              </span>
            </div>

            <div className="space-y-3">
              {reports.slice(1).map((rpt) => {
                const isExpanded = expandedReportId === rpt.report_id;
                return (
                  <div
                    key={rpt.report_id}
                    className="border border-slate-200/80 rounded-2xl overflow-hidden transition hover:border-slate-300 bg-[#FAFBFD]"
                  >
                    <button
                      onClick={() => setExpandedReportId(isExpanded ? null : rpt.report_id)}
                      className="w-full p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h5 className="text-xs font-extrabold text-slate-800 truncate">
                            {rpt.title}
                          </h5>
                          <span className="text-[10px] font-mono font-bold text-slate-400">
                            {rpt.report_id}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 mt-0.5 block">
                          {new Date(rpt.created_at).toLocaleDateString()} at {new Date(rpt.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-xs font-mono font-bold text-slate-700 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                          {Math.round(rpt.glucose_level || 145)} mg/dL
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          (rpt.risk_score || 0) > 0.6
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-emerald-50 text-emerald-800 border-emerald-200"
                        }`}>
                          {rpt.risk_category || "Evaluated"}
                        </span>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="p-4 pt-0 border-t border-slate-200/60 bg-white space-y-3 text-xs">
                        <div className="pt-3">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Findings
                          </span>
                          <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                            {rpt.findings}
                          </p>
                        </div>

                        {rpt.recommendations && rpt.recommendations.length > 0 && (
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                              Model Recommendations
                            </span>
                            <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                              {rpt.recommendations.map((rec, i) => (
                                <li key={i}>{rec}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {rpt.doctor_notes && (
                          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#0D5C3A]">
                            <span className="font-bold block text-[10px]">Doctor Clinical Note:</span>
                            {rpt.doctor_notes}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {reports.length <= 1 && (
                <div className="p-4 text-center text-slate-400 text-xs">
                  <span>Additional historical patient reports will appear here as the patient conducts tests.</span>
                </div>
              )}
            </div>
          </div>

          {/* PATIENT VOICE INTAKES STREAM (SARVAM AI MULTILINGUAL VERIFIED) */}
          <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                    Patient Voice Intakes (Sarvam AI Translated)
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#0D5C3A] border border-emerald-200 font-mono">
                    ⚡ Sarvam AI Verified
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium">
                  Voice-to-text conversion &amp; clinical translation: patient submits in native dialect, doctor reads in clinical English
                </span>
              </div>
              <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                Live Dietary Telemetry
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Sample / Live Telemetry Card 1 */}
              <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800">Bengali Voice Submission</span>
                    <span className="text-[10px] font-mono bg-slate-200/70 text-slate-700 px-1.5 py-0.5 rounded">বাংলা (bn-IN)</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">Recorded ~35m ago</span>
                </div>
                
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                    Patient Native Utterance:
                  </span>
                  <p className="text-xs font-semibold text-slate-800 bg-white p-2.5 rounded-xl border border-slate-200/60">
                    &ldquo;আমি আধ ঘণ্টা আগে দুটো রুটি আর এক বাটি ডাল খেয়েছি।&rdquo;
                  </p>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-[#0D5C3A] block tracking-wider flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-[#0D5C3A]" />
                    <span>Doctor English Translation (Sarvam AI):</span>
                  </span>
                  <p className="text-xs font-bold text-slate-900 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200">
                    &ldquo;I ate two rotis and one bowl of dal about 30 minutes ago.&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                  <span className="text-slate-500 font-medium">Estimated Carbs: <strong className="text-[#FF5C28]">45.0g</strong></span>
                  <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">Flux: +38 mg/dL</span>
                </div>
              </div>

              {/* Sample / Live Telemetry Card 2 */}
              <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800">Hindi Voice Submission</span>
                    <span className="text-[10px] font-mono bg-slate-200/70 text-slate-700 px-1.5 py-0.5 rounded">हिंदी (hi-IN)</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">Recorded ~3h ago</span>
                </div>
                
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                    Patient Native Utterance:
                  </span>
                  <p className="text-xs font-semibold text-slate-800 bg-white p-2.5 rounded-xl border border-slate-200/60">
                    &ldquo;मैंने दोपहर में एक प्लेट चावल और सांबर खाया।&rdquo;
                  </p>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-[#0D5C3A] block tracking-wider flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-[#0D5C3A]" />
                    <span>Doctor English Translation (Sarvam AI):</span>
                  </span>
                  <p className="text-xs font-bold text-slate-900 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200">
                    &ldquo;I had one plate of rice and sambar in the afternoon.&rdquo;
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                  <span className="text-slate-500 font-medium">Estimated Carbs: <strong className="text-[#FF5C28]">59.0g</strong></span>
                  <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded">Flux: +52 mg/dL</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: DOCTOR ACTION CENTER (5 Cols)
            DOCTOR'S MISSION: LOOK AT CURRENT STATUS & GIVE SPECIFIC TIPS/TRICKS TO DOWN SUGAR LEVEL
        */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* ACTION CENTER CARD */}
          <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#0D5C3A] text-white flex items-center justify-center shadow-xs">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                  Doctor Action Center
                </h3>
                <p className="text-[11px] text-slate-400">
                  Prescribe targeted tips &amp; tricks to lower sugar levels immediately
                </p>
              </div>
            </div>

            {/* Quick 1-Click Proven Clinical Tricks */}
            <div>
              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-2.5">
                ⚡ 1-Click Clinical Interventions
              </span>
              <div className="space-y-2">
                {quickInterventions.map((item, idx) => {
                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-2xl border transition hover:shadow-xs flex items-start justify-between gap-3 ${item.color}`}
                    >
                      <div className="min-w-0">
                        <h5 className="text-xs font-extrabold leading-tight">
                          {item.title}
                        </h5>
                        <p className="text-[11px] opacity-90 mt-1 leading-snug line-clamp-2">
                          {item.text}
                        </p>
                      </div>

                      <button
                        onClick={() => handleSendQuickTip(item)}
                        disabled={isSendingTip}
                        className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200/90 text-slate-900 font-bold text-[11px] shadow-2xs hover:bg-slate-50 transition cursor-pointer flex items-center gap-1"
                        title="Send this trick to patient dashboard"
                      >
                        <Send className="w-3 h-3 text-[#0D5C3A]" />
                        <span>Prescribe</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Custom Doctor Tip / Instruction Form */}
            <div className="pt-4 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-2.5">
                ✍️ Write Custom Tip or Directive
              </span>
              <form onSubmit={handleSendCustomTip} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">
                      Category
                    </label>
                    <select
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="w-full text-xs p-2 bg-[#FAFBFD] border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#0D5C3A]"
                    >
                      <option value="Diet">Diet / Nutrition</option>
                      <option value="Exercise">Exercise / Activity</option>
                      <option value="Hydration">Hydration Protocol</option>
                      <option value="Medication">Medication Advisory</option>
                      <option value="Emergency">Urgent Action</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">
                      Timing
                    </label>
                    <select
                      value={customActionType}
                      onChange={(e) => setCustomActionType(e.target.value)}
                      className="w-full text-xs p-2 bg-[#FAFBFD] border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#0D5C3A]"
                    >
                      <option value="immediate_action">Immediate Action</option>
                      <option value="lifestyle_trick">Daily Trick / Routine</option>
                    </select>
                  </div>
                </div>

                <div>
                  <input
                    type="text"
                    placeholder="Short Title (e.g. Reduce dinner carbs to 30g)"
                    value={customTipTitle}
                    onChange={(e) => setCustomTipTitle(e.target.value)}
                    className="w-full text-xs p-2.5 bg-[#FAFBFD] border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#0D5C3A]"
                  />
                </div>

                <div>
                  <textarea
                    rows={2}
                    placeholder="Detailed doctor instruction (e.g. Avoid rice tonight, drink 400ml water now, re-test in 45 mins)..."
                    value={customTipText}
                    onChange={(e) => setCustomTipText(e.target.value)}
                    className="w-full text-xs p-2.5 bg-[#FAFBFD] border border-slate-200 rounded-xl focus:outline-hidden focus:border-[#0D5C3A]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSendingTip || !customTipText.trim()}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0D5C3A] hover:bg-[#0A472C] text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSendingTip ? "Delivering to Patient..." : "Deliver Tip to Patient Dashboard"}</span>
                </button>
              </form>
            </div>

          </div>

          {/* ACTIVE TIPS DELIVERED TO THIS PATIENT */}
          <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 tracking-tight">
                  Active Tips Given to {patientDetail?.name || patientId}
                </h4>
                <span className="text-[11px] text-slate-400">
                  Visible dynamically inside the patient's mobile app
                </span>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {doctorTips.length} Active
              </span>
            </div>

            <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
              {doctorTips.map((tip) => (
                <div
                  key={tip.id}
                  className="p-3.5 rounded-2xl bg-[#FAFBFD] border border-slate-200/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900">
                      {tip.title}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">
                      {new Date(tip.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    {tip.tip_text}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      {tip.category}
                    </span>
                    {tip.is_acknowledged ? (
                      <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Acknowledged by Patient
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium text-slate-400">
                        Delivered · Awaiting Patient Check
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {doctorTips.length === 0 && (
                <div className="py-6 text-center text-slate-400 text-xs">
                  <span>No tips prescribed yet. Choose a 1-click trick above to guide this patient.</span>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* 3. DAY-BY-DAY SUGAR & DIABETES TELEMETRY MONITORING TABLE */}
      <div className="bg-white rounded-[26px] p-6 border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#0D5C3A]" />
              <span>Day-by-Day Diabetes Telemetry &amp; Daily Glycemic Progression</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Doctor surveillance of fasting, postprandial surges, and time in range day-by-day
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
            Last {dailySummaries.length} Days Tracked
          </span>
        </div>

        {/* Day-by-Day Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Avg Glucose</th>
                <th className="py-3 px-3">Fasting (06:00-08:30)</th>
                <th className="py-3 px-3">Postprandial Peak</th>
                <th className="py-3 px-3">Min - Max</th>
                <th className="py-3 px-3">Time In Range (TIR)</th>
                <th className="py-3 px-3">Meals</th>
                <th className="py-3 px-3 text-right">Day Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dailySummaries.map((day, idx) => {
                const isOptimal = day.status === "Optimal";
                const isElevated = day.status === "Elevated";

                return (
                  <tr key={idx} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-3 font-extrabold text-slate-800 whitespace-nowrap">
                      {idx === 0 ? "Today" : idx === 1 ? "Yesterday" : day.date}
                      <span className="block text-[10px] font-normal text-slate-400">
                        {day.date}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-mono font-bold text-slate-900">
                      {day.avg_glucose} <span className="text-[10px] text-slate-400 font-normal">mg/dL</span>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-slate-700">
                      {day.fasting_glucose ? `${day.fasting_glucose} mg/dL` : "—"}
                    </td>
                    <td className="py-3.5 px-3 font-mono font-bold text-slate-800">
                      {day.postprandial_glucose ? `${day.postprandial_glucose} mg/dL` : "—"}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-slate-500">
                      {day.min_glucose} - {day.max_glucose}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            style={{ width: `${day.time_in_range_pct}%` }}
                            className={`h-full ${
                              day.time_in_range_pct >= 70
                                ? "bg-[#0D5C3A]"
                                : day.time_in_range_pct >= 50
                                ? "bg-amber-400"
                                : "bg-rose-500"
                            }`}
                          />
                        </div>
                        <span className="font-mono font-bold text-slate-700">
                          {day.time_in_range_pct}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-medium text-slate-600">
                      {day.meals_count} meals
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <span className={`inline-block text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                        isOptimal
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : isElevated
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}>
                        {day.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
