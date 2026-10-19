"use client";

import React, { useState } from "react";
import { AlertTriangle, ShieldCheck, X } from "lucide-react";

export function PrototypeDisclaimer() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-xs text-amber-300 flex items-center justify-between z-50">
      <div className="flex items-center gap-2 max-w-5xl mx-auto flex-1">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
        <span className="font-semibold text-amber-200">RESEARCH & HACKATHON DEMONSTRATION PROTOTYPE:</span>
        <span className="text-amber-300/90">
          GlucoTwin utilizes synthetic physiological streams and synthetic EHR records. Not an FDA-cleared medical device. Not intended for clinical diagnostic, treatment, or automated insulin dosing decisions.
        </span>
      </div>
      <button 
        onClick={() => setDismissed(true)}
        className="text-amber-400 hover:text-amber-200 p-1 transition"
        title="Dismiss banner"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
