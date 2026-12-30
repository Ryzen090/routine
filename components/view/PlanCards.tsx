"use client";

import React from "react";
import { Check } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { Note } from "@/types";

function PlanCard({
  note,
  onToggle,
  className = "",
}: {
  note: Note;
  onToggle: (noteId: string, subNoteId: string) => void;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col rounded-2xl border border-gray-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm transition-colors ${className}`}
    >
      <div className="pb-3.5 mb-3.5 border-b border-gray-100 dark:border-slate-800">
        <h3 className="text-base font-bold text-gray-900 dark:text-white tracking-tight truncate">
          {note.title}
        </h3>
        {note.content && (
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
            {note.content}
          </p>
        )}
      </div>

      <div className="space-y-2">
        {note.subNotes.map((sub) => (
          <button
            key={sub.id}
            type="button"
            onClick={() => onToggle(note.id, sub.id)}
            className={`w-full text-left flex items-start gap-3 px-3 py-2.5 rounded-xl transition-colors ${
              sub.completed
                ? "bg-gray-50/60 dark:bg-slate-800/30"
                : "bg-gray-50/80 dark:bg-slate-800/50 hover:bg-gray-100/80 dark:hover:bg-slate-800"
            }`}
          >
            <span
              className={`mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-[5px] border transition-all duration-200 ${
                sub.completed
                  ? "border-[#50D5A2] bg-[#50D5A2] text-slate-950"
                  : "border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900"
              }`}
            >
              {sub.completed && <Check className="h-3 w-3 stroke-[3]" />}
            </span>

            <div className="flex-1 min-w-0">
              <span
                className={`block text-[13px] font-medium leading-snug transition-colors ${
                  sub.completed
                    ? "text-gray-400 dark:text-slate-500 line-through"
                    : "text-gray-800 dark:text-slate-200"
                }`}
              >
                {sub.content}
              </span>

              {sub.description && sub.description.length > 0 && (
                <ul className="mt-1.5 space-y-1">
                  {sub.description.map((item, idx) => (
                    <li
                      key={idx}
                      className={`text-[11px] flex items-start gap-1.5 ${
                        sub.completed
                          ? "text-gray-300 dark:text-slate-600"
                          : "text-gray-500 dark:text-slate-400"
                      }`}
                    >
                      <span className="mt-1.5 h-1 w-1 rounded-full bg-gray-400 dark:bg-slate-500 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function PlanCards() {
  const { state, dispatch } = useApp();

  const toggleSubNote = (noteId: string, subNoteId: string) => {
    dispatch({
      type: "UPDATE_NOTE_SUBNOTE",
      payload: { noteId, subNoteId },
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
      {state.notes.map((note, index) => (
        <PlanCard
          key={note.id}
          note={note}
          onToggle={toggleSubNote}
          className={index < 2 ? "md:col-span-3" : "md:col-span-2"}
        />
      ))}
    </div>
  );
}
