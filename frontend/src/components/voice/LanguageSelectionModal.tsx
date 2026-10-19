"use client";

import React, { useState } from "react";
import { Volume2, Check, X, Globe, Sparkles } from "lucide-react";
import { LanguageInfo } from "@/lib/api";

interface LanguageSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLanguage: string;
  onSelectLanguage: (langCode: string) => void;
  languages: LanguageInfo[];
}

export function LanguageSelectionModal({
  isOpen,
  onClose,
  selectedLanguage,
  onSelectLanguage,
  languages,
}: LanguageSelectionModalProps) {
  const [playingCode, setPlayingCode] = useState<string | null>(null);

  if (!isOpen) return null;

  const playPreview = (lang: LanguageInfo) => {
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200/80 rounded-[28px] max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-200/60 flex items-center justify-center text-[#FF5C28] shadow-2xs">
              <Globe className="w-5 h-5 stroke-[2.25]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                  Select Your Language
                </h2>
                <span className="text-xs font-bold text-[#FF5C28] bg-orange-50 px-3 py-0.5 rounded-full border border-orange-200/80">
                  अपनी भाषा चुनें · আপনার ভাষা নির্বাচন করুন
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                GlucoTwin supports 13+ Indian languages with voice interaction and clinical normalization.
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language Grid */}
        <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
          {languages.map((lang) => {
            const isSelected = selectedLanguage === lang.code;
            const isPlaying = playingCode === lang.code;

            return (
              <div
                key={lang.code}
                onClick={() => {
                  onSelectLanguage(lang.code);
                  onClose();
                }}
                className={`relative group rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "bg-[#FFF4EE] border-2 border-[#FF5C28] shadow-xs"
                    : "bg-slate-50 border-slate-200/80 hover:border-slate-300 hover:bg-slate-100/70"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {lang.name}
                    </span>
                    
                    <div className="flex items-center gap-1.5">
                      {/* Audio listen button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playPreview(lang);
                        }}
                        title={`Listen in ${lang.name}`}
                        className={`p-1.5 rounded-lg border transition ${
                          isPlaying
                            ? "bg-[#FF5C28] text-white border-[#FF5C28] animate-pulse"
                            : "bg-white hover:bg-orange-50 text-slate-600 hover:text-[#FF5C28] border-slate-200"
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>

                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-[#FF5C28] flex items-center justify-center text-white">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Native Script Title */}
                  <div className="text-2xl font-extrabold text-slate-900 mb-1 group-hover:text-[#FF5C28] transition">
                    {lang.native_name}
                  </div>

                  {/* Sample Conversational Utterance */}
                  <p className="text-xs text-slate-500 line-clamp-2 italic">
                    &ldquo;{lang.sample_phrase}&rdquo;
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#FF5C28]" />
                    <span>Script: {lang.script}</span>
                  </span>
                  <span className="text-slate-500 font-mono text-[10px] font-bold">
                    {lang.bcp47}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <span>You can change your language anytime during patient intake or consultation.</span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-full font-bold shadow-2xs transition cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
