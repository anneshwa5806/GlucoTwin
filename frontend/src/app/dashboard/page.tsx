"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  api,
  PatientSummary as IPatientSummary,
  PatientDetail,
  TwinState,
  SensorReading,
  PredictionResponse,
  PredictionRecord,
  ReplayStatus,
} from "@/lib/api";
import { DonezoSidebar } from "@/components/donezo/DonezoSidebar";
import { DonezoTopBar } from "@/components/donezo/DonezoTopBar";
import { DonezoStatCards } from "@/components/donezo/DonezoStatCards";
import { DonezoMiddleRow } from "@/components/donezo/DonezoMiddleRow";
import { DonezoBottomRow } from "@/components/donezo/DonezoBottomRow";
import { PatientSummary } from "@/components/patient/PatientSummary";
import { ScenarioLab } from "@/components/scenarios/ScenarioLab";
import { ModelCardView } from "@/components/model/ModelCardView";
import { VoiceIntakeExperience } from "@/components/voice/VoiceIntakeExperience";
import { AgentPipelinePanel } from "@/components/agents/AgentPipelinePanel";
import { ClinicianPatientCockpit } from "@/components/clinician/ClinicianPatientCockpit";
import { Plus, Download, AlertCircle, RefreshCw, Sparkles, ShieldAlert } from "lucide-react";

