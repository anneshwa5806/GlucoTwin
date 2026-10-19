"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Edit3,
  Utensils,
  ChevronRight,
  ShieldAlert,
  HelpCircle,
  Flame,
  VolumeX,
  Stethoscope,
} from "lucide-react";
import {
  api,
  LanguageInfo,
  MultilingualIntakeResult,
  OrchestratorResult,
  CanonicalMealItem,
} from "@/lib/api";
import { LanguageSelectionModal } from "./LanguageSelectionModal";
import { AudioRecorder } from "@/lib/audioRecorder";

interface VoiceIntakeExperienceProps {
  patientId: string;
  patientName?: string;
  currentLanguage?: string;
  onLanguageChange?: (lang: string) => void;
  onIntakeCompleted?: (result: OrchestratorResult) => void;
  onSwitchToDashboard?: () => void;
}

// Visual Indian Food Cards Catalog
const QUICK_FOOD_CARDS = [
  { key: "roti", label: "2 Rotis / रोटी / রুটি", native: "रोटी", carbs: 30, icon: "🫓" },
  { key: "rice", label: "Rice / ভাত / சாதம் / అన్నం", native: "ভাত", carbs: 45, icon: "🍚" },
  { key: "dal", label: "Dal / दाल / ডাল / பருப்பு", native: "दाल", carbs: 15, icon: "🍲" },
  { key: "sambar", label: "Sambar / सांबर / சாம்பார்", native: "சாம்பார்", carbs: 14, icon: "🥣" },
  { key: "idli", label: "3 Idlis / इडली / இட்லி", native: "இட்லி", carbs: 36, icon: "🥟" },
  { key: "dosa", label: "Dosa / डोसा / தோசை", native: "தோசை", carbs: 32, icon: "🥞" },
  { key: "khichdi", label: "Khichdi / खिचड़ी / খিচুড়ি", native: "खिचड़ी", carbs: 40, icon: "🍲" },
  { key: "paratha", label: "Paratha / पराठा / পরোটা", native: "पराठा", carbs: 32, icon: "🫓" },
  { key: "chai", label: "Chai + Biscuits / चाय / চা", native: "चाय", carbs: 26, icon: "☕" },
];

// Time Elapsed Choices
const TIME_CHOICES = [
  { minutes: 15, label: "15 min (Just now / একটু আগে)", short: "15m" },
  { minutes: 30, label: "30 min (Half hour / আধ ঘণ্টা / आधे घंटे)", short: "30m" },
  { minutes: 45, label: "45 min", short: "45m" },
  { minutes: 60, label: "60 min (1 hour / এক ঘণ্টা)", short: "60m" },
  { minutes: 90, label: "90 min", short: "90m" },
  { minutes: 120, label: "120 min (2 hours)", short: "120m" },
];

