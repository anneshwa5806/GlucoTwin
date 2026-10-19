"use client";

import React from "react";
import Image from "next/image";
import { Plus, Play, Pause, RotateCcw, FastForward, Bot, CheckCircle2, Clock } from "lucide-react";
import { ReplayStatus } from "@/lib/api";

interface DonezoBottomRowProps {
  replayStatus?: ReplayStatus | null;
  isStreaming?: boolean;
  onStartStream?: () => void;
  onPauseStream?: () => void;
  onResetStream?: () => void;
  onStepStream?: (mins: number) => void;
  onRunPipeline?: () => void;
}

export function DonezoBottomRow({
  replayStatus,
  isStreaming = false,
  onStartStream,
  onPauseStream,
  onResetStream,
  onStepStream,
  onRunPipeline,
}: DonezoBottomRowProps) {
  // Format current replay timestamp as digital clock "09:15:00"
  const currentTimeStr = replayStatus?.current_time
    ? new Date(replayStatus.current_time).toLocaleTimeString([], { hour12: false })
    : "09:15:00";

  const agentsList = [
    {
      name: "DataQualityAgent",
      role: "Continuous Sensor Freshness & Telemetry Check",
      status: "Completed",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
      avatarInitials: "DQ",
      avatarBg: "bg-teal-100 text-teal-800",
    },
    {
      name: "DigitalTwinAgent",
      role: "Metabolic Rate of Change & Compartment Flux",
      status: "Completed",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
      avatarInitials: "DT",
      avatarBg: "bg-indigo-100 text-indigo-800",
    },
    {
      name: "PredictionAgent",
      role: "Calibrated XGBoost 120-Min Excursion Classifier",
      status: "Completed",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
      avatarInitials: "PA",
      avatarBg: "bg-emerald-100 text-emerald-800",
    },
    {
      name: "ClinicalSummaryAgent",
      role: "Multi-Agent Synthesis & Uncertainty Reasoning",
      status: "In Progress",
      badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
      avatarInitials: "CS",
      avatarBg: "bg-amber-100 text-amber-800",
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      
      {/* 1. TEAM COLLABORATION -> AI AGENTS PIPELINE STATUS (5 cols) */}
      <div className="lg:col-span-5 bg-white rounded-[26px] p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">
              AI Agent Pipeline Status
            </h3>
            <p className="text-[11px] text-slate-400">
              Coordinated clinical decision-support agents
            </p>
          </div>

          <button
            onClick={onRunPipeline}
            className="flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Run Pipeline</span>
          </button>
        </div>

        {/* List of 4 agents matching Team Collaboration format */}
        <div className="space-y-2.5">
          {agentsList.map((agent, i) => (
            <div key={i} className="flex items-center justify-between p-1.5 rounded-xl hover:bg-slate-50 transition">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-8 h-8 rounded-full ${agent.avatarBg} flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs`}>
                  {agent.avatarInitials}
                </div>
                <div className="truncate">
                  <h4 className="text-xs font-bold text-slate-800 truncate">
                    {agent.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 truncate">
                    {agent.role}
                  </p>
                </div>
              </div>

              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${agent.badgeColor}`}>
                {agent.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. PROJECT PROGRESS -> GLYCEMIC TARGET GAUGE (4 cols) */}
      <div className="lg:col-span-4 bg-white rounded-[26px] p-5 border border-slate-200/80 shadow-2xs flex flex-col justify-between space-y-3">
        <h3 className="font-bold text-sm text-slate-900">
          Glycemic Target Control
        </h3>

        {/* Semi-circular Progress Donut matching reference '41%' */}
        <div className="relative flex flex-col items-center justify-center pt-2">
          <svg viewBox="0 0 200 110" className="w-48 overflow-visible">
            {/* Background Arc */}
            <path
              d="M 30 95 A 70 70 0 0 1 170 95"
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="20"
              strokeLinecap="round"
            />

            {/* Striped Excursion Segment (Right) */}
            <path
              d="M 125 35 A 70 70 0 0 1 170 95"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="19"
              strokeDasharray="4 4"
            />

            {/* In-Range Deep Green Segment (Left & Center) matching reference */}
            <path
              d="M 30 95 A 70 70 0 0 1 130 38"
              fill="none"
              stroke="#0D5C3A"
              strokeWidth="19"
              strokeLinecap="round"
            />
          </svg>

          {/* Centered Percentage matching reference */}
          <div className="absolute bottom-1 flex flex-col items-center text-center">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
              74%
            </span>
            <span className="text-[10px] font-semibold text-slate-400">
              Time In Range (TIR)
            </span>
          </div>
        </div>

        {/* Legend matching reference: Completed, In Progress, Pending */}
        <div className="flex items-center justify-center gap-4 text-[10px] text-slate-500 font-medium pt-2 border-t border-slate-100">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0D5C3A]" />
            <span>Target (70-140)</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" />
            <span>Elevated</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
            <span>&gt;180 Risk</span>
          </span>
        </div>
      </div>

      {/* 3. TIME TRACKER -> STREAMING TELEMETRY SIMULATOR CLOCK (3 cols) */}
      <div className="lg:col-span-3 rounded-[26px] p-5 text-white shadow-md relative overflow-hidden bg-gradient-to-br from-[#0B3A23] via-[#082B1B] to-[#041B10] flex flex-col justify-between space-y-4">
        {/* Background wavy 3D ribbons texture matching reference image exactly */}
        <div className="absolute inset-0 opacity-45 mix-blend-screen pointer-events-none">
          <Image
            src="/green-ribbons.jpg"
            alt="3D flowing ribbons"
            fill
            className="object-cover"
          />
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <span className="text-xs font-semibold text-emerald-200 tracking-wide">
            Telemetry Replay
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </div>

        {/* Large Digital Clock matching '01:24:08' in reference */}
        <div className="relative z-10 text-center py-2">
          <span className="text-3xl sm:text-4xl font-mono font-extrabold tracking-wider text-white drop-shadow-sm">
            {currentTimeStr}
          </span>
          <span className="block text-[10px] font-bold text-emerald-300/80 uppercase tracking-widest mt-1">
            Replay Clock (T+15m Cadence)
          </span>
        </div>

        {/* Circular Action Buttons matching reference (Pause & Stop round buttons) */}
        <div className="relative z-10 flex items-center justify-center gap-3">
          {/* Pause / Play button */}
          <button
            onClick={isStreaming ? onPauseStream : onStartStream}
            title={isStreaming ? "Pause Simulation" : "Start Simulation"}
            className="w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center hover:scale-105 shadow-md transition cursor-pointer"
          >
            {isStreaming ? (
              <Pause className="w-4 h-4 fill-slate-900" />
            ) : (
              <Play className="w-4 h-4 fill-slate-900 ml-0.5" />
            )}
          </button>

          {/* Reset / Step +15m button */}
          <button
            onClick={() => onStepStream && onStepStream(15)}
            title="Step Telemetry +15m"
            className="w-10 h-10 rounded-full bg-[#EF4444] text-white flex items-center justify-center hover:scale-105 shadow-md transition cursor-pointer"
          >
            <FastForward className="w-4 h-4 fill-white" />
          </button>

          {/* Reset button */}
          <button
            onClick={onResetStream}
            title="Reset to Baseline"
            className="w-9 h-9 rounded-full bg-emerald-900/80 border border-emerald-700/60 text-emerald-200 flex items-center justify-center hover:bg-emerald-800 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

    </div>
  );
}
