"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { formatMinutesCompact, formatReadableDate } from "@/lib/palette";
import { DsaProblem, PlanDay, ProblemProgress } from "@/lib/types";
import { ProblemRow } from "./ProblemRow";

interface DayAccordionProps {
  day: PlanDay;
  isToday: boolean;
  defaultOpen: boolean;
  problems: DsaProblem[];
  progress: Record<string, ProblemProgress>;
  activeTimerId: string | null;
  liveTimerSeconds: number;
  onToggleComplete: (problemId: string, nextCompleted: boolean) => void;
  onUpdateTimeMinutes: (problemId: string, minutes: number) => void;
  onToggleTimer: (problemId: string) => void;
  onResetTimer: (problemId: string) => void;
  onToggleRevision: (problemId: string, nextRevision: boolean) => void;
  onUpdateNotes: (problemId: string, notes: string) => void;
}

export function DayAccordion({
  day,
  isToday,
  defaultOpen,
  problems,
  progress,
  activeTimerId,
  liveTimerSeconds,
  onToggleComplete,
  onUpdateTimeMinutes,
  onToggleTimer,
  onResetTimer,
  onToggleRevision,
  onUpdateNotes,
}: DayAccordionProps) {
  const [open, setOpen] = useState(defaultOpen);

  const solvedCount = problems.filter((p) => progress[p.id]?.completed).length;
  const allDone = problems.length > 0 && solvedCount === problems.length;

  const estMinutes = problems.reduce((sum, p) => sum + p.estimatedMinutes, 0);
  const takenMinutes = problems.reduce((sum, p) => {
    if (activeTimerId === p.id) {
      return sum + Math.round((liveTimerSeconds / 60) * 10) / 10;
    }
    return sum + (progress[p.id]?.timeTakenMinutes ?? 0);
  }, 0);

  return (
    <div
      id={`day-${day.dayNumber}`}
      className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-[#272E3C] dark:bg-[#171B23]"
    >
      {/* Day Header */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full flex-wrap items-center justify-between gap-3 bg-slate-50/70 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-slate-100/70 dark:bg-[#1D222C]/70 dark:hover:bg-[#232936]"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="text-slate-400 dark:text-slate-500">
            {open ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-heading text-sm font-extrabold text-slate-900 dark:text-slate-100">
                Day {day.dayNumber}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {formatReadableDate(day.date)}
              </span>
              {isToday && (
                <span className="rounded bg-[#EF4444] px-1.5 py-0.5 text-[11px] font-bold text-white dark:bg-[#DC2626]">
                  Today
                </span>
              )}
              <span className="hidden text-xs text-slate-400 sm:inline dark:text-slate-600">
                ·
              </span>
              <span className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">
                {day.topics.join(", ")}
              </span>
            </div>
          </div>
        </div>

        {/* Day Metrics */}
        <div className="flex items-center gap-3 text-xs">
          <span className="tabular-nums text-slate-500 dark:text-slate-400">
            Est.{" "}
            <strong className="font-semibold text-slate-700 dark:text-slate-200">
              {formatMinutesCompact(estMinutes)}
            </strong>
          </span>

          <span className="tabular-nums text-slate-500 dark:text-slate-400">
            Taken{" "}
            <strong className="font-semibold text-slate-900 dark:text-slate-100">
              {formatMinutesCompact(takenMinutes)}
            </strong>
          </span>

          <span
            className={`tabular-nums rounded-md px-2 py-0.5 font-bold ${
              allDone
                ? ""
                : "bg-slate-200 text-slate-700 dark:bg-[#272E3C] dark:text-slate-200"
            }`}
            style={
              allDone
                ? {
                    backgroundColor: "var(--pastel-mint-bg)",
                    color: "var(--pastel-mint-ink)",
                  }
                : undefined
            }
          >
            {solvedCount}/{problems.length} done
          </span>
        </div>
      </button>

      {/* Problem Table */}
      {open && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-t border-slate-200 bg-white text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-500">
                <th className="w-12 py-2.5 pl-4 pr-2">Done</th>
                <th className="py-2.5 pr-4">Problem</th>
                <th className="w-24 py-2.5 pr-4">Difficulty</th>
                <th className="w-24 py-2.5 pr-4">Est. Time</th>
                <th className="w-[260px] py-2.5 pr-4">
                  Time Taken (Manual / Timer)
                </th>
              </tr>
            </thead>
            <tbody>
              {problems.map((problem) => (
                <ProblemRow
                  key={problem.id}
                  problem={problem}
                  entry={progress[problem.id]}
                  isTimerRunning={activeTimerId === problem.id}
                  liveElapsedSeconds={
                    activeTimerId === problem.id ? liveTimerSeconds : 0
                  }
                  onToggleComplete={onToggleComplete}
                  onUpdateTimeMinutes={onUpdateTimeMinutes}
                  onToggleTimer={onToggleTimer}
                  onResetTimer={onResetTimer}
                  onToggleRevision={onToggleRevision}
                  onUpdateNotes={onUpdateNotes}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
