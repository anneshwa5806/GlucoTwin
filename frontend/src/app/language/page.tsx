"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  api,
  LanguageInfo,
} from "@/lib/api";
import {
  Globe,
  Volume2,
  ArrowRight,
  Stethoscope,
  User,
  Check,
  Activity,
} from "lucide-react";

export default function PublicLanguagePage() {
  const router = useRouter();
  const [languages, setLanguages] = useState<LanguageInfo[]>([]);
  const [selectedLang, setSelectedLang] = useState<string>("bn");
  const [playingCode, setPlayingCode] = useState<string | null>(null);

  useEffect(() => {
    api.getLanguages()
      .then((data) => setLanguages(data))
      .catch((err) => console.error("Error loading languages:", err));
  }, []);

  const playPreviewAudio = (lang: LanguageInfo) => {
    setPlayingCode(lang.code);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(`${lang.greeting}. ${lang.native_name}`);
      utterance.lang = lang.bcp47;
      utterance.rate = 0.9;
      utterance.onend = () => setPlayingCode(null);
      utterance.onerror = () => setPlayingCode(null);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setPlayingCode(null), 1000);
    }
  };

  const handleSelectLanguage = (langCode: string) => {
    setSelectedLang(langCode);
    try {
      const stored = localStorage.getItem("glucotwin_user");
      const user = stored ? JSON.parse(stored) : {};
      user.preferred_language = langCode;
      localStorage.setItem("glucotwin_user", JSON.stringify(user));
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-slate-800 flex flex-col font-sans select-none">
      
      {/* Top Navbar */}
      <header className="w-full bg-white border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full border-2 border-[#0D5C3A] flex items-center justify-center p-1 text-[#0D5C3A]">
              <div className="w-4 h-4 rounded-full border-2 border-[#0D5C3A] flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0D5C3A]" />
              </div>
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900">
              GlucoTwin
            </span>
          </Link>

          <Link
            href="/login"
            className="px-5 py-2 rounded-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs shadow-2xs transition"
          >
            Sign In / লগইন
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        
        {/* Title Header */}
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-[#0D5C3A] border border-emerald-200 text-xs font-bold mb-1">
            <Globe className="w-4 h-4" />
            <span>13+ Indian Languages Supported · বহুভাষিক সমর্থন</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Choose Your Language
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            আপনার ভাষা নির্বাচন করুন · अपनी भाषा चुनें · உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்
          </p>
        </div>

        {/* Language Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {languages.map((lang) => {
            const isSelected = selectedLang === lang.code;
            const isPlaying = playingCode === lang.code;

            return (
              <div
                key={lang.code}
                onClick={() => handleSelectLanguage(lang.code)}
                className={`p-5 rounded-[22px] border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "bg-white border-2 border-[#0D5C3A] shadow-md ring-2 ring-[#0D5C3A]/20"
                    : "bg-white border-slate-200/80 hover:border-slate-300 hover:shadow-2xs"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {lang.name}
                    </span>
                    
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playPreviewAudio(lang);
                      }}
                      className={`p-2 rounded-xl border transition ${
                        isPlaying
                          ? "bg-[#0D5C3A] text-white border-[#0D5C3A] animate-pulse"
                          : "bg-slate-50 hover:bg-emerald-50 text-slate-600 hover:text-[#0D5C3A] border-slate-200"
                      }`}
                      title="Hear audio sample"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <span className="text-2xl font-extrabold text-slate-900 block mb-1">
                    {lang.native_name}
                  </span>
                  <p className="text-xs text-slate-500 italic line-clamp-1">
                    &ldquo;{lang.sample_phrase}&rdquo;
                  </p>
                </div>

                {isSelected ? (
                  <div className="mt-4 pt-3 border-t border-emerald-100 flex items-center justify-between text-xs font-bold text-[#0D5C3A]">
                    <span>Selected</span>
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                ) : (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center text-xs text-slate-400 font-medium">
                    <span>Tap to select</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 2 Roles Entry Selection */}
        <div className="pt-4 border-t border-slate-200/80">
          <h2 className="text-center text-sm font-bold text-slate-500 uppercase tracking-wider mb-5">
            Proceed with Selected Language
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl mx-auto">
            {/* Patient App Button */}
            <Link
              href="/patient/home"
              className="p-6 rounded-[24px] bg-[#0D5C3A] hover:bg-[#09452b] text-white shadow-lg transition transform hover:scale-[1.02] flex items-center justify-between group cursor-pointer"
            >
              <div className="space-y-1">
                <span className="text-xs font-bold text-emerald-200 uppercase tracking-wider">
                  For Patients
                </span>
                <h3 className="text-xl font-extrabold">Open Patient App</h3>
                <p className="text-xs text-emerald-100">
                  Voice meal intake &amp; personal glucose tracking.
                </p>
              </div>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>

            {/* Doctor Dashboard Button */}
            <Link
              href="/clinician/dashboard"
              className="p-6 rounded-[24px] bg-white border border-slate-300 hover:bg-slate-50 text-slate-900 shadow-2xs transition transform hover:scale-[1.02] flex items-center justify-between group cursor-pointer"
            >
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  For Doctors
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">Doctor Dashboard</h3>
                <p className="text-xs text-slate-500">
                  Multi-agent telemetry, XGBoost &amp; SHAP.
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-slate-400 group-hover:translate-x-1 group-hover:text-slate-900 transition-transform" />
            </Link>
          </div>
        </div>

      </main>

    </div>
  );
}
