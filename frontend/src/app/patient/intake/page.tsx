"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { VoiceIntakeExperience } from "@/components/voice/VoiceIntakeExperience";
import { api, PatientDetail } from "@/lib/api";

export default function PatientIntakePage() {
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
      <VoiceIntakeExperience
        patientId={patientId}
        patientName={patientDetail?.name || "Elena Rostova"}
        currentLanguage={patientDetail?.preferred_language || "bn"}
        onIntakeCompleted={() => {
          // Intake confirmed and digital twin updated
        }}
        onSwitchToDashboard={() => router.push("/patient/home")}
      />
    </div>
  );
}