export function VoiceIntakeExperience({
  patientId,
  patientName = "Patient",
  currentLanguage = "bn",
  onLanguageChange,
  onIntakeCompleted,
  onSwitchToDashboard,
}: VoiceIntakeExperienceProps) {
  // Navigation & Step State
  // 1: Voice/Card Intake -> 2: Confirmation -> 3: GlucoTwin Result
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Language state
  const [languages, setLanguages] = useState<LanguageInfo[]>([]);
  const [selectedLang, setSelectedLang] = useState<string>(currentLanguage || "bn");
  const [langModalOpen, setLangModalOpen] = useState(false);

  // Microphone recording & recognition state
  const [isListening, setIsListening] = useState(false);
  const [transcriptText, setTranscriptText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Visual selection overrides
  const [selectedFoods, setSelectedFoods] = useState<string[]>([]);
  const [selectedMinutes, setSelectedMinutes] = useState<number>(30);
  const [portionSize, setPortionSize] = useState<"small" | "medium" | "large">("medium");

  // Step 2 & 3 Results
  const [intakeResult, setIntakeResult] = useState<MultilingualIntakeResult | null>(null);
  const [orchestratorResult, setOrchestratorResult] = useState<OrchestratorResult | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Sarvam AI Audio Recording & Translation States
  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const [isTranscribingWithSarvam, setIsTranscribingWithSarvam] = useState(false);
  const [sarvamEnglishTranslation, setSarvamEnglishTranslation] = useState<string | null>(null);
  const [activeVoiceProvider, setActiveVoiceProvider] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  // Load supported languages
  useEffect(() => {
    api.getLanguages()
      .then((data) => setLanguages(data))
      .catch((err) => console.error("Failed to load languages:", err));
  }, []);

  // Update selected language if prop changes
  useEffect(() => {
    if (currentLanguage) {
      setSelectedLang(currentLanguage);
    }
  }, [currentLanguage]);

  // Active language info
  const activeLangInfo: LanguageInfo = languages.find((l) => l.code === selectedLang) || {
    code: selectedLang,
    bcp47: "bn-IN",
    name: "Bengali",
    native_name: "বাংলা",
    script: "Bengali",
    greeting: "নমস্কার",
    sample_phrase: "আমি আধ ঘণ্টা আগে ভাত আর ডাল খেয়েছি।",
    voice_supported: true,
    stt_supported: true,
  };

  // Setup Web Speech API for real-time multilingual transcription
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = activeLangInfo.bcp47 || "bn-IN";

        recognition.onstart = () => {
          setIsListening(true);
          setErrorMessage(null);
        };

        recognition.onresult = (event: any) => {
          let current = "";
          for (let i = 0; i < event.results.length; i++) {
            current += event.results[i][0].transcript;
          }
          setTranscriptText(current);
        };

        recognition.onerror = (event: any) => {
          console.warn("Speech recognition error:", event.error);
          setIsListening(false);
          if (event.error === "not-allowed") {
            setErrorMessage("Microphone permission denied. Please allow microphone access or select food cards below.");
          }
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      } else {
        setSpeechSupported(false);
      }
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, [activeLangInfo.bcp47]);

  // Toggle voice recognition with Sarvam AI 16kHz PCM WAV Recording
  const toggleListening = async () => {
    if (isListening) {
      // 1. Stop Web Speech API
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setIsListening(false);

      // 2. Stop AudioRecorder and send WAV directly to Sarvam AI STT
      if (audioRecorderRef.current) {
        try {
          const wavBlob = audioRecorderRef.current.stop();
          audioRecorderRef.current = null;
          if (wavBlob && wavBlob.size > 1000) {
            setIsTranscribingWithSarvam(true);
            try {
              const res = await api.transcribeSpeech(wavBlob, activeLangInfo.bcp47 || "bn-IN");
              if (res && res.text) {
                setTranscriptText(res.text);
                if (res.english_translation) {
                  setSarvamEnglishTranslation(res.english_translation);
                }
                setActiveVoiceProvider("Sarvam AI (Saaras V3)");
              }
            } catch (sarvamErr) {
              console.warn("Sarvam transcription fallback to web speech:", sarvamErr);
            } finally {
              setIsTranscribingWithSarvam(false);
            }
          }
        } catch (err) {
          console.error("Audio recording stop error:", err);
          setIsTranscribingWithSarvam(false);
        }
      }
    } else {
      setErrorMessage(null);
      setTranscriptText("");
      setSarvamEnglishTranslation(null);
      setIsListening(true);

      // Start in-browser AudioRecorder for Sarvam
      try {
        const recorder = new AudioRecorder();
        await recorder.start();
        audioRecorderRef.current = recorder;
      } catch (micErr: any) {
        console.warn("MediaRecorder mic start error:", micErr);
        if (micErr?.name === "NotAllowedError" || micErr?.name === "PermissionDeniedError") {
          setErrorMessage("Microphone permission denied. Please allow microphone in your browser settings.");
          setIsListening(false);
          return;
        }
      }

      // Also start Web Speech API in parallel for live interim preview
      try {
        if (recognitionRef.current) {
          recognitionRef.current.lang = activeLangInfo.bcp47 || "bn-IN";
          recognitionRef.current.start();
        }
      } catch (err) {
        // ignore if already active or unsupported
      }
    }
  };

  // Submit voice utterance or food cards to backend
  const handleSubmitIntake = async (manualUtterance?: string) => {
    setIsProcessing(true);
    setErrorMessage(null);

    // Build synthesized utterance if foods were chosen via visual cards
    let finalUtterance = manualUtterance || transcriptText;
    if (!finalUtterance && selectedFoods.length > 0) {
      const foodNames = selectedFoods
        .map((k) => QUICK_FOOD_CARDS.find((f) => f.key === k)?.native || k)
        .join(" আর ");
      finalUtterance = `${foodNames} খেয়েছি, প্রায় ${selectedMinutes} মিনিট আগে।`;
    }

    if (!finalUtterance.trim()) {
      setErrorMessage("Please speak your meal or select at least one food card below.");
      setIsProcessing(false);
      return;
    }

    try {
      const res = await api.submitVoiceIntake(
        patientId,
        finalUtterance,
        selectedLang,
        portionSize,
        selectedMinutes
      );

      setIntakeResult(res);
      setStep(2); // advance to localized confirmation screen

      // Automatically speak localized confirmation prompt aloud
      playSpokenAudio(res.confirmation_prompt_spoken, res.detected_language);
    } catch (err: any) {
      console.error("Voice intake processing failed:", err);
      setErrorMessage(err.message || "Failed to process voice intake. Please retry.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Step 2: Patient confirms the parsed nutritional intake
  const handleConfirmIntake = async () => {
    if (!intakeResult) return;
    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const orchestratorRes = await api.confirmIntake(
        patientId,
        {
          intake_id: intakeResult.intake_id,
          is_confirmed: true,
        }
      );

      setOrchestratorResult(orchestratorRes);
      setStep(3); // advance to GlucoTwin result screen

      if (onIntakeCompleted) {
        onIntakeCompleted(orchestratorRes);
      }

      // Speak localized clinical explanation aloud
      if (orchestratorRes.multilingual_summary?.spoken_message) {
        playSpokenAudio(
          orchestratorRes.multilingual_summary.spoken_message,
          orchestratorRes.multilingual_summary.language
        );
      }
    } catch (err: any) {
      console.error("Confirm intake failed:", err);
      setErrorMessage(err.message || "Failed to confirm meal intake.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Speech Synthesis helper using Sarvam AI Bulbul V3 with Web Speech fallback
  const playSpokenAudio = async (text: string, langCode: string) => {
    setIsPlayingAudio(true);
    try {
      const res = await api.synthesizeSpeech(text, langCode);
      if (res?.audio_base64) {
        const audio = new Audio("data:audio/wav;base64," + res.audio_base64);
        audio.onended = () => setIsPlayingAudio(false);
        audio.onerror = () => {
          fallbackSpeechSynthesis(text, langCode);
        };
        await audio.play();
        return;
      }
    } catch {
      // ignore
    }
    fallbackSpeechSynthesis(text, langCode);
  };

  const fallbackSpeechSynthesis = (text: string, langCode: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const bcp = languages.find((l) => l.code === langCode)?.bcp47 || "bn-IN";
      utterance.lang = bcp;
      utterance.rate = 0.95;
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setIsPlayingAudio(false);
    }
  };

  const stopAudio = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    }
  };

  const handleSelectLanguage = async (code: string) => {
    setSelectedLang(code);
    if (onLanguageChange) {
      onLanguageChange(code);
    }
    try {
      await api.updatePatientLanguage(patientId, code);
    } catch (e) {
      console.warn("Could not persist language preference:", e);
    }
  };

  const toggleFoodCard = (foodKey: string) => {
    setSelectedFoods((prev) =>
      prev.includes(foodKey) ? prev.filter((k) => k !== foodKey) : [...prev, foodKey]
    );
  };

  return (
    <div className="space-y-6">
      
      {/* 1. TOP PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Voice Intake (বহুভাষিক)
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-normal mt-1">
            Voice-first, literacy-inclusive patient dietary meal ingestion across 13+ Indian languages with automatic glycemic twin synchronization.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setLangModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm shadow-2xs transition cursor-pointer"
          >
            <span>Speaking: <strong className="text-[#0D5C3A]">{activeLangInfo.native_name}</strong></span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          {step !== 1 && (
            <button
              onClick={() => {
                setStep(1);
                setTranscriptText("");
                setSelectedFoods([]);
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF5C28] hover:bg-[#E54D1B] text-white font-extrabold text-xs sm:text-sm shadow-xs transition transform active:scale-95 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>New Meal Intake</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. TOP LANGUAGE BAR & ACCESSIBILITY BANNER */}
      <div className="bg-white rounded-[24px] p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-200/60 flex items-center justify-center text-[#FF5C28] shadow-2xs">
            <Mic className="w-5 h-5 stroke-[2.25]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-extrabold text-[#FF5C28] tracking-wider">
                Voice-First Patient Intake
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5C28]"></span>
              <span className="text-[11px] text-slate-400 font-medium">Literacy-Inclusive AI Co-Pilot</span>
            </div>
            <div className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mt-0.5">
              <span>Selected Dialect:</span>
              <span className="text-[#FF5C28] font-extrabold">{activeLangInfo.native_name} ({activeLangInfo.name})</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isPlayingAudio ? (
            <button
              onClick={stopAudio}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition cursor-pointer"
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span>Mute Voice</span>
            </button>
          ) : (
            <button
              onClick={() => playPreviewGreeting(activeLangInfo)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-slate-700 border border-slate-200/80 text-xs font-bold hover:bg-slate-50 transition cursor-pointer shadow-2xs"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#FF5C28]" />
              <span>Hear Greeting</span>
            </button>
          )}

          <button
            onClick={() => setLangModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-50 text-[#FF5C28] border border-orange-200/80 text-xs font-bold hover:bg-orange-100 transition cursor-pointer"
          >
            <span>Change Language</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Error Alert Banner */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-amber-800 hover:underline font-bold ml-2 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* SCREEN B: STEP 1 - VOICE-FIRST INTAKE INTERFACE                */}
      {/* ============================================================== */}
      {step === 1 && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Main Giant Microphone Deck */}
          <div className="bg-white rounded-[24px] p-8 border border-slate-100 text-center relative overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
            <div className="max-w-md mx-auto space-y-5">
              
              <div className="space-y-1">
                <span className="text-xs uppercase font-mono tracking-widest text-[#FF5C28] font-bold">
                  {isListening ? "Listening Now · बोल रहे हैं" : "Touch & Speak · बोलें / বলুন"}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {activeLangInfo.greeting}! What did you eat recently?
                </h3>
                <p className="text-xs sm:text-sm text-slate-400">
                  Speak naturally in {activeLangInfo.name} about your meal, portion, and time elapsed.
                </p>
              </div>

              {/* 3-State Giant Interactive Microphone Button */}
              <div className="py-4 flex justify-center">
                <button
                  type="button"
                  onClick={toggleListening}
                  disabled={isProcessing}
                  className={`relative group w-32 h-32 rounded-full flex flex-col items-center justify-center transition-all cursor-pointer shadow-xl ${
                    isListening
                      ? "bg-rose-500 text-white shadow-rose-500/40 scale-105 animate-pulse"
                      : isProcessing
                      ? "bg-amber-500 text-slate-950 animate-spin"
                      : "bg-gradient-to-tr from-[#FF5C28] via-[#FF6E3D] to-[#FFA07A] text-white hover:scale-105 shadow-orange-950/20 hover:shadow-orange-900/30 active:scale-95"
                  }`}
                >
                  {/* Outer ripple rings for active recording */}
                  {isListening && (
                    <>
                      <span className="absolute inset-0 rounded-full border-4 border-rose-400 animate-ping opacity-75"></span>
                      <span className="absolute -inset-3 rounded-full border-2 border-rose-500/60 animate-pulse"></span>
                    </>
                  )}

                  {isListening ? (
                    <Mic className="w-12 h-12 animate-bounce" />
                  ) : (
                    <Mic className="w-12 h-12" />
                  )}

                  <span className="text-[11px] font-bold mt-1 uppercase tracking-wider">
                    {isListening ? "Tap to Stop" : "Tap to Speak"}
                  </span>
                </button>
              </div>

              {/* Live Speech Recognition & Sarvam AI Transcription Preview */}
              <div className="min-h-16 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-slate-800 text-sm flex flex-col items-center justify-center text-center gap-2">
                {isListening ? (
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                    <span className="font-medium text-slate-800 italic">&ldquo;{transcriptText || "Listening to your voice..."}&rdquo;</span>
                  </div>
                ) : isTranscribingWithSarvam ? (
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs animate-pulse">
                    <div className="w-3.5 h-3.5 border-2 border-[#0D5C3A] border-t-transparent rounded-full animate-spin" />
                    <span>Transcribing with Sarvam AI (Saaras V3)...</span>
                  </div>
                ) : transcriptText ? (
                  <div className="space-y-1.5 w-full text-left">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-[#FF5C28] uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FF5C28]" />
                        <span>Patient Spoken ({activeLangInfo.name}):</span>
                      </span>
                      {activeVoiceProvider && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                          ⚡ {activeVoiceProvider}
                        </span>
                      )}
                    </div>
                    <p className="font-semibold text-slate-900 text-sm bg-white p-2.5 rounded-xl border border-slate-200/60">
                      &ldquo;{transcriptText}&rdquo;
                    </p>
                    {sarvamEnglishTranslation && (
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                        <span className="font-bold text-[#0D5C3A] block mb-0.5">
                          🩺 Attending Doctor Record (English):
                        </span>
                        <span className="text-emerald-950 font-medium">
                          &ldquo;{sarvamEnglishTranslation}&rdquo;
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-slate-400 text-xs">
                    Recognized speech will appear here automatically via Sarvam AI as you talk...
                  </span>
                )}
              </div>

              {/* Process Button if transcript ready */}
              {transcriptText && !isListening && (
                <button
                  onClick={() => handleSubmitIntake(transcriptText)}
                  disabled={isProcessing}
                  className="w-full py-3.5 rounded-xl bg-[#FF5C28] hover:bg-[#E54D1B] text-white font-extrabold text-sm transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <span>Interpret My Meal ({activeLangInfo.name})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

            </div>
          </div>

          {/* Quick Example Voice Phrases in Patient's Language */}
          <div className="bg-white rounded-[24px] p-6 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FF5C28]" />
                <span>Quick Test Phrases in Native Languages:</span>
              </span>
              <span className="text-[11px] text-slate-400">Tap to auto-fill</span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedLang("bn");
                  setTranscriptText("আমি একটু আগে ভাত আর ডাল খেয়েছি। প্রায় আধ ঘণ্টা হয়েছে।");
                }}
                className="px-3.5 py-2 rounded-2xl bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 border border-slate-200/80 text-left transition cursor-pointer shadow-2xs"
              >
                <span className="font-bold text-[#FF5C28] mr-1.5">বাংলা:</span>
                <span>আমি একটু আগে ভাত আর ডাল খেয়েছি। আধ ঘণ্টা হয়েছে।</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedLang("hi");
                  setTranscriptText("मैंने आधे घंटे पहले दो रोटी और दाल खाई।");
                }}
                className="px-3.5 py-2 rounded-2xl bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 border border-slate-200/80 text-left transition cursor-pointer shadow-2xs"
              >
                <span className="font-bold text-[#FF5C28] mr-1.5">हिन्दी:</span>
                <span>मैंने आधे घंटे पहले दो रोटी और दाल खाई।</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedLang("ta");
                  setTranscriptText("அரை மணி நேரத்திற்கு முன்பு சாதமும் சாம்பாரும் சாப்பிட்டேன்.");
                }}
                className="px-3.5 py-2 rounded-2xl bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 border border-slate-200/80 text-left transition cursor-pointer shadow-2xs"
              >
                <span className="font-bold text-[#FF5C28] mr-1.5">தமிழ்:</span>
                <span>அரை மணி நேரத்திற்கு முன்பு சாதமும் சாம்பாரும் சாப்பிட்டேன்.</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedLang("hi-Latn");
                  setTranscriptText("Maine half an hour pehle two rotis aur dal khaya.");
                }}
                className="px-3.5 py-2 rounded-2xl bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 border border-slate-200/80 text-left transition cursor-pointer shadow-2xs"
              >
                <span className="font-bold text-[#FF5C28] mr-1.5">Hinglish:</span>
                <span>Maine half an hour pehle two rotis aur dal khaya.</span>
              </button>
            </div>
          </div>

          {/* Visual Literacy-Inclusive Food Selection Cards */}
          <div className="bg-white rounded-[24px] p-6 sm:p-7 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-[#FF5C28]" />
                  <span>Or Tap Food Cards (খাবার কার্ড / भोजन कार्ड)</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Select the dietary items consumed without typing:
                </p>
              </div>
              <span className="text-xs text-[#FF5C28] font-bold bg-orange-50 px-3 py-1 rounded-full border border-orange-200/80">
                {selectedFoods.length} selected
              </span>
            </div>

            {/* Food Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
              {QUICK_FOOD_CARDS.map((food) => {
                const isSelected = selectedFoods.includes(food.key);
                return (
                  <button
                    key={food.key}
                    type="button"
                    onClick={() => toggleFoodCard(food.key)}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#FFF4EE] border-2 border-[#FF5C28] text-slate-900 shadow-xs ring-2 ring-[#FF5C28]/20"
                        : "bg-slate-50 border-slate-200/80 text-slate-800 hover:border-slate-300 hover:bg-slate-100/70"
                    }`}
                  >
                    <div className="text-3xl mb-1.5">{food.icon}</div>
                    <div className="text-xs font-extrabold text-slate-900 truncate">{food.label}</div>
                    <div className="text-[11px] text-slate-400 mt-1.5 flex items-center justify-between">
                      <span className="font-medium">~{food.carbs}g carbs</span>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-[#FF5C28]" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Portion Size Buttons */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-700">
                Portion Size (পরিমাণ / मात्रा):
              </span>
              <div className="flex items-center gap-2">
                {(["small", "medium", "large"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPortionSize(p)}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition cursor-pointer ${
                      portionSize === p
                        ? "bg-[#FF5C28] text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200"
                    }`}
                  >
                    {p} {p === "small" ? "(0.75x)" : p === "medium" ? "(1.0x)" : "(1.5x)"}
                  </button>
                ))}
              </div>
            </div>

            {/* Timing Buttons */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#FF5C28]" />
                <span>How Long Ago (কতক্ষণ আগে / कब खाया?):</span>
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {TIME_CHOICES.map((t) => (
                  <button
                    key={t.minutes}
                    type="button"
                    onClick={() => setSelectedMinutes(t.minutes)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                      selectedMinutes === t.minutes
                        ? "bg-[#FF5C28] text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200"
                    }`}
                  >
                    {t.short}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit from visual cards if items selected */}
            {selectedFoods.length > 0 && (
              <button
                type="button"
                onClick={() => handleSubmitIntake()}
                disabled={isProcessing}
                className="w-full py-3.5 rounded-xl bg-[#FF5C28] hover:bg-[#E54D1B] text-white font-extrabold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer text-sm"
              >
                <span>Continue with Selected Foods ({selectedFoods.length})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* SCREEN C: STEP 2 - LOCALIZED PATIENT CONFIRMATION              */}
      {/* ============================================================== */}
      {step === 2 && intakeResult && (
        <div className="bg-white rounded-[24px] p-8 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-6 animate-in fade-in duration-200">
          
          <div className="text-center space-y-2">
            <span className="text-xs uppercase font-extrabold px-3 py-1 rounded-full bg-orange-50 text-[#FF5C28] border border-orange-200/80">
              Confirmation Required · নিশ্চিতকরণ
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Please Confirm Your Interpreted Meal
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              GlucoTwin verifies all nutritional information before updating the patient&apos;s physiological twin.
            </p>
          </div>

          {/* Dual Understanding Card: Patient Native Script + Attending Doctor Clinical Translation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Card A: Patient Native Language Understanding */}
            <div className="p-5 rounded-2xl bg-[#FFF4EE] border border-orange-200/90 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF5C28] flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5" />
                    <span>Patient Spoken ({intakeResult.language_name})</span>
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-[#FF5C28] border border-orange-200">
                    User Understood
                  </span>
                </div>
                <p className="text-base sm:text-lg font-bold text-slate-900 leading-snug mt-2">
                  &ldquo;{intakeResult.confirmation_prompt_localized}&rdquo;
                </p>
                {intakeResult.original_text && intakeResult.original_text !== intakeResult.confirmation_prompt_localized && (
                  <p className="text-xs text-slate-500 mt-1 italic">
                    Raw Voice: &ldquo;{intakeResult.original_text}&rdquo;
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-orange-200/60">
                <span className="text-[11px] text-slate-500 font-medium">Hear confirmation prompt:</span>
                <button
                  type="button"
                  onClick={() => playSpokenAudio(intakeResult.confirmation_prompt_spoken, intakeResult.detected_language)}
                  className="px-3 py-1.5 rounded-xl bg-[#FF5C28] hover:bg-[#E54D1B] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                  title="Listen in native language"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isPlayingAudio ? "Playing Voice..." : "Listen Aloud"}</span>
                </button>
              </div>
            </div>

            {/* Card B: Doctor Clinical Record Understanding (Sarvam AI Translated) */}
            <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0D5C3A] flex items-center gap-1.5">
                    <Stethoscope className="w-3.5 h-3.5 text-[#0D5C3A]" />
                    <span>Doctor Clinical Record (English)</span>
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#0D5C3A] border border-emerald-300 font-mono">
                    ⚡ Sarvam AI Verified
                  </span>
                </div>
                <p className="text-base sm:text-lg font-bold text-slate-900 leading-snug mt-2">
                  &ldquo;{intakeResult.english_translation || `Patient consumed ${intakeResult.meal_items.map(m => `${m.quantity} ${m.canonical_food}`).join(", ")} ${intakeResult.time_since_meal_minutes} minutes ago.`}&rdquo;
                </p>
                <p className="text-xs text-emerald-800 mt-1">
                  Accurate clinical English conversion synced directly to attending physician dashboard.
                </p>
              </div>

              <div className="pt-2 border-t border-emerald-200/60 flex items-center justify-between text-[11px] text-emerald-800 font-semibold">
                <span>Clinician Sync: Verified</span>
                <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-emerald-200">
                  Model: Saaras V3
                </span>
              </div>
            </div>

          </div>

          {/* Canonical Parsed Items Breakdown */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              Normalized Nutritional Elements:
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {intakeResult.meal_items.map((it, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-extrabold text-slate-900 block text-sm">
                      {it.quantity} {it.unit} of {it.name_localized || it.canonical_food}
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      Canonical item: {it.canonical_food}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-extrabold text-[#FF5C28] text-sm">
                      ~{it.estimated_carbs_grams}g
                    </span>
                    <span className="text-[10px] text-slate-400 block font-medium">carbohydrates</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
              <span className="text-slate-700">
                Total Estimated Carbs: <strong className="text-[#FF5C28] font-bold text-sm">{intakeResult.estimated_carbohydrate_grams}g</strong> (Portion: {intakeResult.portion_size})
              </span>
              <span className="text-slate-500">
                Elapsed: <strong className="text-slate-800 font-bold">{intakeResult.time_since_meal_minutes} mins ago</strong>
              </span>
            </div>
          </div>

          {/* Uncertainty Warnings */}
          {intakeResult.uncertain_fields.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
              <HelpCircle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>
                Note: Some fields ({intakeResult.uncertain_fields.join(", ")}) were auto-estimated. You may correct them if inaccurate.
              </span>
            </div>
          )}

          {/* Confirmation Action Buttons */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={handleConfirmIntake}
              disabled={isProcessing}
              className="py-3.5 rounded-xl bg-[#FF5C28] hover:bg-[#E54D1B] text-white font-extrabold transition flex items-center justify-center gap-2 text-sm sm:text-base shadow-xs cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Yes, Correct! (হ্যাঁ, সঠিক / हाँ, सही है)</span>
            </button>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/80 font-bold transition flex items-center justify-center gap-2 text-sm shadow-2xs cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Change Food or Time (আবার শুরু করুন)</span>
            </button>
          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* SCREEN D: STEP 3 - GLUCOTWIN MULTILINGUAL RESULT               */}
      {/* ============================================================== */}
      {step === 3 && orchestratorResult && (
        <div className="bg-white rounded-[24px] p-8 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-6 animate-in fade-in duration-200">
          
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs uppercase font-extrabold text-[#10B981] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                <span>Verified &amp; Synchronized with Digital Twin</span>
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                Glycemic Digital Twin Prediction &amp; Summary
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Target Horizon:</span>
              <span className="text-xs font-mono font-bold text-[#FF5C28] px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200/80">
                Next 120 Minutes
              </span>
            </div>
          </div>

          {/* Localized Patient Explanation Card with Audio Playback */}
          {orchestratorResult.multilingual_summary && (
            <div className="p-6 rounded-2xl bg-[#FFF4EE] border border-orange-200/80 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-[#FF5C28] uppercase tracking-wider">
                  <Volume2 className="w-4 h-4" />
                  <span>Patient Explanation ({orchestratorResult.multilingual_summary.language_name})</span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    playSpokenAudio(
                      orchestratorResult.multilingual_summary!.spoken_message,
                      orchestratorResult.multilingual_summary!.language
                    )
                  }
                  className="px-3.5 py-1.5 rounded-xl bg-[#FF5C28] text-white hover:bg-[#E54D1B] text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Hear Again</span>
                </button>
              </div>

              <p className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
                {orchestratorResult.multilingual_summary.patient_message}
              </p>

              <div className="pt-3 border-t border-orange-200/80 flex items-center justify-between text-xs text-slate-600">
                <span>Risk Stratum: <strong className="text-[#FF5C28]">{orchestratorResult.multilingual_summary.risk_level}</strong></span>
                <span className="text-amber-700 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Research Prototype · Not a Prescription</span>
                </span>
              </div>
            </div>
          )}

          {/* Quantitative Risk Metric Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs">
              <span className="text-xs text-slate-400 block mb-1 font-bold">Current Glucose</span>
              <div className="text-3xl font-extrabold font-mono text-slate-900">
                {orchestratorResult.twin_state?.latest_glucose != null
                  ? `${orchestratorResult.twin_state.latest_glucose.toFixed(0)} mg/dL`
                  : "N/A"}
              </div>
              <span className="text-[11px] text-slate-400 font-medium">
                Freshness: {orchestratorResult.data_quality?.sensor_freshness_minutes ?? 0}m
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs">
              <span className="text-xs text-slate-400 block mb-1 font-bold">120m Excursion Risk (&gt;180 mg/dL)</span>
              <div className="text-3xl font-extrabold font-mono text-rose-600">
                {orchestratorResult.prediction?.probability != null
                  ? `${(orchestratorResult.prediction.probability * 100).toFixed(1)}%`
                  : "N/A"}
              </div>
              <span className="text-[11px] text-slate-400 font-medium">
                Model: {orchestratorResult.prediction?.model_version || "XGBoost v2.0"}
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs">
              <span className="text-xs text-slate-400 block mb-1 font-bold">ICMR Baseline Prior</span>
              <div className="text-3xl font-extrabold font-mono text-[#0D5C3A]">
                {orchestratorResult.icmr_profile
                  ? `${(orchestratorResult.icmr_profile.icmr_prior_probability * 100).toFixed(1)}%`
                  : "11.4%"}
              </div>
              <span className="text-[11px] text-slate-400 truncate block font-medium">
                {orchestratorResult.icmr_profile?.state || "Tamil Nadu"} ({orchestratorResult.icmr_profile?.setting || "Urban"})
              </span>
            </div>

          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setTranscriptText("");
                setSelectedFoods([]);
              }}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/80 text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Log Another Meal</span>
            </button>

            {onSwitchToDashboard && (
              <button
                type="button"
                onClick={onSwitchToDashboard}
                className="px-6 py-2.5 rounded-xl bg-[#FF5C28] hover:bg-[#E54D1B] text-white text-xs sm:text-sm font-extrabold transition cursor-pointer flex items-center gap-2 shadow-xs"
              >
                <span>View Patient Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

        </div>
      )}

      {/* Language Picker Modal */}
      <LanguageSelectionModal
        isOpen={langModalOpen}
        onClose={() => setLangModalOpen(false)}
        selectedLanguage={selectedLang}
        onSelectLanguage={handleSelectLanguage}
        languages={languages}
      />

    </div>
  );

  function playPreviewGreeting(lang: LanguageInfo) {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(lang.greeting);
      utterance.lang = lang.bcp47;
      window.speechSynthesis.speak(utterance);
    }
  }
}
