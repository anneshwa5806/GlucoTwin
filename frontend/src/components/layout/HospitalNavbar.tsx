"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  Maximize2,
  LogOut,
  ChevronDown,
  User,
  Sparkles,
  Bot,
  Mic,
  Sliders,
  Cpu,
  Search,
} from "lucide-react";
import { PatientSummary } from "@/lib/api";

interface HospitalNavbarProps {
  currentTab: "dashboard" | "agents" | "voice-intake" | "profile" | "scenarios" | "model";
  onTabChange: (tab: "dashboard" | "agents" | "voice-intake" | "profile" | "scenarios" | "model") => void;
  selectedPatientId: string;
  onPatientChange: (id: string) => void;
  patients: PatientSummary[];
  currentUser?: { name?: string; email?: string } | null;
  onLogout?: () => void;
}

export function HospitalNavbar({
  currentTab,
  onTabChange,
  selectedPatientId,
  onPatientChange,
  patients,
  currentUser,
  onLogout,
}: HospitalNavbarProps) {
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);

  const toggleFullscreen = () => {
    if (typeof document !== "undefined") {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  return (
    <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 px-4 sm:px-6 py-2.5 w-full">
      <div className="w-full flex items-center justify-between gap-4">
        
        {/* Left: App Logo & Navigation Links */}
        <div className="flex items-center gap-8">
          
          {/* Brand Logo (Matching teal clover/cross icon in reference image) */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-[#14B8A6] flex items-center justify-center text-white shadow-sm shadow-teal-500/20 group-hover:bg-[#0D9488] transition">
              <div className="grid grid-cols-2 gap-0.5 p-1">
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
              </div>
            </div>
            <span className="font-bold text-lg text-slate-900 tracking-tight">
              GlucoTwin
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            <button
              onClick={() => onTabChange("dashboard")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition cursor-pointer text-xs lg:text-sm ${
                currentTab === "dashboard"
                  ? "bg-slate-100 text-slate-900 font-bold border border-slate-200/80 shadow-2xs"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <span>Overview</span>
            </button>

            <button
              onClick={() => onTabChange("dashboard")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition cursor-pointer text-xs lg:text-sm ${
                currentTab === "dashboard"
                  ? "text-slate-900 font-bold"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-teal-600 stroke-[2.5]" />
              <span>Data Patients</span>
            </button>

            <button
              onClick={() => onTabChange("agents")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition cursor-pointer text-xs lg:text-sm ${
                currentTab === "agents"
                  ? "bg-slate-100 text-slate-900 font-bold border border-slate-200/80"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-indigo-600" />
              <span>AI Agents</span>
            </button>

            <button
              onClick={() => onTabChange("voice-intake")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition cursor-pointer text-xs lg:text-sm ${
                currentTab === "voice-intake"
                  ? "bg-emerald-50 text-emerald-800 font-bold border border-emerald-200"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Mic className="w-3.5 h-3.5 text-emerald-600" />
              <span>Voice Intake (বহুভাষিক)</span>
            </button>

            <button
              onClick={() => onTabChange("scenarios")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition cursor-pointer text-xs lg:text-sm ${
                currentTab === "scenarios"
                  ? "bg-slate-100 text-slate-900 font-bold border border-slate-200/80"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-cyan-600" />
              <span>Scenario Lab</span>
            </button>

            <button
              onClick={() => onTabChange("model")}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition cursor-pointer text-xs lg:text-sm ${
                currentTab === "model"
                  ? "bg-slate-100 text-slate-900 font-bold border border-slate-200/80"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Cpu className="w-3.5 h-3.5 text-slate-600" />
              <span>Model Audit</span>
            </button>
          </nav>
        </div>

        {/* Right: Patient Switcher & Clinician Profile */}
        <div className="flex items-center gap-3">
          
          {/* Patient Selector */}
          <div className="flex items-center gap-2 bg-slate-100/90 border border-slate-200 rounded-xl px-2.5 py-1 text-xs">
            <span className="text-slate-500 font-medium">Patient:</span>
            <select
              value={selectedPatientId}
              onChange={(e) => onPatientChange(e.target.value)}
              className="bg-transparent text-slate-800 font-semibold focus:outline-hidden cursor-pointer"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.id})
                </option>
              ))}
            </select>
          </div>

          {/* Fullscreen Expand Button (Matching reference top-right) */}
          <button
            onClick={toggleFullscreen}
            title="Toggle Fullscreen"
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200/80 flex items-center justify-center text-slate-600 transition cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          {/* Clinician Avatar & Menu */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-full hover:bg-slate-100 transition cursor-pointer"
            >
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-slate-700 to-slate-900 flex items-center justify-center text-white text-xs font-bold border border-slate-200 shadow-2xs">
                  {currentUser?.name ? currentUser.name.charAt(0) : "D"}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 z-50 text-xs animate-in fade-in">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="font-bold text-slate-800 truncate">Dr. {currentUser?.name || "Clinician"}</p>
                  <p className="text-[11px] text-slate-500 truncate">{currentUser?.email || "dr.sharma@glucotwin.ai"}</p>
                  <span className="inline-block mt-1 text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                    Attending Endocrinologist
                  </span>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      onTabChange("profile");
                    }}
                    className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>View Patient EHR</span>
                  </button>
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      if (onLogout) onLogout();
                    }}
                    className="w-full text-left px-4 py-2 text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer font-medium"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-500" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
}
