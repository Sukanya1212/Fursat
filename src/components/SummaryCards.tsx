"use client";

import { ArrowRight } from "lucide-react";
import { DSA_PROBLEM_MAP } from "@/data/dsa-problems";
import {
  CORAL_ACCENT,
  formatMinutesCompact,
  formatShortDate,
} from "@/lib/palette";
import { PlanConfig, PlanSprint, ProblemProgress } from "@/lib/types";

interface SummaryCardsProps {
  sprints: PlanSprint[];
  progress: Record<string, ProblemProgress>;
  planConfig: PlanConfig;
  activeSprintIndex: number;
  onJumpToNextDay: () => void;
}

export function SummaryCards({
  sprints,
  progress,
  planConfig,
  activeSprintIndex,
  onJumpToNextDay,
}: SummaryCardsProps) {
  const allDays = sprints.flatMap((s) => s.days);
  const allProblemIds = allDays.flatMap((d) => d.problemIds);
  const totalProblems = allProblemIds.length;

  let solvedCount = 0;
  let totalEstForLogged = 0;
  let totalTakenMinutes = 0;
  let remainingEstMinutes = 0;

  for (const id of allProblemIds) {
    const prob = DSA_PROBLEM_MAP[id];
    const entry = progress[id];
    const est = prob?.estimatedMinutes ?? 0;

    if (entry?.completed) {
      solvedCount += 1;
    } else {
      remainingEstMinutes += est;
    }

    if (entry && (entry.completed || entry.timeTakenMinutes > 0)) {
      totalEstForLogged += est;
      totalTakenMinutes += entry.timeTakenMinutes;
    }
  }

  const pct =
    totalProblems > 0 ? Math.round((solvedCount / totalProblems) * 100) : 0;

  const activeSprint = sprints[activeSprintIndex] ?? sprints[0];
  const activeSprintIds = activeSprint
    ? activeSprint.days.flatMap((d) => d.problemIds)
    : [];
  const activeSprintSolved = activeSprintIds.filter(
    (id) => progress[id]?.completed
  ).length;

  const nextPendingDay =
    allDays.find((d) => d.problemIds.some((id) => !progress[id]?.completed)) ??
    allDays[allDays.length - 1];

  const timeDelta = Math.round(totalTakenMinutes - totalEstForLogged);

  return (
    <section
      aria-label="Preparation summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {/* Card 1: Overall Progress (Coolors Cyan) */}
      <div
        className="flex flex-col justify-between rounded-xl p-5"
        style={{ backgroundColor: "var(--pastel-cyan-bg)" }}
      >
        <div>
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: "var(--pastel-cyan-muted)" }}
          >
            Overall Progress
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className="font-heading tabular-nums text-3xl font-extrabold tracking-tight"
              style={{ color: "var(--pastel-cyan-ink)" }}
            >
              {solvedCount}
              <span className="text-lg font-bold opacity-75">
                /{totalProblems}
              </span>
            </span>
            <span
              className="tabular-nums text-sm font-bold"
              style={{ color: "var(--pastel-cyan-ink)" }}
            >
              ({pct}%)
            </span>
          </div>
          <p
            className="mt-1 text-xs font-medium"
            style={{ color: "var(--pastel-cyan-muted)" }}
          >
            {formatMinutesCompact(remainingEstMinutes)} estimated remaining
          </p>
        </div>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/60 dark:bg-black/30">
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{ width: `${pct}%`, backgroundColor: "var(--pastel-cyan-bar)" }}
          />
        </div>
      </div>

      {/* Card 2: Time Taken vs Estimated (Coolors Periwinkle Blue) */}
      <div
        className="flex flex-col justify-between rounded-xl p-5"
        style={{ backgroundColor: "var(--pastel-blue-bg)" }}
      >
        <div>
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: "var(--pastel-blue-muted)" }}
          >
            Time Taken vs Est.
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className="font-heading tabular-nums text-3xl font-extrabold tracking-tight"
              style={{ color: "var(--pastel-blue-ink)" }}
            >
              {formatMinutesCompact(totalTakenMinutes)}
            </span>
            <span
              className="tabular-nums text-sm font-semibold opacity-80"
              style={{ color: "var(--pastel-blue-muted)" }}
            >
              / {formatMinutesCompact(totalEstForLogged)} est
            </span>
          </div>
          <p
            className="mt-1 text-xs font-medium"
            style={{ color: "var(--pastel-blue-muted)" }}
          >
            {totalEstForLogged === 0
              ? "Log time or start a problem timer"
              : timeDelta <= 0
                ? `${Math.abs(timeDelta)}m ahead of estimated pace`
                : `${timeDelta}m above estimated pace`}
          </p>
        </div>
        <p
          className="mt-4 text-xs font-bold uppercase tracking-wider"
          style={{ color: "var(--pastel-blue-ink)" }}
        >
          Est. &amp; Actual tracked per question
        </p>
      </div>

      {/* Card 3: Active Sprint (Coolors Lavender) */}
      <div
        className="flex flex-col justify-between rounded-xl p-5"
        style={{ backgroundColor: "var(--pastel-lavender-bg)" }}
      >
        <div>
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: "var(--pastel-lavender-muted)" }}
          >
            Selected Sprint
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className="font-heading text-3xl font-extrabold tracking-tight"
              style={{ color: "var(--pastel-lavender-ink)" }}
            >
              {activeSprint ? activeSprint.title : "—"}
            </span>
            <span
              className="tabular-nums text-sm font-bold"
              style={{ color: "var(--pastel-lavender-ink)" }}
            >
              of {sprints.length}
            </span>
          </div>
          <p
            className="mt-1 text-xs font-medium"
            style={{ color: "var(--pastel-lavender-muted)" }}
          >
            {activeSprint
              ? `${formatShortDate(activeSprint.startDate)} – ${formatShortDate(activeSprint.endDate)} · ${activeSprintSolved}/${activeSprintIds.length} done`
              : "No sprint scheduled"}
          </p>
        </div>
        <p
          className="mt-4 truncate text-xs font-semibold"
          style={{ color: "var(--pastel-lavender-ink)" }}
          title={activeSprint?.topics.join(", ")}
        >
          {activeSprint ? activeSprint.topics.slice(0, 3).join(" · ") : ""}
        </p>
      </div>

      {/* Card 4: Daily Focus Highlight (Coolors Coral Red Accent) */}
      <div
        className="flex flex-col justify-between rounded-xl p-5"
        style={{ backgroundColor: CORAL_ACCENT.bg, color: CORAL_ACCENT.text }}
      >
        <div>
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: CORAL_ACCENT.muted }}
          >
            Daily Study Target
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-heading tabular-nums text-3xl font-extrabold tracking-tight">
              {planConfig.dailyHours}h
            </span>
            <span
              className="text-sm font-semibold"
              style={{ color: CORAL_ACCENT.muted }}
            >
              / day · {planConfig.studyDaysPerWeek}d/wk
            </span>
          </div>
          <p
            className="mt-1 text-xs font-medium"
            style={{ color: CORAL_ACCENT.muted }}
          >
            {nextPendingDay
              ? `Next up: Day ${nextPendingDay.dayNumber} (${formatShortDate(nextPendingDay.date)}) · ${nextPendingDay.problemIds.length} problems`
              : "All scheduled problems completed!"}
          </p>
        </div>

        {nextPendingDay && (
          <button
            type="button"
            onClick={onJumpToNextDay}
            className="mt-4 inline-flex items-center justify-between text-xs font-bold uppercase tracking-wider text-white transition-opacity duration-150 hover:opacity-85"
          >
            <span>Jump to Day {nextPendingDay.dayNumber}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </section>
  );
}
