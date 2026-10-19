"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  Globe,
  Activity,
  CheckCircle2,
  ShieldCheck,
  Check,
  ChevronDown,
  CheckSquare,
  Square,
  Stethoscope,
  User,
} from "lucide-react";

export type AuthMode = "login" | "signup" | "forgot-password";

interface AuthExperienceProps {
  initialMode?: AuthMode;
}

export function AuthExperience({ initialMode = "login" }: AuthExperienceProps) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [role, setRole] = useState<"clinician" | "patient">("clinician");
  const [selectedPatientId, setSelectedPatientId] = useState<string>("GT-0001");

  // Form states
  const [email, setEmail] = useState("dr.sharma@glucotwin.ai");
  const [password, setPassword] = useState("doctor123");
  const [confirmPassword, setConfirmPassword] = useState("doctor123");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [language, setLanguage] = useState("English");
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  // Forgot password & validation states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [verificationCode, setVerificationCode] = useState(["", "", "", "", "", ""]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRoleToggle = (selectedRole: "clinician" | "patient") => {
    setRole(selectedRole);
    setErrorMessage(null);
    if (selectedRole === "clinician") {
      setEmail("dr.sharma@glucotwin.ai");
      setPassword("doctor123");
      setConfirmPassword("doctor123");
    } else {
      if (selectedPatientId === "GT-0001") setEmail("elena.rostova@glucotwin.ai");
      else if (selectedPatientId === "GT-0002") setEmail("marcus.vance@glucotwin.ai");
      else setEmail("sarah.chen@glucotwin.ai");
      setPassword("patient123");
      setConfirmPassword("patient123");
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (mode === "login") {
      if (!password) {
        setErrorMessage("Please enter your password.");
        return;
      }
      setIsSubmitting(true);
      setTimeout(() => {
        try {
          const userName = role === "patient" 
            ? (selectedPatientId === "GT-0001" ? "Elena Rostova" : selectedPatientId === "GT-0002" ? "Marcus Vance" : "Sarah Chen")
            : (email.split("@")[0].replace(/[^a-zA-Z0-9]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()));

          localStorage.setItem(
            "glucotwin_user",
            JSON.stringify({
              email,
              name: userName,
              role: role === "patient" ? "Patient" : "Attending Clinician",
              patientId: role === "patient" ? selectedPatientId : undefined,
              loginTime: new Date().toISOString(),
            })
          );
        } catch {
          // ignore
        }
        setIsSubmitting(false);
        if (role === "patient") {
          router.push("/patient/home");
        } else {
          router.push("/clinician/dashboard");
        }
      }, 600);
    } else if (mode === "signup") {
      if (!password || password.length < 6) {
        setErrorMessage("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Passwords do not match.");
        return;
      }
      setIsSubmitting(true);
      setTimeout(() => {
        try {
          const userName = role === "patient"
            ? (selectedPatientId === "GT-0001" ? "Elena Rostova" : selectedPatientId === "GT-0002" ? "Marcus Vance" : "Sarah Chen")
            : (email.split("@")[0].replace(/[^a-zA-Z0-9]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()));

          localStorage.setItem(
            "glucotwin_user",
            JSON.stringify({
              email,
              name: userName,
              role: role === "patient" ? "Patient" : "Attending Clinician",
              patientId: role === "patient" ? selectedPatientId : undefined,
              loginTime: new Date().toISOString(),
            })
          );
        } catch {
          // ignore
        }
        setIsSubmitting(false);
        const target = role === "patient" ? "Patient App" : "Clinician Dashboard";
        setSuccessMessage(`Account created successfully! Redirecting to ${target}...`);
        setTimeout(() => {
          if (role === "patient") {
            router.push("/patient/home");
          } else {
            router.push("/clinician/dashboard");
          }
        }, 700);
      }, 600);
    } else if (mode === "forgot-password") {
      if (codeSent) {
        setIsSubmitting(true);
        setTimeout(() => {
          setIsSubmitting(false);
          setSuccessMessage("Password reset verified! Redirecting to Log In...");
          setTimeout(() => {
            setMode("login");
            setCodeSent(false);
            setSuccessMessage(null);
          }, 1000);
        }, 600);
      } else {
        setIsSubmitting(true);
        setTimeout(() => {
          setIsSubmitting(false);
          setCodeSent(true);
          setSuccessMessage("A 6-digit recovery code has been sent to your email.");
        }, 600);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#070D09] text-slate-100 flex flex-col lg:flex-row relative overflow-hidden font-sans">
      
      {/* ========================================================
          LEFT COLUMN: The 3D Clinical Showcase (Full Screen Edge-to-Edge)
          The 3D showcase image fills the entire left screen seamlessly
         ======================================================== */}
      <div className="hidden lg:block lg:w-7/12 relative min-h-screen overflow-hidden border-r border-[#15281e] bg-[#7dd5c2]">
        
        {/* Full-bleed background showcase image */}
        <Image
          src="/showcase-hero.jpg"
          alt="GlucoTwin All-In-One Clinic Operations Management 3D Showcase"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover object-center"
        />

        {/* Ambient subtle gradient overlay for visual polish */}
        <div className="absolute inset-0 bg-gradient-to-t from-teal-950/25 via-transparent to-teal-950/10 pointer-events-none" />

        {/* Top Header Overlay */}
        <div className="absolute top-6 left-8 right-8 z-20 flex items-center justify-between pointer-events-auto">
          <Link
            href="/"
            className="flex items-center gap-2.5 group bg-white/80 hover:bg-white backdrop-blur-md px-3.5 py-1.5 rounded-2xl border border-white/60 shadow-sm transition-all"
          >
            <div className="w-8 h-8 rounded-xl bg-[#0D1726] flex items-center justify-center text-[#17BFA0] shadow-xs group-hover:scale-105 transition-transform">
              <Activity className="w-4 h-4 text-[#17BFA0]" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-tight text-[#0D1726]">
                GlucoTwin
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-white/80 backdrop-blur-md px-3.5 py-2 rounded-full border border-white/60 shadow-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            <span>Digital Twin Clinical Intelligence Platform</span>
          </div>
        </div>


      </div>

      {/* ========================================================
          RIGHT COLUMN: Sleek Dark Auth Card (Exact Image 2 Style)
          Obsidian green background with vertical striped gradient lines,
          lime/green gradient CTA button, exact fields and spacing.
         ======================================================== */}
      <div className="w-full lg:w-5/12 flex flex-col justify-between p-6 sm:p-10 xl:p-12 relative bg-[#070D09]">
        
        {/* Vertical subtle striped green ambient background (Matching Image 2) */}
        <div
          className="absolute inset-0 pointer-events-none opacity-40"
          style={{
            background:
              "repeating-linear-gradient(90deg, #070D09, #070D09 40px, #0A160E 40px, #0A160E 80px)",
          }}
        />
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

        {/* TOP BAR: Language Selector + Logo + Back Button */}
        <div className="relative z-10 flex items-center justify-between w-full">
          {mode === "login" ? (
            /* Language Selector Dropdown */
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0E1B13] border border-emerald-900/60 text-xs text-slate-300 hover:text-white transition cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span>{language}</span>
                <ChevronDown className="w-3 h-3 text-slate-400 ml-0.5" />
              </button>

              {langMenuOpen && (
                <div className="absolute top-full left-0 mt-2 w-36 bg-[#0B150E] border border-emerald-800/80 rounded-xl shadow-2xl overflow-hidden py-1 z-50">
                  {["English", "हिन्दी (Hindi)", "বাংলা (Bengali)"].map((lang) => (
                    <button
                      key={lang}
                      onClick={() => {
                        setLanguage(lang.split(" ")[0]);
                        setLangMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-emerald-950/60 hover:text-emerald-300 flex items-center justify-between"
                    >
                      <span>{lang}</span>
                      {language === lang.split(" ")[0] && (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Circular Back Button (For Sign Up & Forgot Password) */
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMessage(null);
                setSuccessMessage(null);
                setCodeSent(false);
              }}
              className="w-10 h-10 rounded-full bg-[#0D1A12] border border-emerald-800/60 flex items-center justify-center text-slate-200 hover:text-white hover:border-emerald-500/80 transition cursor-pointer"
              aria-label="Back to login"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

          {/* Logo on the top right (Matching the green box mark in Image 2) */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#2ee26a] to-[#a3e635] flex items-center justify-center text-slate-950 shadow-md shadow-emerald-500/20">
              <Activity className="w-4 h-4 text-slate-950 stroke-[2.75]" />
            </div>
            <span className="text-base font-bold tracking-tight text-white group-hover:text-emerald-300 transition-colors">
              GlucoTwin
            </span>
          </Link>
        </div>

        {/* AUTH FORM CARD CONTAINER */}
        <div className="relative z-10 my-auto py-8 max-w-sm sm:max-w-md w-full mx-auto">
          
          {/* Header Title & Subtitle */}
          <div className="space-y-1.5 mb-7">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {mode === "login" && "Welcome Back"}
              {mode === "signup" && "Create Account"}
              {mode === "forgot-password" && "Forgot Password"}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 font-normal">
              {mode === "login" && "Login to view daily glycemic updates."}
              {mode === "signup" && "Create your account for daily updates."}
              {mode === "forgot-password" && "Reset your password to access GlucoTwin."}
            </p>
          </div>

          {/* Alert / Notification Feedback */}
          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-in fade-in">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* 2-WAY ROLE SELECTOR: DOCTOR VS PATIENT */}
          {(mode === "login" || mode === "signup") && (
            <div className="mb-5 space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Choose Access Role / প্রবেশের ধরন
              </label>
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#0B150E] border border-[#16271D]">
                <button
                  type="button"
                  onClick={() => handleRoleToggle("clinician")}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    role === "clinician"
                      ? "bg-gradient-to-r from-[#0D5C3A] to-[#10B981] text-white shadow-md shadow-emerald-950/40"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Stethoscope className="w-3.5 h-3.5" />
                  <span>Doctor / Clinician</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRoleToggle("patient")}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    role === "patient"
                      ? "bg-gradient-to-r from-[#0D5C3A] to-[#10B981] text-white shadow-md shadow-emerald-950/40"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Patient (রোগী সেবা)</span>
                </button>
              </div>

              {/* Role Context Subtitle */}
              <p className="text-[11px] text-[#5A7063] px-1">
                {role === "clinician"
                  ? "Direct entry to Doctor Telemetry Cockpit, AI Agents & SHAP explanations."
                  : "Direct entry to simple Multilingual Patient App with voice meal intake."}
              </p>
            </div>
          )}

          {/* FORM */}
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            
            {/* PATIENT PROFILE QUICK PICKER (In Patient Mode) */}
            {role === "patient" && (mode === "login" || mode === "signup") && (
              <div className="space-y-1.5">
                <label className="text-xs font-normal text-slate-300 block">
                  Patient Identity (রোগীর প্রোফাইল)
                </label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => {
                    const pid = e.target.value;
                    setSelectedPatientId(pid);
                    if (pid === "GT-0001") setEmail("elena.rostova@glucotwin.ai");
                    else if (pid === "GT-0002") setEmail("marcus.vance@glucotwin.ai");
                    else setEmail("sarah.chen@glucotwin.ai");
                  }}
                  className="w-full px-4 py-3 bg-[#0B130E] border border-[#16271D] focus:border-[#2ee26a] focus:ring-1 focus:ring-[#2ee26a]/30 rounded-2xl text-xs sm:text-sm text-slate-100 outline-hidden cursor-pointer"
                >
                  <option value="GT-0001">Elena Rostova (GT-0001 · বাংলা · High Excursion Risk)</option>
                  <option value="GT-0002">Marcus Vance (GT-0002 · English · Pre-diabetes / Metabolic)</option>
                  <option value="GT-0003">Sarah Chen (GT-0003 · हिन्दी · Controlled)</option>
                </select>
              </div>
            )}

            {/* EMAIL FIELD (Present in all 3 modes) */}
            <div className="space-y-1.5">
              <label className="text-xs font-normal text-slate-300 block">
                {role === "patient" ? "Patient Email" : "Doctor Email"}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4 text-[#5A7063]" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full pl-10 pr-4 py-3.5 bg-[#0B130E] border border-[#16271D] focus:border-[#2ee26a] focus:ring-1 focus:ring-[#2ee26a]/30 rounded-2xl text-sm text-slate-100 placeholder:text-[#4A5E52] transition outline-hidden"
                />
              </div>
            </div>

            {/* PASSWORD FIELD (In Login and Sign Up) */}
            {(mode === "login" || mode === "signup") && (
              <div className="space-y-1.5">
                <label className="text-xs font-normal text-slate-300 block">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4 text-[#5A7063]" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your Password"
                    required
                    className="w-full pl-10 pr-10 py-3.5 bg-[#0B130E] border border-[#16271D] focus:border-[#2ee26a] focus:ring-1 focus:ring-[#2ee26a]/30 rounded-2xl text-sm text-slate-100 placeholder:text-[#4A5E52] transition outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#5A7063] hover:text-slate-300 transition cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* CONFIRM PASSWORD FIELD (In Sign Up) */}
            {mode === "signup" && (
              <div className="space-y-1.5">
                <label className="text-xs font-normal text-slate-300 block">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock className="w-4 h-4 text-[#5A7063]" />
                  </div>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your Password"
                    required
                    className="w-full pl-10 pr-10 py-3.5 bg-[#0B130E] border border-[#16271D] focus:border-[#2ee26a] focus:ring-1 focus:ring-[#2ee26a]/30 rounded-2xl text-sm text-slate-100 placeholder:text-[#4A5E52] transition outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#5A7063] hover:text-slate-300 transition cursor-pointer"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* REMEMBER ME & FORGOT PASSWORD ROW (In Login) */}
            {mode === "login" && (
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none text-[#718579] hover:text-slate-300">
                  <span
                    onClick={() => setRememberMe(!rememberMe)}
                    className="cursor-pointer"
                  >
                    {rememberMe ? (
                      <CheckSquare className="w-4 h-4 text-[#2ee26a]" />
                    ) : (
                      <Square className="w-4 h-4 text-[#4A5E52]" />
                    )}
                  </span>
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot-password");
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                  className="text-[#8B9E93] hover:text-[#2ee26a] transition cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            {/* 6-DIGIT CODE VERIFICATION (Forgot Password after Code Sent) */}
            {mode === "forgot-password" && codeSent && (
              <div className="space-y-2 pt-2 animate-in fade-in">
                <label className="text-xs font-normal text-slate-300 block">
                  Enter 6-Digit Verification Code
                </label>
                <div className="flex justify-between gap-2">
                  {verificationCode.map((digit, index) => (
                    <input
                      key={index}
                      id={`code-input-${index}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => {
                        const val = e.target.value;
                        const newCode = [...verificationCode];
                        newCode[index] = val;
                        setVerificationCode(newCode);
                        if (val && index < 5) {
                          const nextInput = document.getElementById(`code-input-${index + 1}`);
                          nextInput?.focus();
                        }
                      }}
                      className="w-11 h-12 text-center text-lg font-mono font-bold bg-[#0B130E] border border-[#16271D] focus:border-[#2ee26a] rounded-xl text-white outline-hidden"
                    />
                  ))}
                </div>
                <div className="flex justify-between text-[11px] text-[#718579] pt-1">
                  <span>Didn&apos;t receive code?</span>
                  <button
                    type="button"
                    onClick={() => setSuccessMessage("New verification code sent!")}
                    className="text-[#2ee26a] hover:underline cursor-pointer"
                  >
                    Resend Code
                  </button>
                </div>
              </div>
            )}

            {/* PRIMARY CTA BUTTON (Vibrant Lime-to-Green Gradient from Image 2) */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 px-4 rounded-2xl bg-gradient-to-r from-[#2ee26a] to-[#a3e635] text-[#061209] font-bold text-sm tracking-wide shadow-lg shadow-emerald-950/60 hover:brightness-105 active:scale-[0.99] transition transform cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-[#061209] border-t-transparent rounded-full animate-spin" />
                    <span>Processing...</span>
                  </span>
                ) : (
                  <span>
                    {mode === "login" && "Log In"}
                    {mode === "signup" && "Create Account"}
                    {mode === "forgot-password" && (codeSent ? "Verify & Reset Password" : "Send Code")}
                  </span>
                )}
              </button>
            </div>


          </form>

          {/* FOOTER SWITCHER (Matching Image 2 footer text) */}
          <div className="mt-7 text-center text-xs text-[#718579]">
            {mode === "login" && (
              <p>
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                  className="font-semibold text-white hover:text-[#2ee26a] transition cursor-pointer"
                >
                  Create an account
                </button>
              </p>
            )}

            {mode === "signup" && (
              <p>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                  className="font-semibold text-white hover:text-[#2ee26a] transition cursor-pointer"
                >
                  Login
                </button>
              </p>
            )}

            {mode === "forgot-password" && (
              <p>
                Remembered your password?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                  className="font-semibold text-white hover:text-[#2ee26a] transition cursor-pointer"
                >
                  Back to Login
                </button>
              </p>
            )}
          </div>

        </div>

        {/* Bottom Safety / Research Disclaimer */}
        <div className="relative z-10 text-center text-[10px] text-[#4A5E52]">
          Research Prototype Demonstration · End-to-End Encrypted Healthcare Telemetry
        </div>

      </div>

    </div>
  );
}
