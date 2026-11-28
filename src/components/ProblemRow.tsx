"use client";

import { useEffect, useState } from "react";
import {
  Bookmark,
  Check,
  ExternalLink,
  FileText,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { formatTimerDisplay, getDifficultyStyle } from "@/lib/palette";
import { DsaProblem, ProblemProgress } from "@/lib/types";

interface ProblemRowProps {
  problem: DsaProblem;
  entry?: ProblemProgress;
  isTimerRunning: boolean;
  liveElapsedSeconds: number;
  onToggleComplete: (problemId: string, nextCompleted: boolean) => void;
  onUpdateTimeMinutes: (problemId: string, minutes: number) => void;
  onToggleTimer: (problemId: string) => void;
  onResetTimer: (problemId: string) => void;
  onToggleRevision: (problemId: string, nextRevision: boolean) => void;
  onUpdateNotes: (problemId: string, notes: string) => void;
}

export function ProblemRow({
  problem,
  entry,
  isTimerRunning,
  liveElapsedSeconds,
  onToggleComplete,
  onUpdateTimeMinutes,
  onToggleTimer,
  onResetTimer,
  onToggleRevision,
  onUpdateNotes,
}: ProblemRowProps) {
  const completed = entry?.completed ?? false;
  const needsRevision = entry?.needsRevision ?? false;
  const savedMinutes = entry?.timeTakenMinutes ?? 0;
  const savedSeconds = entry?.timerElapsedSeconds ?? 0;
  const savedNotes = entry?.notes ?? "";

  const [manualInput, setManualInput] = useState<string>(
    savedMinutes > 0 ? String(savedMinutes) : ""
  );
  const [editingInput, setEditingInput] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState(savedNotes);

  useEffect(() => {
    if (!editingInput) {
      setManualInput(savedMinutes > 0 ? String(savedMinutes) : "");
    }
  }, [savedMinutes, editingInput]);

  useEffect(() => {
    setNotesDraft(savedNotes);
  }, [savedNotes]);

  const diffStyle = getDifficultyStyle(problem.difficulty);
  const displaySeconds = isTimerRunning ? liveElapsedSeconds : savedSeconds;
  const effectiveMinutes = isTimerRunning
    ? Math.round((liveElapsedSeconds / 60) * 10) / 10
    : savedMinutes;

  const deltaMinutes =
    effectiveMinutes > 0
      ? Math.round(effectiveMinutes - problem.estimatedMinutes)
      : null;

  function commitManualTime() {
    setEditingInput(false);
    const trimmed = manualInput.trim();
    if (trimmed === "") {
      if (savedMinutes !== 0) {
        onUpdateTimeMinutes(problem.id, 0);
      }
      return;
    }
    const parsed = parseFloat(trimmed);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      const clamped = Math.min(999, Math.round(parsed * 10) / 10);
      setManualInput(clamped > 0 ? String(clamped) : "");
      if (clamped !== savedMinutes) {
        onUpdateTimeMinutes(problem.id, clamped);
      }
    } else {
      setManualInput(savedMinutes > 0 ? String(savedMinutes) : "");
    }
  }

  return (
    <>
      <tr
        className={`border-t border-slate-100 transition-colors duration-150 dark:border-[#232A38] ${
          completed
            ? "bg-slate-50/70 dark:bg-[#141820]"
            : "bg-white hover:bg-slate-50/50 dark:bg-[#171B23] dark:hover:bg-[#1D222C]/70"
        }`}
      >
        {/* Status Checkbox */}
        <td className="w-12 py-3.5 pl-4 pr-2 align-middle">
          <button
            type="button"
            role="checkbox"
            aria-checked={completed}
            aria-label={`Mark ${problem.title} as ${completed ? "incomplete" : "complete"}`}
            onClick={() => onToggleComplete(problem.id, !completed)}
            className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors duration-150 ${
              completed
                ? "border-[#0A8754] bg-[#0A8754] text-white dark:border-[#10B981] dark:bg-[#10B981] dark:text-[#081A12]"
                : "border-slate-300 bg-white text-transparent hover:border-slate-400 dark:border-slate-600 dark:bg-[#11141A] dark:hover:border-slate-500"
            }`}
          >
            {completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
          </button>
        </td>

        {/* Problem Title + Link + Subtopic */}
        <td className="py-3.5 pr-4 align-middle">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={problem.practiceUrl}
              target="_blank"
              rel="noreferrer"
              className={`group inline-flex items-center gap-1.5 text-sm font-semibold transition-colors duration-150 ${
                completed
                  ? "text-slate-500 line-through dark:text-slate-500"
                  : "text-slate-900 hover:text-[#1D5CE0] dark:text-slate-100 dark:hover:text-[#93C5FD]"
              }`}
            >
              <span>{problem.title}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-colors duration-150 group-hover:text-[#1D5CE0] dark:text-slate-500 dark:group-hover:text-[#93C5FD]" />
            </a>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onToggleRevision(problem.id, !needsRevision)}
                title={
                  needsRevision
                    ? "Remove revision flag"
                    : "Mark for revision later"
                }
                className="rounded p-1 text-slate-400 transition-colors duration-150 hover:bg-slate-100 dark:text-slate-500 dark:hover:bg-[#232936]"
                style={
                  needsRevision
                    ? {
                        color: "var(--pastel-amber-ink)",
                        backgroundColor: "var(--pastel-amber-bg)",
                      }
                    : undefined
                }
              >
                <Bookmark className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setShowNotes((prev) => !prev)}
                title="Add or view personal notes"
                className="rounded p-1 text-slate-400 transition-colors duration-150 hover:bg-slate-100 dark:text-slate-500 dark:hover:bg-[#232936]"
                style={
                  savedNotes
                    ? {
                        color: "var(--pastel-blue-ink)",
                        backgroundColor: "var(--pastel-blue-bg)",
                      }
                    : undefined
                }
              >
                <FileText className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{problem.topic}</span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span>{problem.subtopic}</span>
          </div>
        </td>

        {/* Difficulty Badge */}
        <td className="w-24 whitespace-nowrap py-3.5 pr-4 align-middle">
          <span
            className="inline-block rounded-md px-2 py-0.5 text-xs font-bold"
            style={{ backgroundColor: diffStyle.bg, color: diffStyle.text }}
          >
            {problem.difficulty}
          </span>
        </td>

        {/* Estimated Time */}
        <td className="w-24 whitespace-nowrap py-3.5 pr-4 align-middle">
          <span className="tabular-nums text-xs font-semibold text-slate-700 dark:text-slate-300">
            {problem.estimatedMinutes} min
          </span>
        </td>

        {/* Time Taken (Manual Input + Stopwatch Timer) */}
        <td className="w-[260px] whitespace-nowrap py-3.5 pr-4 align-middle">
          <div className="flex items-center gap-2">
            {/* Manual Minutes Input */}
            <div className="relative flex items-center">
              <input
                type="number"
                min={0}
                max={999}
                step={1}
                aria-label={`Time taken in minutes for ${problem.title}`}
                placeholder="0"
                value={
                  isTimerRunning
                    ? String(Math.round((liveElapsedSeconds / 60) * 10) / 10)
                    : manualInput
                }
                disabled={isTimerRunning}
                onFocus={() => setEditingInput(true)}
                onChange={(e) => setManualInput(e.target.value)}
                onBlur={commitManualTime}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    (e.target as HTMLInputElement).blur();
                  }
                }}
                className="tabular-nums w-16 rounded-md border border-slate-200 bg-white py-1 pl-2 pr-6 text-xs font-semibold text-slate-800 placeholder:text-slate-300 transition-colors duration-150 focus:border-[#1D5CE0] focus:outline-none disabled:bg-slate-50 disabled:text-slate-500 dark:border-[#272E3C] dark:bg-[#11141A] dark:text-slate-100 dark:placeholder:text-slate-600 dark:focus:border-[#60A5FA] dark:disabled:bg-[#141820] dark:disabled:text-slate-500"
              />
              <span className="pointer-events-none absolute right-2 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                m
              </span>
            </div>

            {/* Stopwatch Button */}
            <button
              type="button"
              onClick={() => onToggleTimer(problem.id)}
              title={
                isTimerRunning
                  ? "Pause timer & save time taken"
                  : "Start timer for this problem"
              }
              className={`tabular-nums inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors duration-150 ${
                isTimerRunning
                  ? ""
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#272E3C] dark:bg-[#11141A] dark:text-slate-200 dark:hover:bg-[#1D222C]"
              }`}
              style={
                isTimerRunning
                  ? {
                      backgroundColor: "var(--pastel-amber-bg)",
                      borderColor: "var(--pastel-amber-bar)",
                      color: "var(--pastel-amber-ink)",
                    }
                  : undefined
              }
            >
              {isTimerRunning ? (
                <Pause className="h-3 w-3 fill-current" />
              ) : (
                <Play className="h-3 w-3 fill-current" />
              )}
              <span>
                {displaySeconds > 0
                  ? formatTimerDisplay(displaySeconds)
                  : "Timer"}
              </span>
            </button>

            {/* Reset Timer */}
            {displaySeconds > 0 && !isTimerRunning && (
              <button
                type="button"
                onClick={() => onResetTimer(problem.id)}
                title="Reset recorded time"
                className="rounded p-1 text-slate-400 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-600 dark:text-slate-500 dark:hover:bg-[#232936] dark:hover:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}

            {/* Delta vs Estimated */}
            {deltaMinutes !== null && !isTimerRunning && (
              <span
                className="tabular-nums rounded px-1.5 py-0.5 text-[11px] font-bold"
                style={
                  deltaMinutes <= 0
                    ? {
                        backgroundColor: "var(--pastel-mint-bg)",
                        color: "var(--pastel-mint-ink)",
                      }
                    : {
                        backgroundColor: "var(--pastel-peach-bg)",
                        color: "var(--pastel-peach-ink)",
                      }
                }
                title={
                  deltaMinutes <= 0
                    ? "Solved within estimated time"
                    : "Took longer than estimated time"
                }
              >
                {deltaMinutes <= 0 ? `${deltaMinutes}m` : `+${deltaMinutes}m`}
              </span>
            )}
          </div>
        </td>
      </tr>

      {/* Optional Inline Notes Drawer */}
      {showNotes && (
        <tr className="bg-slate-50/70 dark:bg-[#141820]">
          <td colSpan={5} className="px-4 pb-4 pt-1">
            <div className="ml-8 rounded-lg border border-slate-200 bg-white p-3 dark:border-[#272E3C] dark:bg-[#171B23]">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Approach / Revision Notes
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateNotes(problem.id, notesDraft);
                    setShowNotes(false);
                  }}
                  className="text-xs font-semibold hover:underline"
                  style={{ color: "var(--pastel-blue-ink)" }}
                >
                  Save &amp; Close
                </button>
              </div>
              <textarea
                rows={2}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                onBlur={() => {
                  if (notesDraft !== savedNotes) {
                    onUpdateNotes(problem.id, notesDraft);
                  }
                }}
                placeholder="Write key intuition, edge cases, or time/space complexity..."
                className="w-full resize-y rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#1D5CE0] focus:outline-none dark:border-[#272E3C] dark:bg-[#11141A] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#60A5FA]"
              />
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
