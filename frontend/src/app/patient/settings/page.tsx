"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  api,
  LanguageInfo,
  PatientDetail,
} from "@/lib/api";
import {
  Globe,
  Volume2,
  Sliders,
  ShieldCheck,
  User,
  LogOut,
  Stethoscope,
  Check,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";

export default function PatientSettingsPage() {
  const router = useRouter();
  const [languages, setLanguages] = useState<LanguageInfo[]>([]);
  const [selectedLang, setSelectedLang] = useState<string>("bn");
  const [speechSpeed, setSpeechSpeed] = useState<number>(0.9);
  const [autoPlayAudio, setAutoPlayAudio] = useState<boolean>(true);
  const [patientDetail, setPatientDetail] = useState<PatientDetail | null>(null);
  const [patientId, setPatientId] = useState<string>("GT-0001");
  const [playingCode, setPlayingCode] = useState<string | null>(null);
  const [savedAlert, setSavedAlert] = useState<boolean>(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("glucotwin_user");
      if (stored) {
        const u = JSON.parse(stored);
        if (u.patientId) setPatientId(u.patientId);
      }
    } catch {
      // ignore
    }

    Promise.all([
      api.getLanguages().catch(() => []),
      api.getPatientProfile(patientId).catch(() => null),
    ]).then(([langs, profile]) => {
      setLanguages(langs);
      setPatientDetail(profile);
      if (profile?.preferred_language) {
        setSelectedLang(profile.preferred_language);
      }
    });
  }, [patientId]);

  const handleLanguageChange = async (langCode: string) => {
    setSelectedLang(langCode);
    try {
      await api.updatePatientLanguage(patientId, langCode);
      setSavedAlert(true);
      setTimeout(() => setSavedAlert(false), 3000);
      window.dispatchEvent(new Event("patient_changed"));
    } catch (err) {
      console.error("Failed to update language preference:", err);
    }
  };

  const playSampleAudio = (lang: LanguageInfo) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setPlayingCode(lang.code);
      const text = lang.sample_phrase || `নমস্কার! GlucoTwin আপনার সাথে আছে।`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang.code === "bn" ? "bn-IN" : lang.code === "hi" ? "hi-IN" : lang.code === "ta" ? "ta-IN" : "en-US";
      utterance.rate = speechSpeed;
      utterance.onend = () => setPlayingCode(null);
      utterance.onerror = () => setPlayingCode(null);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="space-y-6 pb-6 animate-in fade-in duration-300">
      
      {/* 1. PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Settings &amp; Preferences (ভাষা ও পছন্দ)
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
            Personalize your preferred regional Indian language, spoken voice velocity, and caregiver alerts.
          </p>
        </div>

        {savedAlert && (
          <span className="text-xs font-bold text-[#FF5C28] bg-orange-50 px-4 py-2 rounded-xl border border-orange-200 animate-in fade-in">
            ✓ Preferences saved
          </span>
        )}
      </div>

      {/* 2. LANGUAGE SELECTION GRID (SWIFTPAY CARDS) */}
      <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
              Preferred Language · মাতৃভাষা নির্বাচন
            </h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              Select your primary language for voice prompts, meal cards, and audio playback.
            </p>
          </div>
          <Globe className="w-5 h-5 text-slate-400" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {languages.map((lang) => {
            const isSelected = selectedLang === lang.code;
            const isPlaying = playingCode === lang.code;
            return (
              <div
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={`p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between group ${
                  isSelected
                    ? "bg-[#FFF4EE] border-2 border-[#FF5C28] shadow-2xs"
                    : "bg-slate-50/70 hover:bg-slate-100/80 border-slate-100"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900">
                      {lang.native_name}
                    </span>
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-[#FF5C28] text-white flex items-center justify-center text-[10px] font-bold">
                        ✓
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400 font-medium block mt-0.5">
                    {lang.name} ({lang.code.toUpperCase()})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playSampleAudio(lang);
                  }}
                  className={`p-2 rounded-xl transition ${
                    isPlaying
                      ? "bg-[#FF5C28] text-white animate-pulse"
                      : "bg-white text-slate-400 hover:text-[#FF5C28] border border-slate-200/80"
                  }`}
                  title="Hear sample greeting"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. VOICE & AUDIO ACCESSIBILITY SETTINGS */}
      <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
            Audio &amp; Voice Speed (কণ্ঠের গতি)
          </h2>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Adjust speech rate for clear understanding, particularly recommended for elderly patients.
          </p>
        </div>

        {/* Speed Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span>Speech Speed: {speechSpeed.toFixed(1)}x</span>
            <span className="text-slate-400 font-medium">
              {speechSpeed < 0.9 ? "Gentle & Slow (ধীরে)" : speechSpeed === 0.9 ? "Recommended (স্বাভাবিক)" : "Fast"}
            </span>
          </div>

          <input
            type="range"
            min="0.6"
            max="1.2"
            step="0.1"
            value={speechSpeed}
            onChange={(e) => setSpeechSpeed(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[#FF5C28]"
          />

          <div className="flex justify-between text-[10px] text-slate-400 font-semibold pt-1">
            <span>0.6x (Very Slow)</span>
            <span>0.9x (Recommended for Indian Accents)</span>
            <span>1.2x (Fast)</span>
          </div>
        </div>

        {/* Auto-Play Toggle */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-extrabold text-slate-900 block">
              Auto-read meal confirmations aloud
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Automatically speak post-meal glucose forecasts in your native language.
            </span>
          </div>

          <button
            type="button"
            onClick={() => setAutoPlayAudio(!autoPlayAudio)}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
              autoPlayAudio ? "bg-[#FF5C28]" : "bg-slate-200"
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                autoPlayAudio ? "left-7" : "left-1"
              }`}
            />
          </button>
        </div>
      </div>

      {/* 4. CLINICIAN TELEMETRY LINK */}
      <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-orange-50 border border-orange-200/60 flex items-center justify-center text-[#FF5C28]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-extrabold text-slate-900 block">
              Clinical Telemetry Link Active
            </span>
            <span className="text-xs text-slate-400 font-medium">
              Connected to Diabetologist Portal · Dr. Sharma (Apollo Sugar Clinics)
            </span>
          </div>
        </div>

        <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200/80 text-[#0D5C3A] font-bold text-xs flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>End-to-End Encrypted Sync Active</span>
        </div>
      </div>

    </div>
  );
}
