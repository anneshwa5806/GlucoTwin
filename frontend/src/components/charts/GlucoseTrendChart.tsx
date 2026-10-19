"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  CartesianGrid,
} from "recharts";
import { SensorReading, ForecastPoint } from "@/lib/api";
import { formatTime } from "@/lib/utils";
import { Activity, Eye, Zap, Layers } from "lucide-react";

interface GlucoseTrendChartProps {
  readings: SensorReading[];
  forecast: ForecastPoint[];
  currentTimestamp: string;
}

export function GlucoseTrendChart({
  readings,
  forecast,
  currentTimestamp,
}: GlucoseTrendChartProps) {
  const [viewHours, setViewHours] = useState<number>(6);
  const [showForecast, setShowForecast] = useState<boolean>(true);

  // Filter CGM readings for time-series
  const cgmReadings = readings.filter((r) => r.signal_type === "cgm");
  
  // Cut according to viewHours
  const recentCgm = cgmReadings.slice(-Math.min(cgmReadings.length, viewHours * 12));

  // Merge observed readings with forward forecast points
  const chartData: any[] = recentCgm.map((r) => ({
    timeStr: r.timestamp,
    displayTime: formatTime(r.timestamp),
    observedGlucose: r.value,
    projectedGlucose: null,
    ciLower: null,
    ciUpper: null,
    isForecast: false,
  }));

  if (showForecast && forecast && forecast.length > 0) {
    // Bridge the gap from latest observed point to first forecast point
    if (chartData.length > 0) {
      const lastPoint = chartData[chartData.length - 1];
      lastPoint.projectedGlucose = lastPoint.observedGlucose;
      lastPoint.ciLower = lastPoint.observedGlucose;
      lastPoint.ciUpper = lastPoint.observedGlucose;
    }

    forecast.forEach((f) => {
      chartData.push({
        timeStr: f.timestamp,
        displayTime: formatTime(f.timestamp),
        observedGlucose: null,
        projectedGlucose: f.projected_glucose,
        ciLower: f.ci_lower,
        ciUpper: f.ci_upper,
        ciBand: [f.ci_lower, f.ci_upper],
        isForecast: true,
      });
    });
  }

  // Custom chart tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900/95 border border-slate-700/80 rounded-xl p-3 shadow-xl backdrop-blur-md text-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400 font-mono text-[11px] pb-1 border-b border-slate-800">
            <span>{data.displayTime}</span>
            <span className={data.isForecast ? "text-cyan-400 font-semibold" : "text-slate-300"}>
              {data.isForecast ? "120-Min Forecast" : "Observed CGM"}
            </span>
          </div>

          {data.observedGlucose !== null && (
            <div className="flex items-center justify-between gap-4 pt-1">
              <span className="text-slate-300">Observed:</span>
              <span className={`font-mono font-bold text-sm ${data.observedGlucose > 180 ? 'text-rose-400' : 'text-cyan-300'}`}>
                {data.observedGlucose.toFixed(1)} mg/dL
              </span>
            </div>
          )}

          {data.projectedGlucose !== null && data.isForecast && (
            <>
              <div className="flex items-center justify-between gap-4 pt-1">
                <span className="text-cyan-300">Projected:</span>
                <span className="font-mono font-bold text-sm text-cyan-200">
                  {data.projectedGlucose.toFixed(1)} mg/dL
                </span>
              </div>
              {data.ciLower && data.ciUpper && (
                <div className="flex items-center justify-between gap-4 text-[10px] text-slate-400">
                  <span>80% CI:</span>
                  <span className="font-mono">
                    [{data.ciLower.toFixed(0)} - {data.ciUpper.toFixed(0)}] mg/dL
                  </span>
                </div>
              )}
            </>
          )}

          <div className="pt-1 text-[10px] text-slate-500 flex items-center justify-between">
            <span>Critical Threshold:</span>
            <span className="text-amber-400 font-mono">180.0 mg/dL</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-panel rounded-2xl p-5 border border-slate-800 shadow-xl space-y-4">
      {/* Header and Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-100">
            Glucose Trend &amp; 120-Min Forward Risk Trajectory
          </h3>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 font-mono">
            5-min cadence
          </span>
        </div>

        {/* View Range toggles */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowForecast(!showForecast)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
              showForecast
                ? "bg-cyan-500/15 text-cyan-300 border-cyan-500/40"
                : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Forecast Cone</span>
          </button>

          <div className="flex items-center rounded-lg bg-slate-900 p-0.5 border border-slate-800 text-xs">
            {[3, 6, 12].map((hours) => (
              <button
                key={hours}
                onClick={() => setViewHours(hours)}
                className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                  viewHours === hours
                    ? "bg-slate-800 text-cyan-300 shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {hours}h
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Legend & Reference lines explanation */}
      <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 px-1 gap-2 border-b border-slate-800/60 pb-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-cyan-400 inline-block" />
            <span>Observed CGM</span>
          </div>
          {showForecast && (
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-t-2 border-dashed border-cyan-300 inline-block" />
              <span>Projected Mean</span>
            </div>
          )}
          {showForecast && (
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-2 bg-cyan-500/20 border border-cyan-500/30 rounded inline-block" />
              <span>80% Confidence Band</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-rose-500 inline-block" />
            <span className="text-rose-400 font-medium">180 mg/dL Event Threshold</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
          <span className="w-2.5 h-2.5 rounded bg-emerald-500/10 border border-emerald-500/20" />
          <span>Nominal Target Zone (70–140 mg/dL)</span>
        </div>
      </div>

      {/* Main Chart Canvas */}
      <div className="h-80 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="cgmGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="forecastArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity={0.05} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            
            {/* Target 70-140 mg/dL Green Zone */}
            <ReferenceArea y1={70} y2={140} fill="#10b981" fillOpacity={0.05} />

            {/* Critical 180 mg/dL Event Line */}
            <ReferenceLine
              y={180}
              stroke="#ef4444"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{
                value: "Critical >180 mg/dL",
                position: "insideTopRight",
                fill: "#f87171",
                fontSize: 10,
                fontWeight: 600,
              }}
            />

            {/* Hypoglycemia 70 mg/dL Caution Line */}
            <ReferenceLine
              y={70}
              stroke="#f59e0b"
              strokeDasharray="2 2"
              strokeWidth={1}
            />

            <XAxis
              dataKey="displayTime"
              stroke="#475569"
              fontSize={11}
              tickLine={false}
              interval="preserveStartEnd"
            />
            
            <YAxis
              stroke="#475569"
              fontSize={11}
              domain={[60, (dataMax: number) => Math.max(220, Math.ceil(dataMax / 20) * 20)]}
              tickLine={false}
              unit=" mg"
            />

            <Tooltip content={<CustomTooltip />} />

            {/* Confidence Interval Upper and Lower Bounds */}
            {showForecast && (
              <Area
                type="monotone"
                dataKey="ciUpper"
                stroke="transparent"
                fill="url(#forecastArea)"
                connectNulls={false}
              />
            )}

            {/* Observed CGM Line */}
            <Area
              type="monotone"
              dataKey="observedGlucose"
              stroke="#06b6d4"
              strokeWidth={2.5}
              fill="url(#cgmGradient)"
              dot={false}
              activeDot={{ r: 5, fill: "#22d3ee", stroke: "#083344", strokeWidth: 2 }}
            />

            {/* Forecast Projection Line */}
            {showForecast && (
              <Line
                type="monotone"
                dataKey="projectedGlucose"
                stroke="#38bdf8"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                activeDot={{ r: 5, fill: "#38bdf8", stroke: "#0c4a6e", strokeWidth: 2 }}
                connectNulls={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}
