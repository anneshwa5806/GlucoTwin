"use client";

import React, { useState, useEffect } from "react";
import { Play, Pause, RotateCcw, FastForward, Activity, Radio, AlertCircle } from "lucide-react";
import { ReplayStatus } from "@/lib/api";

interface ReplayControlsProps {
  status: ReplayStatus | null;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onStep: (mins: number) => void;
  isStreaming: boolean;
  speed: number;
  onSpeedChange: (speed: number) => void;
}

export function ReplayControls({
  status,
  onStart,
  onPause,
  onReset,
  onStep,
  isStreaming,
  speed,
  onSpeedChange,
}: ReplayControlsProps) {
  return (
    <div className="glass-panel rounded-2xl p-4 border border-cyan-900/40 shadow-xl bg-slate-950/70">
      <div className="flex flex-wrap items-center justify-between gap-4">
        
        {/* Left: Replay Status & Stream Position */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-800/60 flex items-center justify-center">
            <Radio className={`w-4 h-4 text-cyan-400 ${isStreaming ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Sensor Stream Simulator
              </span>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                isStreaming
                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/50"
                  : "bg-slate-800 text-slate-400 border-slate-700"
              }`}>
                {isStreaming ? "STREAMING (LIVE)" : "PAUSED"}
              </span>
              <span className="text-[10px] text-amber-400/90 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 hidden md:inline">
                Accelerated Demo Replay
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
              <span>Simulated Time:</span>
              <span className="font-mono text-cyan-300 font-semibold">
                {status?.current_time ? status.current_time.replace("T", " ") : "2026-10-14 12:30:00"}
              </span>
              <span className="text-slate-600">|</span>
              <span>Records: {status?.total_streamed ?? 294}</span>
            </div>
          </div>
        </div>

        {/* Middle: Stream Progress Bar */}
        <div className="flex-1 min-w-[180px] max-w-xs hidden lg:block">
          <div className="flex justify-between text-[11px] text-slate-400 mb-1">
            <span>Stream Progress</span>
            <span className="font-mono font-medium">{status?.progress_percent ?? 51}%</span>
          </div>
          <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full transition-all duration-300 rounded-full"
              style={{ width: `${status?.progress_percent ?? 51}%` }}
            />
          </div>
        </div>

        {/* Right: Simulator Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Speed multiplier selector */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-xs">
            {[1, 5, 15, 30].map((s) => (
              <button
                key={s}
                onClick={() => onSpeedChange(s)}
                className={`px-2 py-1 rounded text-xs font-mono transition cursor-pointer ${
                  speed === s
                    ? "bg-cyan-600 text-white font-bold"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          {/* Step Button (+15 min) */}
          <button
            onClick={() => onStep(15)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition cursor-pointer"
            title="Advance stream by 15 minutes"
          >
            <FastForward className="w-3.5 h-3.5 text-cyan-400" />
            <span>+15m Step</span>
          </button>

          {/* Play / Pause Toggle */}
          {isStreaming ? (
            <button
              onClick={onPause}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/50 text-xs font-semibold shadow-sm transition cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>Pause Replay</span>
            </button>
          ) : (
            <button
              onClick={onStart}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-lg shadow-cyan-600/30 transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start Stream</span>
            </button>
          )}

          {/* Reset Button */}
          <button
            onClick={onReset}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition cursor-pointer"
            title="Reset Stream to Initial Baseline"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
