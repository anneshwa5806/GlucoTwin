"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Activity,
  History,
  Users,
  Settings,
  LogOut,
  ChevronLeft,
  Stethoscope,
  Mic,
  Bot,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface PatientSwiftpaySidebarProps {
  patientName?: string;
  patientId?: string;
}

export function PatientSwiftpaySidebar({
  patientName = "Elena Rostova",
  patientId = "GT-0001",
}: PatientSwiftpaySidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isClinician, setIsClinician] = useState<boolean>(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("glucotwin_user");
      if (stored) {
        const u = JSON.parse(stored);
        if (u.role === "Attending Clinician" || (u.role && u.role !== "Patient")) {
          setIsClinician(true);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("glucotwin_user");
    router.push("/login");
  };

  const navGeneral = [
    {
      name: "Dashboard",
      subtitle: "হোম / ড্যাশবোর্ড",
      href: "/patient/home",
      icon: LayoutDashboard,
      badge: null,
    },
    {
      name: "Patients & EHR",
      subtitle: "স্বাস্থ্য রেকর্ড ও প্রোফাইল",
      href: "/patient/ehr",
      icon: Users,
      badge: "3",
      badgeColor: "bg-[#0D5C3A] text-white",
    },
    {
      name: "AI Agents Co-Pilot",
      subtitle: "৬টি এআই এজেন্ট পর্যবেক্ষণ",
      href: "/patient/agents",
      icon: Bot,
      badge: "6 AI",
      badgeColor: "bg-[#0D5C3A] text-white",
    },
    {
      name: "Voice Intake (বহুভাষিক)",
      subtitle: "কণ্ঠে খাবার ও লক্ষণ রেকর্ড",
      href: "/patient/intake",
      icon: Mic,
      badge: null,
      badgeColor: "",
    },
    {
      name: "My Twin",
      subtitle: "গ্লুকোজ ট্রেন্ড",
      href: "/patient/twin",
      icon: Activity,
      badge: null,
      badgeColor: "",
    },
    {
      name: "History",
      subtitle: "ইতিহাস ও লগ",
      href: "/patient/history",
      icon: History,
      badge: null,
      badgeColor: "",
    },
    {
      name: "Setting",
      subtitle: "ভাষা ও পছন্দ",
      href: "/patient/settings",
      icon: Settings,
      badge: null,
      badgeColor: "",
    },
  ];

  const isLinkActive = (href: string) => {
    if (href === "/patient/home") {
      return pathname === "/patient/home" || pathname === "/patient";
    }
    return pathname.startsWith(href);
  };

  return (
    <aside className="w-64 xl:w-72 bg-white border-r border-slate-100 flex flex-col justify-between py-6 px-4 shrink-0 min-h-screen select-none">
      <div className="space-y-6">
        {/* Brand / Logo Header */}
        <div className="flex items-center justify-between px-2">
          <Link href="/patient/home" className="flex items-center gap-3 group">
            {/* 4-squares icon in rounded black squircle matching Swiftpay */}
            <div className="w-10 h-10 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <div className="grid grid-cols-2 gap-1 w-4 h-4">
                <span className="w-1.5 h-1.5 bg-white rounded-xs" />
                <span className="w-1.5 h-1.5 bg-[#FF5C28] rounded-xs" />
                <span className="w-1.5 h-1.5 bg-[#FF5C28] rounded-xs" />
                <span className="w-1.5 h-1.5 bg-white rounded-xs" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-extrabold text-slate-900 tracking-tight">
                  GlucoTwin
                </span>
              </div>
              <span className="text-[11px] font-semibold text-slate-400 block">
                Patient App · রোগী সেবা
              </span>
            </div>
          </Link>

          {/* Collapse icon matching screenshot */}
          <button
            type="button"
            className="w-7 h-7 rounded-lg border border-slate-200/80 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition"
            title="Collapse Sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* SECTION 1: MENU NAVIGATION */}
        <div className="space-y-2.5 sm:space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3.5 block mb-2">
            Menu
          </span>
          {navGeneral.map((item) => {
            const active = isLinkActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`relative flex items-center justify-between px-3.5 py-3 rounded-2xl transition font-medium text-sm ${
                  active
                    ? "bg-white text-slate-900 shadow-[0_4px_16px_rgba(0,0,0,0.05)] border border-slate-100 font-bold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50/90"
                }`}
              >
                {/* Active Orange Pill Indicator on Left Edge */}
                {active && (
                  <span className="absolute -left-4 top-2 bottom-2 w-1.5 bg-[#FF5C28] rounded-r-full" />
                )}

                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      active ? "text-[#FF5C28]" : "text-slate-400"
                    }`}
                  />
                  <span>{item.name}</span>
                </div>

                {item.badge && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.badgeColor || "bg-[#0D5C3A] text-white"}`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* TELEMETRY & TWIN STATUS CARD (Fills Sidebar Space) */}
        <div className="pt-2 space-y-3">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FFF6F2] to-[#FFF0E8] border border-[#FFDEC9] shadow-[0_2px_12px_rgba(255,92,40,0.06)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[11px] font-extrabold text-slate-800 tracking-tight">
                  CGM Live Sync
                </span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#FF5C28] border border-orange-200/80 shadow-2xs">
                Dexcom G6
              </span>
            </div>

            <div className="flex items-baseline justify-between pt-0.5">
              <div>
                <span className="text-2xl font-black text-slate-900 tracking-tight">118</span>
                <span className="text-xs text-slate-500 font-bold ml-1">mg/dL</span>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/70">
                In Target ↗
              </span>
            </div>

            {/* Daily Target Progress Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-bold text-slate-500">
                <span>Time In Range (TIR)</span>
                <span className="text-slate-800 font-extrabold">78%</span>
              </div>
              <div className="h-1.5 w-full bg-orange-200/50 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-[#FF5C28] to-[#FF8C66] rounded-full w-[78%]" />
              </div>
            </div>

            {/* Quick Action Button */}
            <Link
              href="/patient/intake"
              className="w-full py-2 px-3 rounded-xl bg-white hover:bg-orange-50/80 text-[#FF5C28] text-xs font-bold flex items-center justify-center gap-1.5 border border-orange-200/80 transition shadow-2xs group"
            >
              <Mic className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
              <span>Voice Intake (কণ্ঠে ইনপুট)</span>
            </Link>
          </div>

          {/* Clinician Telemetry Sync Badge */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center text-[#0D5C3A] shadow-2xs">
                <ShieldCheck className="w-4 h-4 text-[#0D5C3A]" />
              </div>
              <div>
                <span className="text-[11px] font-extrabold text-slate-800 block leading-tight">Care Telemetry</span>
                <span className="text-[10px] text-slate-400 font-semibold">Dr. Sharma Linked</span>
              </div>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          </div>
        </div>
      </div>

      {/* Bottom Area: Logout */}
      <div className="pt-4 border-t border-slate-100 space-y-3 px-2">

        {/* Logout matching screenshot (orange icon & text) */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 text-xs font-bold text-[#FF5C28] hover:text-[#E04B1A] transition cursor-pointer px-1 py-1"
        >
          <LogOut className="w-4 h-4 text-[#FF5C28]" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
