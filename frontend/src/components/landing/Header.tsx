"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Activity, Menu, X, ShieldCheck } from "lucide-react";

interface HeaderProps {
  onOpenArchitecture?: () => void;
}

export function Header({ onOpenArchitecture }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#F5F8FC]/90 backdrop-blur-md border-b border-[#E2E8F0] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Left: GlucoTwin Logo & Wordmark */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#0D1726] flex items-center justify-center text-[#17BFA0] shadow-sm group-hover:bg-[#132034] transition">
              {/* Dual helix / twin node symbol */}
              <div className="relative flex items-center justify-center">
                <Activity className="w-5 h-5 text-[#17BFA0]" />
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#17BFA0] ring-2 ring-[#0D1726]" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-[#0D1726]">
                GlucoTwin
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a
            href="#product"
            className="hover:text-[#0D1726] transition-colors"
          >
            Product
          </a>
          <a
            href="#how-it-works"
            className="hover:text-[#0D1726] transition-colors"
          >
            How It Works
          </a>
          <a
            href="#capabilities"
            className="hover:text-[#0D1726] transition-colors"
          >
            Capabilities
          </a>
          <a
            href="#research-safety"
            className="hover:text-[#0D1726] transition-colors flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#17BFA0]" />
            Research &amp; Safety
          </a>
        </nav>

        {/* Right: Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href="/language"
            className="text-xs font-semibold px-3 py-1.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
          >
            Language / ভাষা
          </Link>
          <Link
            href="/login"
            className="text-xs font-semibold px-4 py-1.5 rounded-xl bg-[#0D1726] text-white hover:bg-[#0D5C3A] shadow-xs transition-all duration-200"
          >
            Log In
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/login"
            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#0D1726] text-white"
          >
            Log In
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-200/60"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#E2E8F0] bg-white px-4 pt-3 pb-5 space-y-3 shadow-lg">
          <nav className="flex flex-col space-y-2 text-sm font-medium text-slate-700">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-1.5 rounded-md font-semibold text-[#0D1726] hover:bg-[#F5F8FC]"
            >
              Log In
            </Link>
            <a
              href="#product"
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-1.5 rounded-md hover:bg-[#F5F8FC]"
            >
              Product
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-1.5 rounded-md hover:bg-[#F5F8FC]"
            >
              How It Works
            </a>
            <a
              href="#capabilities"
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-1.5 rounded-md hover:bg-[#F5F8FC]"
            >
              Capabilities
            </a>
            <a
              href="#research-safety"
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-1.5 rounded-md hover:bg-[#F5F8FC]"
            >
              Research &amp; Safety
            </a>
          </nav>
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <Link
              href="/login"
              className="w-full text-center py-2.5 rounded-lg bg-[#0D1726] font-semibold text-xs text-white"
            >
              Log In to Clinician Platform
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
