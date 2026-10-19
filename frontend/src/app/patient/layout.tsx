"use client";

import React, { useState, useEffect } from "react";
import { PatientSwiftpaySidebar } from "@/components/patient-app/PatientSwiftpaySidebar";
import { PatientSwiftpayHeader } from "@/components/patient-app/PatientSwiftpayHeader";
import { api, PatientDetail } from "@/lib/api";

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [patientId, setPatientId] = useState<string>("GT-0001");
  const [patientDetail, setPatientDetail] = useState<PatientDetail | null>(null);

  useEffect(() => {
    // 1. Check if patientId query param is supplied
    let paramId: string | null = null;
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      paramId = params.get("patientId");
    }
    let activeId = paramId || "GT-0001";

    try {
      const stored = localStorage.getItem("glucotwin_user");
      if (stored) {
        const u = JSON.parse(stored);
        if (u.patientId && !paramId) {
          activeId = u.patientId;
        }
      }
    } catch {
      // ignore
    }

    setPatientId(activeId);
    api.getPatientProfile(activeId).then(setPatientDetail).catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-slate-800 flex justify-center p-0 sm:p-3 lg:p-5 font-sans select-none antialiased">
      {/* Outer rounded app frame matching screenshot */}
      <div className="w-full max-w-[1720px] bg-[#F8F9FA] rounded-[0px] sm:rounded-[32px] border-0 sm:border border-slate-200/70 shadow-[0_12px_45px_rgba(0,0,0,0.05)] flex overflow-hidden min-h-[94vh] flex-col">
        <div className="flex-1 flex overflow-hidden">
          {/* Left Sidebar */}
          <PatientSwiftpaySidebar
            patientName={patientDetail?.name || "Elena Rostova"}
            patientId={patientId}
          />

          {/* Right Main Body */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#F8F9FA] overflow-y-auto">
            {/* Top Header */}
            <PatientSwiftpayHeader
              patientName={patientDetail?.name || "Elena Rostova"}
              patientId={patientId}
              language={patientDetail?.preferred_language || "bn"}
            />

            {/* Tab Page Content */}
            <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-8 pt-2 select-text">
              {children}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
