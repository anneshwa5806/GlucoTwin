"use client";

import React from "react";
import {
  Scan,
  ClipboardList,
  MessageSquare,
  Globe,
  Settings,
  HelpCircle,
  Headphones,
  Sliders,
  Cpu,
  Bot,
} from "lucide-react";

interface SlimIconSidebarProps {
  currentTab: "dashboard" | "agents" | "voice-intake" | "profile" | "scenarios" | "model";
  onTabChange: (tab: "dashboard" | "agents" | "voice-intake" | "profile" | "scenarios" | "model") => void;
}

export function SlimIconSidebar({ currentTab, onTabChange }: SlimIconSidebarProps) {
  const topNavItems = [
    {
      tab: "dashboard" as const,
      icon: Scan,
      title: "Digital Twin 3D Overview",
    },
    {
      tab: "profile" as const,
      icon: ClipboardList,
      title: "Patient EHR & Records",
    },
    {
      tab: "agents" as const,
      icon: Bot,
      title: "Multi-Agent AI Pipeline",
    },
    {
      tab: "voice-intake" as const,
      icon: MessageSquare,
      title: "Multilingual Voice Intake",
    },
    {
      tab: "scenarios" as const,
      icon: Sliders,
      title: "What-If Scenario Lab",
    },
    {
      tab: "model" as const,
      icon: Cpu,
      title: "Model Card & Audit",
    },
  ];

  return (
    <aside className="w-14 border-r border-slate-200/80 bg-white flex flex-col justify-between items-center py-4 shrink-0 hidden sm:flex">
      
      {/* Top action icons */}
      <div className="flex flex-col items-center gap-3 w-full">
        {topNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.tab;
          return (
            <button
              key={item.tab}
              onClick={() => onTabChange(item.tab)}
              title={item.title}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition cursor-pointer relative ${
                isActive
                  ? "bg-slate-100 text-teal-600 shadow-2xs font-bold"
                  : "text-slate-400 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r bg-teal-600" />
              )}
              <Icon className="w-4 h-4 stroke-[2]" />
            </button>
          );
        })}
      </div>

      {/* Bottom support icons */}
      <div className="flex flex-col items-center gap-3 w-full pt-4 border-t border-slate-100">
        <button
          title="Clinical Documentation"
          onClick={() => onTabChange("model")}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 stroke-[1.75]" />
        </button>

        <button
          title="Multilingual Audio Support"
          onClick={() => onTabChange("voice-intake")}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition cursor-pointer"
        >
          <Headphones className="w-4 h-4 stroke-[1.75]" />
        </button>
      </div>

    </aside>
  );
}