export default function ClinicianDashboard() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<{ name?: string; email?: string; role?: string } | null>(null);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  // Tabs & Patient Selection
  const [currentTab, setCurrentTab] = useState<"dashboard" | "scenarios" | "model">("dashboard");
  const [selectedPatientId, setSelectedPatientId] = useState<string>("GT-0001");
  const [patients, setPatients] = useState<IPatientSummary[]>([]);
  const [patientDetail, setPatientDetail] = useState<PatientDetail | null>(null);
  const [twinState, setTwinState] = useState<TwinState | null>(null);
  const [readings, setReadings] = useState<SensorReading[]>([]);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [predictionsHistory, setPredictionsHistory] = useState<PredictionRecord[]>([]);
  const [replayStatus, setReplayStatus] = useState<ReplayStatus | null>(null);

  // Status & Telemetry
  const [loading, setLoading] = useState<boolean>(true);
  const [predicting, setPredicting] = useState<boolean>(false);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [streamSpeed, setStreamSpeed] = useState<number>(5);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [predictionNotification, setPredictionNotification] = useState<string | null>(null);

  const streamIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Strict Access Control: Patients are strictly blocked from Doctor Dashboard
  useEffect(() => {
    try {
      const stored = localStorage.getItem("glucotwin_user");
      if (stored) {
        const u = JSON.parse(stored);
        const isPatient = u.role === "Patient" || u.role?.toLowerCase() === "patient" || (u.patientId && u.role !== "Attending Clinician" && u.role !== "Doctor" && u.role !== "Clinician");
        if (isPatient) {
          setIsAuthorized(false);
          router.replace("/patient/home");
          return;
        }
        setCurrentUser(u);
        setIsAuthorized(true);
      } else {
        // If not logged in as a clinician, prompt for clinician login
        setIsAuthorized(false);
        router.replace("/login?error=clinician_required");
      }
    } catch {
      setIsAuthorized(false);
      router.replace("/login");
    }
  }, [router]);

  const handleLogout = () => {
    try {
      localStorage.removeItem("glucotwin_user");
    } catch {
      // ignore
    }
    router.push("/login");
  };

  // 2. Initial Load: Fetch patient list from live FastAPI backend
  useEffect(() => {
    api.getPatients()
      .then((data) => {
        setPatients(data);
        setBackendOnline(true);
        if (data.length > 0 && !selectedPatientId) {
          setSelectedPatientId(data[0].id);
        }
      })
      .catch((err) => {
        console.error("Backend connection failed:", err);
        setBackendOnline(false);
        setErrorMsg("Unable to connect to the GlucoTwin backend service (http://127.0.0.1:8000). Please verify backend is running.");
      });
  }, []);

  // 3. Load dynamic patient data from backend
  const refreshPatientData = async (id: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [profile, twin, sensorData, predResp, predHist, rStatus] = await Promise.all([
        api.getPatientProfile(id),
        api.getTwinState(id),
        api.getSensorReadings(id, 200),
        api.triggerPredict(id),
        api.getPredictions(id, 25),
        api.getReplayStatus(id),
      ]);

      setPatientDetail(profile);
      setTwinState(twin);
      setReadings(sensorData);
      setPrediction(predResp);
      setPredictionsHistory(predHist);
      setReplayStatus(rStatus);
      setIsStreaming(rStatus.is_active);
      setBackendOnline(true);
    } catch (err: any) {
      console.error("Failed to load patient data:", err);
      setErrorMsg(err.message || "Failed to load patient twin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedPatientId) {
      refreshPatientData(selectedPatientId);
    }
  }, [selectedPatientId]);

  // 4. Live Sensor Replay Streaming Ticker
  useEffect(() => {
    if (isStreaming) {
      const intervalMs = Math.max(800, Math.floor(3000 / streamSpeed));
      streamIntervalRef.current = setInterval(async () => {
        try {
          const stepRes = await api.stepReplay(selectedPatientId, 15);
          setTwinState(stepRes.twin_state);

          const [sensorData, predHist, rStatus, predResp] = await Promise.all([
            api.getSensorReadings(selectedPatientId, 200),
            api.getPredictions(selectedPatientId, 25),
            api.getReplayStatus(selectedPatientId),
            api.triggerPredict(selectedPatientId),
          ]);
          setReadings(sensorData);
          setPredictionsHistory(predHist);
          setReplayStatus(rStatus);
          setPrediction(predResp);
        } catch (err) {
          console.error("Stream tick error:", err);
          setIsStreaming(false);
        }
      }, intervalMs);
    } else {
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
        streamIntervalRef.current = null;
      }
    }

    return () => {
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
      }
    };
  }, [isStreaming, streamSpeed, selectedPatientId]);

  // Stream controls
  const handleStartStream = async () => {
    try {
      await api.startReplay(selectedPatientId, 15);
      setIsStreaming(true);
    } catch (err) {
      console.error("Start replay error:", err);
    }
  };

  const handlePauseStream = async () => {
    try {
      await api.pauseReplay(selectedPatientId);
      setIsStreaming(false);
    } catch (err) {
      console.error("Pause replay error:", err);
    }
  };

  const handleResetStream = async () => {
    try {
      setIsStreaming(false);
      await api.resetReplay(selectedPatientId);
      await refreshPatientData(selectedPatientId);
    } catch (err) {
      console.error("Reset replay error:", err);
    }
  };

  const handleStepStream = async (mins: number) => {
    try {
      await api.stepReplay(selectedPatientId, mins);
      const [twin, sensorData, predHist, rStatus, predResp] = await Promise.all([
        api.getTwinState(selectedPatientId),
        api.getSensorReadings(selectedPatientId, 200),
        api.getPredictions(selectedPatientId, 25),
        api.getReplayStatus(selectedPatientId),
        api.triggerPredict(selectedPatientId),
      ]);
      setTwinState(twin);
      setReadings(sensorData);
      setPredictionsHistory(predHist);
      setReplayStatus(rStatus);
      setPrediction(predResp);
    } catch (err) {
      console.error("Step stream error:", err);
    }
  };

  // Trigger Prediction
  const handleTriggerPredict = async () => {
    setPredicting(true);
    try {
      const pred = await api.triggerPredict(selectedPatientId);
      setPrediction(pred);
      const hist = await api.getPredictions(selectedPatientId, 25);
      setPredictionsHistory(hist);
      setPredictionNotification(`XGBoost Risk calculated: ${Math.round((pred.probability || 0) * 100)}% excursion probability.`);
      setTimeout(() => setPredictionNotification(null), 4000);
    } catch (err: any) {
      console.error("Predict error:", err);
    } finally {
      setPredicting(false);
    }
  };

  // Export Twin State
  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      patient: patientDetail,
      twin_state: twinState,
      prediction,
      exported_at: new Date().toISOString(),
    }, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `glucotwin_${selectedPatientId}_telemetry.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Filter clinical records by category
  const diagnoses = patientDetail?.clinical_records?.filter((r) => r.category === "diagnosis") || [];
  const medications = patientDetail?.clinical_records?.filter((r) => r.category === "medication") || [];
  const recentLabs = patientDetail?.clinical_records?.filter((r) => r.category === "lab" || r.category === "vital") || [];

  if (isAuthorized === false) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-white text-center">
        <div className="max-w-md space-y-4">
          <div className="w-16 h-16 rounded-full bg-rose-500/20 text-rose-400 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">Doctor Portal Restricted</h2>
          <p className="text-slate-400 text-sm">
            This dashboard is strictly reserved for attending clinicians. Patients are not permitted to access doctor dashboards. Redirecting you to the patient portal...
          </p>
        </div>
      </div>
    );
  }

  if (isAuthorized === null) {
    return (
      <div className="h-screen w-screen bg-[#F4F5F7] flex items-center justify-center">
        <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold">
          <div className="w-4 h-4 border-2 border-[#0D5C3A] border-t-transparent rounded-full animate-spin" />
          <span>Verifying clinician credentials...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-[#F4F5F7] text-slate-800 flex overflow-hidden font-sans select-none">
      
      {/* 1. LEFT SIDEBAR (Donezo Style: GlucoTwin Logo, Menu, General, Mobile Promo Card) */}
      <DonezoSidebar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        patientCount={patients.length}
        onLogout={handleLogout}
      />

      {/* 2. MAIN COCKPIT VIEWPORT */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        
        {/* TOP BAR: Search Pill (⌘F), Patient Dropdown, Mail, Bell, Profile */}
        <DonezoTopBar
          patients={patients}
          selectedPatientId={selectedPatientId}
          onPatientChange={setSelectedPatientId}
          currentUser={currentUser}
        />

        {/* WORKSPACE AREA (Scrollable) */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-6">
          
          {/* Notifications / Alerts */}
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between shadow-2xs">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{errorMsg}</span>
              </div>
              <button
                onClick={() => refreshPatientData(selectedPatientId)}
                className="flex items-center gap-1 px-3 py-1 bg-rose-100 hover:bg-rose-200 rounded-lg text-rose-800 font-medium transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {predictionNotification && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 shadow-2xs animate-in fade-in">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-medium">{predictionNotification}</span>
            </div>
          )}

          {/* TAB 1: DONEZO-STYLE DASHBOARD */}
          {currentTab === "dashboard" && (
            <div className="space-y-6 select-text">
              
              {/* DASHBOARD HEADER: Title, Subtitle, + Add Project Pill, Import Data Pill */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                    Dashboard
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400 font-normal mt-1">
                    Continuous predictive digital twin telemetry, patient excursion risk &amp; multi-agent clinical co-pilot.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {/* Primary Dark Green Button matching "+ Add Project" */}
                  <button
                    onClick={handleTriggerPredict}
                    disabled={predicting}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D5C3A] hover:bg-[#09452b] text-white font-bold text-xs sm:text-sm shadow-md transition transform active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{predicting ? "Predicting..." : "Run AI Prediction"}</span>
                  </button>

                  {/* Outline Pill Button matching "Import Data" */}
                  <button
                    onClick={handleExportData}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm shadow-2xs transition cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-slate-500" />
                    <span>Export Twin State</span>
                  </button>
                </div>
              </div>

              {/* ROW 1: 4 STAT CARDS (Signature Solid Dark Green + 3 White Cards) */}
              <DonezoStatCards
                currentGlucose={twinState?.latest_glucose}
                rateOfChange={twinState?.rate_of_change}
                excursionRisk={prediction?.probability}
                timeInRange={74}
                heartRate={twinState?.latest_hr}
              />

              {/* DYNAMIC CLINICIAN PATIENT COCKPIT:
                  - Real-time patient current status monitoring
                  - Live model reports directly seen by doctor + previous reports history
                  - Doctor action center: 1-click & custom clinical tips/tricks to down sugar level
                  - Day-by-day sugar & diabetes progression telemetry table
              */}
              <ClinicianPatientCockpit
                patientId={selectedPatientId}
                patientDetail={patientDetail}
                twinState={twinState}
                prediction={prediction}
                onRefreshRequested={() => refreshPatientData(selectedPatientId)}
              />

              {/* ROW 2: MIDDLE ROW (Project Analytics, Reminders, Project Patients) */}
              <DonezoMiddleRow
                patients={patients}
                selectedPatientId={selectedPatientId}
                onPatientChange={setSelectedPatientId}
                onLaunchVoiceIntake={() => router.push(`/patient/home?patientId=${selectedPatientId}`)}
              />

              {/* ROW 3: BOTTOM ROW (Team Collaboration, Project Progress, Time Tracker Clock) */}
              <DonezoBottomRow
                replayStatus={replayStatus}
                isStreaming={isStreaming}
                onStartStream={handleStartStream}
                onPauseStream={handlePauseStream}
                onResetStream={handleResetStream}
                onStepStream={handleStepStream}
                onRunPipeline={async () => {
                  try {
                    setPredicting(true);
                    await api.runAgentPipeline(selectedPatientId);
                    setPredictionNotification("6 AI Agents executed for " + (patientDetail?.name || selectedPatientId) + ". View results in Patient AI Co-Pilot.");
                    setTimeout(() => setPredictionNotification(null), 4000);
                  } catch (e: any) {
                    setErrorMsg("Agent run error: " + e.message);
                  } finally {
                    setPredicting(false);
                  }
                }}
              />

            </div>
          )}

          {/* TAB 2: WHAT-IF SCENARIO LAB */}
          {currentTab === "scenarios" && (
            <div className="space-y-6 select-text animate-in fade-in">
              <ScenarioLab patientId={selectedPatientId} />
            </div>
          )}

          {/* TAB 3: MODEL AUDIT & EXPLANATION */}
          {currentTab === "model" && (
            <div className="space-y-6 select-text animate-in fade-in">
              <ModelCardView />
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
