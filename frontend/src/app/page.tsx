"use client";

import React, { useState } from "react";
import { Header } from "@/components/landing/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { ProblemSection } from "@/components/landing/ProblemSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { CapabilitiesSection } from "@/components/landing/CapabilitiesSection";
import { ResearchSafetySection } from "@/components/landing/ResearchSafetySection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { ArchitectureModal } from "@/components/landing/ArchitectureModal";
import { Footer } from "@/components/landing/Footer";

export default function GlucoTwinHomepage() {
  const [architectureOpen, setArchitectureOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F5F8FC] text-slate-800 flex flex-col font-sans selection:bg-[#17BFA0]/20 selection:text-[#0D1726]">
      
      {/* 1. Header Navigation */}
      <Header onOpenArchitecture={() => setArchitectureOpen(true)} />

      {/* Main Public Page Content */}
      <main className="flex-1">
        
        {/* Section 1: Hero Section with Split Layout & Live Preview */}
        <HeroSection />

        {/* Section 2: The Problem (3 Information Blocks) */}
        <ProblemSection />

        {/* Section 3: How GlucoTwin Works (4-Step Pipeline Flow) */}
        <HowItWorksSection />

        {/* Section 4: Product Capabilities (6 Core Feature Cards) */}
        <CapabilitiesSection />

        {/* Section 5: Research & Safety Governance */}
        <ResearchSafetySection />

        {/* Final Call to Action */}
        <FinalCtaSection onOpenArchitecture={() => setArchitectureOpen(true)} />

      </main>

      {/* Interactive System Architecture Modal */}
      <ArchitectureModal
        isOpen={architectureOpen}
        onClose={() => setArchitectureOpen(false)}
      />

      {/* Footer */}
      <Footer onOpenArchitecture={() => setArchitectureOpen(true)} />

    </div>
  );
}
