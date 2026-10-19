"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Home,
  Mic,
  Activity as TwinIcon,
  Clock,
  Settings,
  LogOut,
  Stethoscope,
  ChevronDown,
  Globe,
  Sparkles,
} from "lucide-react";
import { api, PatientSummary } from "@/lib/api";

interface PatientNavbarProps {
  currentLanguage?: string;
}

export function PatientNavbar({ currentLanguage = "bn" }: PatientNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("GT-0001");
  const [patientDropdownOpen, setPatientDropdownOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("glucotwin_user");
      if (stored) {
        const u = JSON.parse(stored);
        setCurrentUser(u);
        if (u.patientId) setSelectedPatientId(u.patientId);
      }
    } catch {
      // ignore
    }

    api.getPatients()
      .then((data) => {
        setPatients(data);
        if (data.length > 0 && !selectedPatientId) {
          setSelectedPatientId(data[0].id);
        }
      })
      .catch((err) => console.error("Error loading patient list:", err));
  }, []);

  const handlePatientSelect = (p: PatientSummary) => {
    setSelectedPatientId(p.id);
    setPatientDropdownOpen(false);
    try {
      const updated = {
        ...(currentUser || {}),
        name: p.name,
        patientId: p.id,
        role: "Patient",
      };
      localStorage.setItem("glucotwin_user", JSON.stringify(updated));
      setCurrentUser(updated);
      window.dispatchEvent(new Event("patient_changed"));
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("glucotwin_user");
    } catch {
      // ignore
    }
    router.push("/login");
  };

  const navLinks = [
    { href: "/patient/home", label: "Home", native: "হোম", icon: Home },
    { href: "/patient/intake", label: "Log Meal", native: "খাবার রেকর্ড", icon: Mic, highlight: true },
    { href: "/patient/twin", label: "My Twin", native: "আমার টুইন", icon: TwinIcon },
    { href: "/patient/history", label: "History", native: "ইতিহাস", icon: Clock },
    { href: "/patient/settings", label: "Settings", native: "সেটিংস", icon: Settings },
  ];

  const activePatient = patients.find((p) => p.id === selectedPatientId) || {
    id: "GT-0001",
    name: "Elena Rostova",
    preferred_language: "bn",
    avatar_color: "#0D5C3A",
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        
        {/* Brand & Patient Selector */}
        <div className="flex items-center gap-4">
          <Link href="/patient/home" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-full border-2 border-[#0D5C3A] flex items-center justify-center p-1 text-[#0D5C3A]">
              <div className="w-4 h-4 rounded-full border-2 border-[#0D5C3A] flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0D5C3A]" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-lg tracking-tight text-slate-900 group-hover:text-[#0D5C3A] transition">
                GlucoTwin
              </span>
              <span className="text-[10px] font-bold text-[#0D5C3A] tracking-wider uppercase -mt-0.5">
                Patient App · রোগী সেবা
              </span>
            </div>
          </Link>

          {/* Patient Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setPatientDropdownOpen(!patientDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 hover:bg-slate-100 transition cursor-pointer text-xs"
            >
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold"
                style={{ backgroundColor: activePatient.avatar_color || "#0D5C3A" }}
              >
                {activePatient.name.charAt(0)}
              </div>
              <span className="font-bold text-slate-800">{activePatient.name}</span>
              <span className="text-[10px] font-mono text-slate-400">({activePatient.id})</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
            </button>

            {patientDropdownOpen && (
              <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-slate-200/80 rounded-2xl shadow-xl overflow-hidden py-1.5 z-50 animate-in fade-in">
                <div className="px-3 py-1.5 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Switch Active Patient Profile
                </div>
                {patients.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handlePatientSelect(p)}
                    className="w-full text-left px-3.5 py-2 hover:bg-emerald-50/60 flex items-center justify-between text-xs transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold"
                        style={{ backgroundColor: p.avatar_color || "#0D5C3A" }}
                      >
                        {p.name.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-slate-800 block">{p.name}</span>
                        <span className="text-[10px] text-slate-400">{p.id} · {p.preferred_language === "bn" ? "বাংলা" : p.preferred_language === "hi" ? "हिन्दी" : "English"}</span>
                      </div>
                    </div>
                    {p.id === selectedPatientId && (
                      <span className="w-2 h-2 rounded-full bg-[#0D5C3A]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center gap-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;

            if (link.highlight) {
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0D5C3A] hover:bg-[#09452b] text-white font-bold text-xs shadow-md transition transform active:scale-95 cursor-pointer ml-1"
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{link.label}</span>
                  <span className="text-[10px] text-emerald-200 font-normal">({link.native})</span>
                </Link>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? "bg-slate-100 text-[#0D5C3A] border border-slate-200/80 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Logout */}
        <div className="flex items-center gap-2.5">

          <button
            onClick={handleLogout}
            className="p-2 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Mobile Bottom Bar for Easy Tap */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-200/80 bg-white py-2 px-3">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center py-1 px-2 rounded-xl text-[10px] font-bold transition ${
                isActive ? "text-[#0D5C3A]" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
