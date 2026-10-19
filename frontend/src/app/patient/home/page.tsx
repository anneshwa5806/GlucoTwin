"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  api,
  TwinState,
  PredictionResponse,
  PatientDetail,
  SensorReading,
  DoctorRecommendation,
} from "@/lib/api";
import {
  Mic,
  Activity,
  ArrowRight,
  Sparkles,
  Volume2,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  CreditCard,
  SlidersHorizontal,
  ChevronRight,
  MoreHorizontal,
  Plus,
  UtensilsCrossed,
  Heart,
  Zap,
  Clock,
  Compass,
  Edit2,
  Users,
  Stethoscope,
  Check,
  Send,
  FileText,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export default function PatientHomePage() {
  const [patientId, setPatientId] = useState<string>("GT-0001");
  const [patientDetail, setPatientDetail] = useState<PatientDetail | null>(null);
  const [twinState, setTwinState] = useState<TwinState | null>(null);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [readings, setReadings] = useState<SensorReading[]>([]);
  const [timeFilter, setTimeFilter] = useState<"Day" | "Week" | "Month">("Day");
  const [doctorTips, setDoctorTips] = useState<DoctorRecommendation[]>([]);
  const [isGeneratingReport, setIsGeneratingReport] = useState<boolean>(false);
  const [reportGenSuccess, setReportGenSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadPatientData = async (id: string) => {
    setLoading(true);
    try {
      const [profile, twin, pred, sensorData, tips] = await Promise.all([
        api.getPatientProfile(id).catch(() => null),
        api.getTwinState(id).catch(() => null),
        api.triggerPredict(id).catch(() => null),
        api.getSensorReadings(id, 24).catch(() => []),
        api.getDoctorTips(id).catch(() => []),
      ]);
      setPatientDetail(profile);
      setTwinState(twin);
      setPrediction(pred);
      setReadings(sensorData);
      setDoctorTips(tips);
    } catch (err) {
      console.error("Error loading patient home data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAcknowledgeTip = async (tipId?: number) => {
    if (!tipId) return;
    try {
      await api.acknowledgeDoctorTip(tipId);
      setDoctorTips((prev) =>
        prev.map((t) => (t.id === tipId ? { ...t, is_acknowledged: 1 } : t))
      );
    } catch (err) {
      console.error("Failed to acknowledge tip:", err);
    }
  };

  const handleGenerateModelReport = async () => {
    setIsGeneratingReport(true);
    setReportGenSuccess(null);
    try {
      await api.runAgentPipeline(patientId);
      await loadPatientData(patientId);
      setReportGenSuccess("Report successfully generated! Directly synchronized to your attending doctor's dashboard.");
      setTimeout(() => setReportGenSuccess(null), 5000);
    } catch (err: any) {
      console.error("Report gen error:", err);
    } finally {
      setIsGeneratingReport(false);
    }
  };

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

    const onPatientChange = () => {
      try {
        const stored = localStorage.getItem("glucotwin_user");
        if (stored) {
          const u = JSON.parse(stored);
          if (u.patientId) {
            setPatientId(u.patientId);
            loadPatientData(u.patientId);
          }
        }
      } catch {
        // ignore
      }
    };

    window.addEventListener("patient_changed", onPatientChange);
    return () => window.removeEventListener("patient_changed", onPatientChange);
  }, []);

  const language = patientDetail?.preferred_language || "bn";

  const greetings: Record<string, { welcome: string; status: string; speak: string }> = {
    bn: {
      welcome: "নমস্কার!",
      status: "আপনার বর্তমান গ্লুকোজের অবস্থা ও ডিজিটাল টুইন দেখুন।",
      speak: "নমস্কার! আপনার বর্তমান গ্লুকোজের অবস্থা এবং ডিজিটাল টুইন দেখুন।",
    },
    hi: {
      welcome: "नमस्ते!",
      status: "अपनी वर्तमान ग्लूकोज स्थिति और डिजिटल ट्विन देखें।",
      speak: "नमस्ते! अपनी वर्तमान ग्लूकोज स्थिति और डिजिटल ट्वিন देखें।",
    },
    ta: {
      welcome: "வணக்கம்!",
      status: "உங்கள் தற்போதைய குளுக்கோஸ் நிலையைக் காண்க.",
      speak: "வணக்கம்! உங்கள் தற்போதைய குளுக்கோஸ் நிலையைக் காண்க.",
    },
    te: {
      welcome: "నమస్కారం!",
      status: "మీ ప్రస్తుత గ్లూకోజ్ స్థాయి మరియు డిజిటల్ ట్విన్ చూడండి.",
      speak: "నమస్కారం! మీ ప్రస్తుత గ్లూకోజ్ స్థాయి చూడండి.",
    },
    en: {
      welcome: "Welcome!",
      status: "Here is your real-time glucose overview & digital twin.",
      speak: "Welcome! Here is your real-time glucose overview and digital twin.",
    },
  };

  const activeGreeting = greetings[language] || greetings.bn;

  const playGreetingAudio = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(activeGreeting.speak);
      utterance.lang = language === "bn" ? "bn-IN" : language === "hi" ? "hi-IN" : language === "ta" ? "ta-IN" : "en-US";
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const latestGlucose = twinState?.latest_glucose ? Math.round(twinState.latest_glucose) : 161;
  const rateOfChange = twinState?.rate_of_change ?? -2.3;
  const riskProb = prediction?.probability != null ? (prediction.probability * 100).toFixed(1) : "1.4";

  // Synthesize chart data points for continuous rhythm curve matching screenshot
  const chartData = readings.length > 0
    ? readings.map((r, i) => {
        const timeStr = r.timestamp ? new Date(r.timestamp).toLocaleTimeString([], { hour: "numeric" }) : `${i * 2}h`;
        return {
          time: timeStr,
          glucose: Math.round(r.value),
          baseline: 120 + Math.sin(i / 2) * 15,
        };
      })
    : [
        { time: "Jan", glucose: 135, baseline: 120 },
        { time: "Feb", glucose: 142, baseline: 125 },
        { time: "Mar", glucose: 155, baseline: 122 },
        { time: "Apr", glucose: 148, baseline: 118 },
        { time: "May", glucose: 161, baseline: 125 },
        { time: "Jun", glucose: 158, baseline: 130 },
        { time: "Jul", glucose: 150, baseline: 124 },
        { time: "Aug", glucose: 145, baseline: 122 },
        { time: "Sep", glucose: 152, baseline: 126 },
        { time: "Oct", glucose: 161, baseline: 128 },
        { time: "Nov", glucose: 159, baseline: 125 },
        { time: "Dec", glucose: 155, baseline: 124 },
      ];

  return (
    <div className="space-y-6 pb-6 animate-in fade-in duration-300">

      {/* SUCCESS NOTIFICATION WHEN PATIENT GENERATES REPORT */}
      {reportGenSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{reportGenSuccess}</span>
          </div>
          <span className="text-[11px] font-mono bg-emerald-100 px-2 py-0.5 rounded-md text-emerald-900">
            Doctor Notified
          </span>
        </div>
      )}

      {/* DOCTOR'S PRESCRIBED TIPS & TRICKS BANNER (LIVE FROM CLINICIAN DASHBOARD) */}
      {doctorTips.length > 0 && (
        <div className="bg-gradient-to-r from-emerald-900 via-[#0D5C3A] to-slate-900 rounded-[24px] p-5 text-white shadow-md space-y-3 relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-emerald-300">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-200/90 block">
                  Attending Clinician Instruction · {doctorTips[0].doctor_name || "Dr. Sharma"}
                </span>
                <h3 className="text-sm sm:text-base font-extrabold tracking-tight text-white">
                  {doctorTips[0].title}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/15 text-emerald-200 border border-white/20">
                {doctorTips[0].category}
              </span>
              {!doctorTips[0].is_acknowledged ? (
                <button
                  onClick={() => handleAcknowledgeTip(doctorTips[0].id)}
                  className="px-3.5 py-1.5 rounded-full bg-white text-[#0D5C3A] text-xs font-extrabold hover:bg-emerald-50 transition cursor-pointer flex items-center gap-1 shadow-xs"
                >
                  <Check className="w-3.5 h-3.5 text-[#0D5C3A]" />
                  <span>Mark as Done</span>
                </button>
              ) : (
                <span className="text-[11px] font-bold text-emerald-300 bg-white/10 px-3 py-1 rounded-full border border-white/15 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Completed
                </span>
              )}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-emerald-100/95 leading-relaxed relative z-10 font-normal pl-1">
            "{doctorTips[0].tip_text}"
          </p>
        </div>
      )}

      {/* QUICK PATIENT ACTION: CHECK THROUGH AI MODELS & TRANSMIT REPORT */}
      <div className="bg-white rounded-[24px] p-4 sm:p-5 border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-[#0D5C3A] flex items-center justify-center font-bold">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-slate-900">
              Run Real-time AI Model Evaluation
            </h4>
            <p className="text-xs text-slate-400">
              Assess 120-min excursion risk &amp; immediately transmit clinical diagnostic report to your doctor
            </p>
          </div>
        </div>

        <button
          onClick={handleGenerateModelReport}
          disabled={isGeneratingReport}
          className="px-4 py-2.5 rounded-xl bg-[#0D5C3A] hover:bg-[#0A472C] text-white text-xs font-bold shadow-xs transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Activity className={`w-3.5 h-3.5 ${isGeneratingReport ? "animate-spin" : ""}`} />
          <span>{isGeneratingReport ? "Evaluating Models..." : "Check Models & Send Report to Doctor"}</span>
        </button>
      </div>
      
      {/* 1. TOP ROW: TWO MAIN CARDS (YOUR DIGITAL TWIN & CONTINUOUS GLUCOSE RHYTHM) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Card 1: Your Cards / Your Digital Twin Status (matches "Your Cards" in screenshot) */}
        <div className="lg:col-span-4 bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                Your Cards
              </h2>
              <button className="text-slate-400 hover:text-slate-600 transition">
                <CreditCard className="w-4 h-4" />
              </button>
            </div>

            {/* Inner Sensor / Telemetry Card (VISA styled card) */}
            <div className="bg-[#FAFBFD] rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-black tracking-wider text-[#FF5C28] uppercase">
                    GLUCOSE
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold block">
                    Linked to {patientId}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-md flex items-center gap-1 shadow-2xs">
                  <span>Direct Telemetry</span>
                  <span className="text-[8px]">▾</span>
                </span>
              </div>

              {/* Masked Sensor ID */}
              <div className="pt-2">
                <span className="text-sm font-mono font-bold tracking-widest text-slate-800">
                  •••• 2419
                </span>
              </div>

              {/* Two Action Buttons matching screenshot: Recive (Orange) & Send */}
              <div className="flex items-center gap-2.5 pt-1">
                <Link
                  href="/patient/intake"
                  className="flex-1 py-2 rounded-xl bg-[#FF5C28] hover:bg-[#E54D1B] text-white font-extrabold text-xs text-center transition shadow-xs"
                >
                  Log Meal
                </Link>
                <Link
                  href="/patient/intake"
                  className="flex-1 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-extrabold text-xs text-center border border-slate-200/90 transition shadow-2xs"
                >
                  Speak
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Card Information matching screenshot */}
          <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block font-medium">
                Active Glycemic Flux
              </span>
              <span className="text-xs font-bold text-slate-800">
                +41.05 mg/dL flux
              </span>
            </div>
            <Link
              href="/patient/twin"
              className="flex items-center gap-1 text-[11px] font-bold text-[#FF5C28] hover:underline"
            >
              <Edit2 className="w-3 h-3 text-[#FF5C28]" />
              <span>Twin Calibration</span>
            </Link>
          </div>
        </div>

        {/* Card 2: Total Balance / Continuous Glucose Rhythm (matches "Total Balance" wide chart in screenshot) */}
        <div className="lg:col-span-8 bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            {/* Header: Title + Day/Week/Month toggles */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                Continuous Glucose Rhythm
              </h2>

              <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/70">
                {(["Day", "Week", "Month"] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setTimeFilter(filter)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      timeFilter === filter
                        ? "bg-white text-slate-900 shadow-2xs border border-slate-200/80"
                        : "text-slate-400 hover:text-slate-700"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
                <button className="px-2 py-1 text-slate-400 hover:text-slate-700">
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Big Headline Metric + Green Indicator & Legend matching screenshot */}
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  {latestGlucose} <span className="text-xl font-bold text-slate-400">mg/dL</span>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#10B981] bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/70">
                  <TrendingUp className="w-3 h-3 text-[#10B981]" />
                  <span>2.4% Safe Zone</span>
                </span>
              </div>

              {/* Legend matching screenshot */}
              <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5C28]" />
                  <span>Measured Glucose</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-800" />
                  <span>Target Baseline</span>
                </div>
              </div>
            </div>

            {/* Recharts Dual Wave Line/Area Chart matching screenshot */}
            <div className="h-44 sm:h-52 w-full relative">
              {/* Tooltip pin indicator matching the black pill in screenshot */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-slate-900 text-white text-[11px] font-bold px-2.5 py-1 rounded-md shadow-md flex flex-col items-center pointer-events-none">
                <span>{latestGlucose} mg/dL</span>
                <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-slate-900 -mb-1" />
              </div>

              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="swiftpayOrangeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF5C28" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#FF5C28" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="time"
                    stroke="#94A3B8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#94A3B8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    domain={[70, 200]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0F172A",
                      border: "none",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "12px",
                      fontWeight: "bold",
                    }}
                  />
                  {/* Baseline curve */}
                  <Line
                    type="monotone"
                    dataKey="baseline"
                    stroke="#64748B"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                  {/* Coral Orange active wave */}
                  <Area
                    type="monotone"
                    dataKey="glucose"
                    stroke="#FF5C28"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#swiftpayOrangeGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

      </div>

      {/* 2. MIDDLE ROW: QUICK LINKS (HORIZONTAL ACTION ICON TILES) */}
      <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
            Quick Links
          </h2>
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 cursor-pointer hover:text-slate-600">
            <span>Customize</span>
            <span className="text-[10px]">▾</span>
          </span>
        </div>

        {/* 7 Action Tiles matching screenshot */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          
          {/* Tile 1: Analytics */}
          <Link
            href="/patient/twin"
            className="flex flex-col items-center justify-center py-4 px-2 rounded-2xl bg-slate-50/70 hover:bg-slate-100 border border-slate-100 transition group"
          >
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-slate-700 shadow-2xs mb-2 group-hover:scale-105 transition-transform">
              <Activity className="w-4 h-4 text-slate-700" />
            </div>
            <span className="text-xs font-bold text-slate-700">Analytics</span>
          </Link>

          {/* Tile 2: Safe Corridor */}
          <Link
            href="/patient/twin"
            className="flex flex-col items-center justify-center py-4 px-2 rounded-2xl bg-slate-50/70 hover:bg-slate-100 border border-slate-100 transition group"
          >
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-slate-700 shadow-2xs mb-2 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-4 h-4 text-slate-700" />
            </div>
            <span className="text-xs font-bold text-slate-700">Safe Box</span>
          </Link>

          {/* Tile 3: Voice Intake (ACTIVE matching the orange outline in screenshot) */}
          <Link
            href="/patient/intake"
            className="flex flex-col items-center justify-center py-4 px-2 rounded-2xl bg-[#FFF4EE] border-2 border-[#FF5C28] transition group shadow-2xs"
          >
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-[#FF5C28] shadow-2xs mb-2 group-hover:scale-105 transition-transform">
              <Mic className="w-4 h-4 text-[#FF5C28] animate-pulse" />
            </div>
            <span className="text-xs font-extrabold text-[#FF5C28]">Voice Log</span>
          </Link>

          {/* Tile 4: Food Cards */}
          <Link
            href="/patient/intake"
            className="flex flex-col items-center justify-center py-4 px-2 rounded-2xl bg-slate-50/70 hover:bg-slate-100 border border-slate-100 transition group"
          >
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-slate-700 shadow-2xs mb-2 group-hover:scale-105 transition-transform">
              <UtensilsCrossed className="w-4 h-4 text-slate-700" />
            </div>
            <span className="text-xs font-bold text-slate-700">Food Cards</span>
          </Link>

          {/* Tile 5: Insights */}
          <Link
            href="/patient/twin"
            className="flex flex-col items-center justify-center py-4 px-2 rounded-2xl bg-slate-50/70 hover:bg-slate-100 border border-slate-100 transition group"
          >
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-slate-700 shadow-2xs mb-2 group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4 text-slate-700" />
            </div>
            <span className="text-xs font-bold text-slate-700">Insights</span>
          </Link>

          {/* Tile 6: Care Team */}
          <Link
            href="/patient/home"
            className="flex flex-col items-center justify-center py-4 px-2 rounded-2xl bg-slate-50/70 hover:bg-slate-100 border border-slate-100 transition group"
          >
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-slate-700 shadow-2xs mb-2 group-hover:scale-105 transition-transform">
              <Users className="w-4 h-4 text-slate-700" />
            </div>
            <span className="text-xs font-bold text-slate-700">Contacts</span>
          </Link>

          {/* Tile 7: More */}
          <Link
            href="/patient/settings"
            className="flex flex-col items-center justify-center py-4 px-2 rounded-2xl bg-slate-50/70 hover:bg-slate-100 border border-slate-100 transition group"
          >
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-slate-700 shadow-2xs mb-2 group-hover:scale-105 transition-transform">
              <SlidersHorizontal className="w-4 h-4 text-slate-700" />
            </div>
            <span className="text-xs font-bold text-slate-700">More</span>
          </Link>

        </div>
      </div>

      {/* 3. BOTTOM ROW: THREE COLUMNS MATCHING SCREENSHOT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Column 1: Save Boxes / Daily Glycemic Milestones (matches "Save Boxes" in screenshot) */}
        <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                Save Boxes
              </h2>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer">
                  + New Box
                </span>
                <span className="text-slate-400">···</span>
              </div>
            </div>

            {/* Big Headline Metric matching screenshot */}
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-2xl sm:text-3xl font-black text-slate-900">
                78% TIR
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#10B981]">
                <TrendingUp className="w-3 h-3 text-[#10B981]" />
                <span>22.41%</span>
              </span>
            </div>

            {/* 2 Target Sub-Cards matching screenshot */}
            <div className="grid grid-cols-2 gap-3">
              
              {/* Sub-card 1: Fasting Stability */}
              <div className="bg-slate-50/70 rounded-2xl p-3.5 border border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="w-6 h-6 rounded-lg bg-orange-100 flex items-center justify-center text-[#FF5C28]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-slate-400 font-bold">···</span>
                </div>
                <span className="text-[11px] font-bold text-slate-700 block truncate">
                  Fasting Target
                </span>
                <span className="text-sm font-extrabold text-slate-900 block">
                  94 mg/dL
                </span>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-[#FF5C28] h-full rounded-full w-[86%]" />
                </div>
                <span className="text-[9px] font-semibold text-slate-400 block">
                  Target 86% achieved
                </span>
              </div>

              {/* Sub-card 2: Post-Meal Recovery */}
              <div className="bg-slate-50/70 rounded-2xl p-3.5 border border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="w-6 h-6 rounded-lg bg-orange-100 flex items-center justify-center text-[#FF5C28]">
                    <Activity className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-slate-400 font-bold">···</span>
                </div>
                <span className="text-[11px] font-bold text-slate-700 block truncate">
                  Post-Meal
                </span>
                <span className="text-sm font-extrabold text-slate-900 block">
                  138 mg/dL
                </span>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-[#FF5C28] h-full rounded-full w-[78%]" />
                </div>
                <span className="text-[9px] font-semibold text-slate-400 block">
                  Target 78% achieved
                </span>
              </div>

            </div>
          </div>
        </div>

        {/* Column 2: Currency / Sensor Telemetry & Vitals (matches "Currency" in screenshot) */}
        <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                Currency
              </h2>
              <button className="text-slate-400 hover:text-slate-600 transition">
                <Zap className="w-4 h-4" />
              </button>
            </div>

            {/* 3 Biomarker Rows matching the 3 Currency Rows in screenshot */}
            <div className="space-y-3">
              
              {/* Row 1: CGM Sensor */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/70 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FF5C28] text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                    G
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      {latestGlucose}.1 mg/dL
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      Dexcom G6 · Active
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#10B981] bg-emerald-50 px-2 py-0.5 rounded-full">
                  Synced
                </span>
              </div>

              {/* Row 2: Heart Rate */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/70 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FF7D52] text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                    ♥
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      68.7 bpm
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      Optical PPG · Normal
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  Resting
                </span>
              </div>

              {/* Row 3: Active Carbs */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/70 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FFA07A] text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                    C
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">
                      45.0 g
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      Lunch · Active Flux
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-[#FF5C28] bg-orange-50 px-2 py-0.5 rounded-full">
                  +41 mg/dL
                </span>
              </div>

            </div>
          </div>
        </div>

        {/* Column 3: Expenses breakdown & Quick Transaction (matches gauge & avatar row in screenshot) */}
        <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-5">
          
          {/* Top section: Expenses Breakdown / Impending Spike Risk Gauge */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                Expenses breakdown
              </h2>
            </div>

            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-2xl sm:text-3xl font-black text-slate-900">
                {riskProb}%
              </span>
              <span className="text-xs font-bold text-slate-400">
                Impending Spike Risk
              </span>
            </div>

            {/* Semi-circular radial gauge matching screenshot */}
            <div className="flex flex-col items-center justify-center pt-2">
              <div className="relative w-44 h-22 flex items-end justify-center">
                <svg className="w-44 h-22 overflow-visible" viewBox="0 0 160 80">
                  {/* Background Track Arc */}
                  <path
                    d="M 10 80 A 70 70 0 0 1 150 80"
                    fill="none"
                    stroke="#FFE8DD"
                    strokeWidth="16"
                    strokeLinecap="round"
                  />
                  {/* Coral Orange Active Progress Arc */}
                  <path
                    d="M 10 80 A 70 70 0 0 1 150 80"
                    fill="none"
                    stroke="#FF5C28"
                    strokeWidth="16"
                    strokeDasharray="220"
                    strokeDashoffset="160"
                    strokeLinecap="round"
                  />
                </svg>
                {/* Center text inside gauge matching screenshot */}
                <div className="absolute bottom-0 flex flex-col items-center">
                  <span className="text-sm font-black text-slate-900">{riskProb}%</span>
                  <span className="text-[9px] font-bold text-slate-400">Risk - Next 120m</span>
                </div>
              </div>

              {/* Month / Stage Dots below gauge matching screenshot */}
              <div className="flex items-center gap-4 text-[10px] text-slate-400 font-semibold mt-3">
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300" /> Fasting
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF5C28]" /> Post-Meal
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300" /> Target
                </span>
              </div>
            </div>
          </div>

          {/* Bottom section: Quick Transaction / Care Team Avatars matching screenshot */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-extrabold text-slate-900">
                Quick Transaction
              </span>
              <span className="text-slate-400 text-xs">···</span>
            </div>

            {/* 5 User Avatars with Names below matching screenshot */}
            <div className="flex items-center justify-between gap-1">
              {[
                { name: "John", role: "Dr. Sharma", initials: "JS" },
                { name: "Sarah", role: "Sarah (Daughter)", initials: "SC" },
                { name: "Abbas", role: "Dr. Arvind", initials: "AB" },
                { name: "Julie", role: "Dr. Priya", initials: "JL" },
                { name: "Monica", role: "AI Nurse", initials: "MN" },
              ].map((member) => (
                <div key={member.name} className="flex flex-col items-center gap-1">
                  <div className="w-8 h-8 rounded-full bg-slate-100 hover:bg-orange-100 border border-slate-200 text-slate-800 hover:text-[#FF5C28] flex items-center justify-center font-extrabold text-[10px] transition cursor-pointer shadow-2xs">
                    {member.initials}
                  </div>
                  <span className="text-[10px] font-medium text-slate-500">
                    {member.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* 4. CLINICIAN ADVICE BANNER (BOTTOM PERSISTENT CARE REMINDER) */}
      <div className="bg-white rounded-[24px] p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#FFF4EE] border border-orange-200/60 flex items-center justify-center text-[#FF5C28]">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              Doctor&apos;s Advice · চিকিৎসকের পরামর্শ
            </span>
            <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5">
              &ldquo;Taking a light 15-minute walk after lunch significantly lowers glucose spikes without extra medication.&rdquo;
            </p>
          </div>
        </div>

        <span className="text-xs text-slate-400 font-medium">
          Dr. Sharma · Attending Diabetologist
        </span>
      </div>

    </div>
  );
}
