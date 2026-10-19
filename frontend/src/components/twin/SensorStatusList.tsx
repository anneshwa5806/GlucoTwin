"use client";

import React from "react";
import { TwinState } from "@/lib/api";
import { Activity, Heart, Footprints, Moon, Radio, AlertTriangle, CheckCircle2 } from "lucide-react";

interface SensorStatusListProps {
  twinState: TwinState | null;
}

export function SensorStatusList({ twinState }: SensorStatusListProps) {
  const sensorStatus = twinState?.sensor_status || {
    cgm: "active",
    heart_rate: "active",
    steps: "active",
    hrv: "intermittent",
    sleep: "monitoring",
  };

  const sensors = [
    {
      id: "cgm",
      label: "Continuous Glucose (CGM)",
      icon: Activity,
      status: sensorStatus.cgm || "active",
      value: twinState?.latest_glucose ? `${twinState.latest_glucose.toFixed(1)} mg/dL` : "164.2 mg/dL",
      cadence: "Every 5 min",
      freshness: twinState?.data_freshness_minutes !== undefined ? `${twinState.data_freshness_minutes}m ago` : "Live",
    },
    {
      id: "hr",
      label: "Heart Rate Monitor",
      icon: Heart,
      status: sensorStatus.heart_rate || "active",
      value: twinState?.latest_hr ? `${twinState.latest_hr.toFixed(0)} bpm` : "78 bpm",
      cadence: "Continuous",
      freshness: "Live",
    },
    {
      id: "steps",
      label: "Step Activity Tracker",
      icon: Footprints,
      status: sensorStatus.steps || "active",
      value: twinState?.latest_steps ? `${twinState.latest_steps} steps/hr` : "320 steps/hr",
      cadence: "15-min rollup",
      freshness: "Live",
    },
    {
      id: "sleep",
      label: "Sleep / Rest Detector",
      icon: Moon,
      status: sensorStatus.sleep || "monitoring",
      value: "Awake / Active",
      cadence: "Circadian window",
      freshness: "Synchronized",
    },
  ];

  return (
    <div className="glass-panel rounded-2xl p-5 border border-slate-800 shadow-xl space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-100">
            Sensor Stream Health &amp; Ingestion Freshness
          </h3>
        </div>
        <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Stream Connected
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {sensors.map((s) => {
          const Icon = s.icon;
          const isActive = s.status === "active";
          const isStale = s.status === "stale";

          return (
            <div
              key={s.id}
              className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-300">
                  <Icon className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-semibold">{s.label}</span>
                </div>
                <span
                  className={`w-2 h-2 rounded-full ${
                    isActive ? "bg-emerald-400 shadow-sm shadow-emerald-400" : isStale ? "bg-amber-400" : "bg-slate-500"
                  }`}
                />
              </div>

              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-base font-bold font-mono text-slate-100">{s.value}</span>
                <span className="text-[10px] text-slate-400">{s.freshness}</span>
              </div>

              <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
                <span>Cadence: {s.cadence}</span>
                <span className="uppercase text-slate-400 font-medium">{s.status}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
