"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Calendar,
  BarChart2,
  Mic,
  Settings,
  HelpCircle,
  LogOut,
  Sliders,
  Cpu,
  Bot,
  Activity,
  Layers,
  User,
} from "lucide-react";

interface DonezoSidebarProps {
  currentTab: "dashboard" | "scenarios" | "model";
  onTabChange: (tab: "dashboard" | "scenarios" | "model") => void;
  patientCount?: number;
  onLogout?: () => void;
}

export function DonezoSidebar({
  currentTab,
  onTabChange,
  patientCount = 3,
  onLogout,
}: DonezoSidebarProps) {
  const menuItems = [
    {
      id: "dashboard" as const,
      label: "Clinical Overview",
      icon: LayoutDashboard,
      badge: null,
    },
  ];

  const generalItems = [
    {
      id: "scenarios" as const,
      label: "Scenario Lab",
      icon: Sliders,
    },
    {
      id: "model" as const,
      label: "Model Audit & ICMR",
      icon: Cpu,
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between p-6 shrink-0 h-full select-none">
      
      {/* Top: Brand Logo matching Donezo Style */}
      <div className="space-y-8">
        
        {/* Brand Header */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full border-2 border-[#0D5C3A] flex items-center justify-center p-1 text-[#0D5C3A]">
            <div className="w-4 h-4 rounded-full border-2 border-[#0D5C3A] flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0D5C3A]" />
            </div>
          </div>
          <span className="font-extrabold text-xl tracking-tight text-slate-900">
            GlucoTwin
          </span>
        </div>

        {/* Section 1: MENU */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase block px-3">
            MENU
          </span>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition cursor-pointer text-sm font-medium relative ${
                    isActive
                      ? "text-slate-950 font-bold bg-slate-50"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50/80"
                  }`}
                >
                  {/* Green Vertical Left Indicator Bar matching reference */}
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-[#0D5C3A] rounded-r-md" />
                  )}

                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? "text-[#0D5C3A] stroke-[2.5]" : "text-slate-400"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#0D5C3A] text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Section 2: GENERAL */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase block px-3">
            GENERAL
          </span>
          <nav className="space-y-1">
            {generalItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition cursor-pointer text-sm font-medium relative ${
                    isActive
                      ? "text-slate-950 font-bold bg-slate-50"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50/80"
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-[#0D5C3A] rounded-r-md" />
                  )}
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? "text-[#0D5C3A] stroke-[2.5]" : "text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* Logout button */}
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition cursor-pointer text-sm font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="w-4 h-4 text-slate-400 hover:text-rose-600" />
              <span>Logout</span>
            </button>
          </nav>
        </div>

      </div>

      {/* Bottom Promo Card matching the reference "Download our Mobile App" */}
      <div className="relative rounded-2xl overflow-hidden p-4 text-white shadow-md bg-gradient-to-br from-[#08331F] to-[#041F13] border border-emerald-900/60 mt-4">
        {/* Background wavy texture */}
        <div className="absolute inset-0 opacity-40 mix-blend-screen pointer-events-none">
          <Image
            src="/green-ribbons.jpg"
            alt="Wavy green ribbons"
            fill
            className="object-cover"
          />
        </div>

        <div className="relative z-10 space-y-2.5">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
            <Activity className="w-3.5 h-3.5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white leading-tight">
              GlucoTwin Mobile AI
            </h4>
            <p className="text-[10px] text-emerald-200/80 mt-0.5 leading-relaxed">
              Real-time excursion prediction &amp; voice intake sync.
            </p>
          </div>
          <div className="flex flex-col gap-2 pt-1">
            <Link
              href="/patient/home"
              className="w-full py-2.5 px-3 rounded-xl bg-white text-[#0D5C3A] hover:bg-slate-100 text-[11px] font-bold shadow-xs transition cursor-pointer text-center flex items-center justify-center gap-1.5"
            >
              <User className="w-3.5 h-3.5" />
              <span>View Patient Dashboard (রোগী ভিউ)</span>
            </Link>
          </div>
        </div>
      </div>

    </aside>
  );
}
