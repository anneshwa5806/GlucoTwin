"use client";

import React from "react";
import { Activity, User, Sliders, FileText, Cpu, CheckCircle2, Mic, LogOut, Bot } from "lucide-react";

interface NavbarProps {
  currentTab: "dashboard" | "agents" | "voice-intake" | "profile" | "scenarios" | "model";
  onTabChange: (tab: "dashboard" | "agents" | "voice-intake" | "profile" | "scenarios" | "model") => void;
  selectedPatientId: string;
  onPatientChange: (id: string) => void;
  patients: Array<{ id: string; name: string; cohort_type: string; preferred_language?: string }>;
  backendOnline: boolean;
  currentUser?: { name?: string; email?: string } | null;
  onLogout?: () => void;
}

export function Navbar({
  currentTab,
  onTabChange,
  selectedPatientId,
  onPatientChange,
  patients,
  backendOnline,
  currentUser,
  onLogout,
}: NavbarProps) {
  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand & Digital Twin identity */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Activity className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
                  GlucoTwin
                </span>
                <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/60 tracking-wider">
                  Digital Twin Platform
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Predictive Glycemic Digital Twin for Clinician Decision Review
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-sm">
            <button
              onClick={() => onTabChange("dashboard")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition text-xs sm:text-sm ${
                currentTab === "dashboard"
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Twin Dashboard</span>
            </button>

            <button
              onClick={() => onTabChange("agents")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition text-xs sm:text-sm ${
                currentTab === "agents"
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Bot className="w-4 h-4 text-indigo-400" />
              <span>AI Agents</span>
            </button>

            <button
              onClick={() => onTabChange("voice-intake")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition text-xs sm:text-sm ${
                currentTab === "voice-intake"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Mic className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>Voice Intake (বহুভাষিক)</span>
            </button>

            <button
              onClick={() => onTabChange("profile")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition text-xs sm:text-sm ${
                currentTab === "profile"
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <User className="w-4 h-4" />
              <span>Patient EHR</span>
            </button>

            <button
              onClick={() => onTabChange("scenarios")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition text-xs sm:text-sm ${
                currentTab === "scenarios"
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>Scenario Lab</span>
            </button>

            <button
              onClick={() => onTabChange("model")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition text-xs sm:text-sm ${
                currentTab === "model"
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>Model Audit</span>
            </button>
          </nav>

          {/* Right Header: Patient Selector & Backend Status */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 hidden md:inline">Patient:</span>
              <select
                value={selectedPatientId}
                onChange={(e) => onPatientChange(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:ring-1 focus:ring-cyan-500 focus:outline-none cursor-pointer font-medium"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-900 border border-slate-800 text-[11px]">
              <span
                className={`w-2 h-2 rounded-full ${
                  backendOnline ? "bg-emerald-400 shadow-sm shadow-emerald-400" : "bg-rose-500"
                }`}
              />
              <span className="text-slate-400 hidden sm:inline">
                {backendOnline ? "API Online" : "Connecting..."}
              </span>
            </div>

            {currentUser && (
              <div className="flex items-center gap-2.5 pl-2 border-l border-slate-800">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#17BFA0] to-emerald-600 flex items-center justify-center text-slate-950 font-bold text-xs shadow-xs">
                  {currentUser.name ? currentUser.name[0].toUpperCase() : "D"}
                </div>
                <div className="hidden xl:flex flex-col text-left">
                  <span className="text-xs font-semibold text-slate-200 leading-tight">
                    Dr. {currentUser.name || "Clinician"}
                  </span>
                  <span className="text-[10px] text-slate-400 leading-none truncate max-w-[140px]">
                    {currentUser.email}
                  </span>
                </div>
                {onLogout && (
                  <button
                    onClick={onLogout}
                    title="Sign Out"
                    className="p-1.5 rounded-lg hover:bg-rose-500/15 hover:text-rose-400 text-slate-400 transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
