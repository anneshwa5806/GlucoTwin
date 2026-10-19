"use client";

import React from "react";
import { MoreHorizontal } from "lucide-react";

interface NoteItem {
  title: string;
  description: string;
}

interface DiagnoseNotesCardProps {
  primaryDiagnosis?: string;
  notes?: NoteItem[];
}

export function DiagnoseNotesCard({
  primaryDiagnosis = "Chest Pain",
  notes,
}: DiagnoseNotesCardProps) {
  const defaultNotes: NoteItem[] = [
    {
      title: "Chest Pain or Shortness of Breath",
      description: "I've been feeling more tired lately and experiencing tightness after meals.",
    },
    {
      title: "Increased Blood Pressure",
      description: "My doctor said my blood pressure is high, and I've been feeling lightheaded and anxious lately.",
    },
  ];

  const items = notes && notes.length > 0 ? notes : defaultNotes;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3">
      
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500">Diagnose note</span>
        <button className="text-slate-400 hover:text-slate-600 p-0.5" aria-label="Menu">
          <MoreHorizontal className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Primary Headline */}
      <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
        {primaryDiagnosis}
      </h3>

      {/* List of Clinical Notes with Pink/Coral Left Accent Bar */}
      <div className="space-y-3 pt-1">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="pl-3 border-l-2 border-[#F43F5E] space-y-0.5"
          >
            <h4 className="text-xs font-bold text-slate-800">
              {item.title}
            </h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {item.description}
            </p>
          </div>
        ))}
      </div>

    </div>
  );
}
