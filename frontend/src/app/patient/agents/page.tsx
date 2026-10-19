"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AgentPipelinePanel } from "@/components/agents/AgentPipelinePanel";
import { api, PatientDetail } from "@/lib/api";
import { Bot, Sparkles, ShieldCheck, Activity, BrainCircuit } from "lucide-react";

export default function PatientAgentsPage() {
  const router = useRouter();
  const [patientId, setPatientId] = useState<string>("GT-0001");
  const [patientDetail, setPatientDetail] = useState<PatientDetail | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("glucotwin_user");
      if (stored) {
        const u = JSON.parse(stored);
        if (u.patientId) {
          setPatientId(u.patientId);
          api.getPatientProfile(u.patientId).then(setPatientDetail).catch(console.error);
          return;
        }
      }
    } catch {
      // ignore
    }

    api.getPatientProfile("GT-0001").then(setPatientDetail).catch(console.error);
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner explaining the 6 AI Agents */}
      <div className="bg-gradient-to-r from-emerald-900 via-[#0D5C3A] to-slate-900 rounded-[28px] p-6 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-bold text-emerald-200">
              <Bot className="w-3.5 h-3.5" />
              <span>Multi-Agent AI Co-Pilot · ৬টি এআই এজেন্ট</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              AI Agents Co-Pilot Surveillance
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed font-normal">
              ৬টি বিশেষজ্ঞ কৃত্রিম বুদ্ধিমত্তা এজেন্ট রিয়েল-টাইমে আপনার সিজিএম সেন্সর, খাবার, এবং বিপাকীয় রেট বিশ্লেষণ করে হাইপারগ্লাইসেমিয়া ঝুঁকি নির্ণয় করছে।
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/15 text-center min-w-[100px]">
              <span className="block text-2xl font-black text-emerald-300">6</span>
              <span className="text-[10px] font-bold tracking-wider text-emerald-100 uppercase">Active Agents</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/15 text-center min-w-[100px]">
              <span className="block text-2xl font-black text-amber-300">120m</span>
              <span className="text-[10px] font-bold tracking-wider text-emerald-100 uppercase">Lookahead</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Agent Pipeline Panel */}
      <AgentPipelinePanel
        patientId={patientId}
        patientName={patientDetail?.name || "Elena Rostova"}
      />
    </div>
  );
}
