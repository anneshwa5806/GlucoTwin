"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  MoreHorizontal,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Crosshair,
  Search,
  Activity,
  Layers,
  Sparkles,
  Sliders,
  TrendingUp,
} from "lucide-react";
import { SensorReading, ForecastPoint, TopFeature, ReplayStatus } from "@/lib/api";
import { GlucoseTrendChart } from "@/components/charts/GlucoseTrendChart";
import { ReplayControls } from "@/components/simulator/ReplayControls";
import { TopDriversPanel } from "@/components/twin/TopDriversPanel";

interface AnatomicalTwinViewerProps {
  patientName?: string;
  readings?: SensorReading[];
  forecast?: ForecastPoint[];
  topFeatures?: TopFeature[];
  replayStatus?: ReplayStatus | null;
  onStartStream?: () => void;
  onPauseStream?: () => void;
  onResetStream?: () => void;
  onStepStream?: (mins: number) => void;
  isStreaming?: boolean;
  streamSpeed?: number;
  onSpeedChange?: (speed: number) => void;
}

export function AnatomicalTwinViewer({
  patientName = "Patient",
  readings = [],
  forecast = [],
  topFeatures = [],
  replayStatus = null,
  onStartStream,
  onPauseStream,
  onResetStream,
  onStepStream,
  isStreaming = false,
  streamSpeed = 5,
  onSpeedChange,
}: AnatomicalTwinViewerProps) {
  // Toggle between 'Body View' and 'Data View' (matching top right toggle in reference image)
  const [viewMode, setViewMode] = useState<"body" | "data">("body");
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [rotationAngle, setRotationAngle] = useState<number>(0);

  const handleZoomIn = () => setZoomLevel((z) => Math.min(z + 0.15, 1.45));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(z - 0.15, 0.85));
  const handleRotate = () => setRotationAngle((r) => (r + 45) % 360);
  const handleReset = () => {
    setZoomLevel(1);
    setRotationAngle(0);
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between relative overflow-hidden w-full h-full min-h-[640px] lg:min-h-0">
      
      {/* TOP HEADER: 'Data Info' + 'Patient's Overview' + Toggle [Body View | Data View] */}
      <div className="flex flex-wrap items-center justify-between gap-4 z-20 shrink-0 mb-2">
        <div>
          <span className="text-xs font-semibold text-slate-400 block tracking-wide">
            Data Info
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5">
            Patient&apos;s Overview
          </h2>
        </div>

        {/* View Mode Toggle Pill (Matching reference button group) */}
        <div className="flex items-center p-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setViewMode("body")}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full transition cursor-pointer ${
              viewMode === "body"
                ? "bg-white text-slate-900 shadow-xs font-bold"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-teal-600" />
            <span>Body View</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("data")}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full transition cursor-pointer ${
              viewMode === "data"
                ? "bg-white text-slate-900 shadow-xs font-bold"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
            <span>Data View</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: 3D ANATOMICAL TWIN BODY VIEW WITH ORGANS & CALLOUT CARDS */}
      {viewMode === "body" && (
        <div className="relative flex-1 w-full h-full flex items-center justify-center py-2 my-1 overflow-hidden min-h-[500px]">
          
          {/* Subtle Hospital Grid Background */}
          <div
            className="absolute inset-0 pointer-events-none opacity-50"
            style={{
              backgroundImage:
                "linear-gradient(to right, #EEF2F6 1px, transparent 1px), linear-gradient(to bottom, #EEF2F6 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />

          {/* Centered Translucent 3D Digital Twin Anatomical Model */}
          <div
            className="relative w-full h-full max-w-[700px] min-h-[500px] lg:min-h-[580px] xl:min-h-[640px] mx-auto flex items-center justify-center transition-transform duration-300"
            style={{
              transform: `scale(${zoomLevel}) rotate(${rotationAngle}deg)`,
            }}
          >
            <Image
              src="/digital-twin-body.jpg"
              alt="Medical Digital Twin 3D Anatomical Human Model"
              fill
              priority
              className="object-contain select-none pointer-events-none mix-blend-multiply drop-shadow-none"
            />

            {/* Glowing Anatomical Pulses */}
            <div className="absolute top-[38%] left-[49.5%] w-12 h-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500/20 animate-ping pointer-events-none" />
            <div className="absolute top-[16%] left-[49.5%] w-12 h-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/25 animate-pulse pointer-events-none" />
          </div>

          {/* ========================================================
              DIAGNOSTIC CALLOUT CARDS (Matching Reference Layout Exactly)
             ======================================================== */}

          {/* CALLOUT 1: BRAIN / TOP RIGHT (Increased Blood Pressure / Dizziness) */}
          <div className="absolute top-8 right-2 sm:right-6 lg:right-10 z-20 max-w-[230px] sm:max-w-[270px]">
            {/* SVG Connector Line to Brain */}
            <svg
              className="absolute -left-16 sm:-left-24 top-6 w-16 sm:w-24 h-16 pointer-events-none overflow-visible hidden md:block"
            >
              <circle cx="0" cy="8" r="4.5" fill="#F43F5E" />
              <circle cx="0" cy="8" r="8" fill="#F43F5E" opacity="0.25" />
              <polyline
                points="0,8 30,-4 80,18"
                fill="none"
                stroke="#F43F5E"
                strokeWidth="1.75"
              />
            </svg>

            <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-lg border-b-2 border-b-[#F43F5E] space-y-1.5 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-800">
                  Increased Blood Pressure
                </h4>
                <button className="text-slate-400 hover:text-slate-600" aria-label="Menu">
                  <MoreHorizontal className="w-3 h-3" />
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Patient mentions feeling lightheaded and occasionally dizzy, especially when standing up quickly.
              </p>
            </div>
          </div>

          {/* CALLOUT 2: HEART / MIDDLE LEFT (Chest Pain or Shortness of Breath) */}
          <div className="absolute top-[38%] left-2 sm:left-4 lg:left-8 z-20 max-w-[230px] sm:max-w-[270px]">
            {/* SVG Connector Line to Heart */}
            <svg
              className="absolute -right-16 sm:-right-24 top-6 w-16 sm:w-24 h-16 pointer-events-none overflow-visible hidden md:block"
            >
              <polyline
                points="0,18 45,8 85,-6"
                fill="none"
                stroke="#F43F5E"
                strokeWidth="1.75"
              />
              <circle cx="85" cy="-6" r="4.5" fill="#F43F5E" />
              <circle cx="85" cy="-6" r="8" fill="#F43F5E" opacity="0.25" />
            </svg>

            <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-lg border-b-2 border-b-[#F43F5E] space-y-1.5 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-800">
                  Chest Pain or Shortness of Breath
                </h4>
                <button className="text-slate-400 hover:text-slate-600" aria-label="Menu">
                  <MoreHorizontal className="w-3 h-3" />
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Patient reports experiencing chest pain, especially during physical activity, and has noticed difficulty breathing during exertion.
              </p>
            </div>
          </div>

          {/* CALLOUT 3: EXTREMITIES / BOTTOM RIGHT (Swelling in the Legs or Hands) */}
          <div className="absolute bottom-12 right-2 sm:right-6 lg:right-12 z-20 max-w-[230px] sm:max-w-[270px]">
            {/* SVG Connector Line to Lower Torso / Extremities */}
            <svg
              className="absolute -left-16 sm:-left-24 top-8 w-16 sm:w-24 h-16 pointer-events-none overflow-visible hidden md:block"
            >
              <circle cx="0" cy="30" r="4.5" fill="#F43F5E" />
              <circle cx="0" cy="30" r="8" fill="#F43F5E" opacity="0.25" />
              <polyline
                points="0,30 35,0 80,18"
                fill="none"
                stroke="#F43F5E"
                strokeWidth="1.75"
              />
            </svg>

            <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-lg border-b-2 border-b-[#F43F5E] space-y-1.5 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-800">
                  Swelling in the Legs or Hands
                </h4>
                <button className="text-slate-400 hover:text-slate-600" aria-label="Menu">
                  <MoreHorizontal className="w-3 h-3" />
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Patient reports experiencing swelling in the legs and ankles, especially by the end of the day.
              </p>
            </div>
          </div>

          {/* FLOATING DARK 3D CONTROLS TOOLBAR (Matching reference bottom pill) */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-4 py-2 rounded-full bg-[#0D1726] text-white shadow-xl border border-slate-700/60">
            <button
              onClick={handleReset}
              title="Focus Target"
              className="p-1 hover:text-teal-400 transition cursor-pointer"
            >
              <Crosshair className="w-4 h-4" />
            </button>
            <span className="w-px h-3 bg-slate-700" />
            <button
              onClick={handleZoomOut}
              title="Zoom Out"
              className="p-1 hover:text-teal-400 transition cursor-pointer text-sm font-bold"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleRotate}
              title="Rotate 360"
              className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800 hover:bg-slate-700 text-xs font-bold transition cursor-pointer text-teal-300"
            >
              <RotateCw className="w-3 h-3" />
              <span>360</span>
            </button>
            <button
              onClick={handleZoomIn}
              title="Zoom In"
              className="p-1 hover:text-teal-400 transition cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <span className="w-px h-3 bg-slate-700" />
            <button
              onClick={handleReset}
              title="Reset View"
              className="p-1 hover:text-teal-400 transition cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

      {/* VIEW 2: DATA & TRAJECTORY VIEW (120-Min Forecast Cone + Replay Simulator) */}
      {viewMode === "data" && (
        <div className="flex-1 space-y-6 pt-4 animate-in fade-in">
          
          {/* Simulator Replay Bar */}
          {replayStatus && (
            <ReplayControls
              status={replayStatus}
              onStart={onStartStream || (() => {})}
              onPause={onPauseStream || (() => {})}
              onReset={onResetStream || (() => {})}
              onStep={onStepStream || (() => {})}
              isStreaming={isStreaming}
              speed={streamSpeed}
              onSpeedChange={onSpeedChange || (() => {})}
            />
          )}

          {/* 120-Minute Trajectory Cone Chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl text-white">
            <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-800 mb-3 gap-2">
              <div>
                <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                  <span>CGM Telemetry &amp; 120-Minute Forward Cone</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 uppercase font-mono">
                    &gt;180 mg/dL Threshold
                  </span>
                </h4>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-cyan-400">
                  <span className="w-2.5 h-0.5 bg-cyan-400 inline-block" />
                  Observed
                </span>
                <span className="flex items-center gap-1 text-amber-400">
                  <span className="w-2.5 h-0.5 border-t border-dashed border-amber-400 inline-block" />
                  Forecast
                </span>
                <span className="flex items-center gap-1 text-rose-400">
                  <span className="w-2.5 h-0.5 border-t border-dotted border-rose-400 inline-block" />
                  Boundary (180)
                </span>
              </div>
            </div>

            <GlucoseTrendChart
              readings={readings}
              forecast={forecast}
              currentTimestamp={replayStatus?.current_time || ""}
            />
          </div>

          {/* Top SHAP Drivers */}
          <TopDriversPanel topFeatures={topFeatures} isLoading={false} />
        </div>
      )}

    </div>
  );
}
