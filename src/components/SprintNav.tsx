"use client";

import { formatShortDate, getSprintSwatch } from "@/lib/palette";
import { PlanSprint, ProblemProgress } from "@/lib/types";

interface SprintNavProps {
  sprints: PlanSprint[];
  activeSprintIndex: number;
  onSelectSprint: (index: number) => void;
  progress: Record<string, ProblemProgress>;
}

export function SprintNav({
  sprints,
  activeSprintIndex,
  onSelectSprint,
  progress,
}: SprintNavProps) {
  return (
    <section aria-label="Sprints" className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Sprints ({sprints.length})
        </h2>
        <span className="text-xs text-slate-400 dark:text-slate-500">
          Select a sprint to inspect day-wise problems
        </span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {sprints.map((sprint, index) => {
          const swatch = getSprintSwatch(sprint.sprintNumber);
          const isActive = index === activeSprintIndex;
          const problemIds = sprint.days.flatMap((d) => d.problemIds);
          const solved = problemIds.filter(
            (id) => progress[id]?.completed
          ).length;
          const total = problemIds.length;
          const pct = total > 0 ? Math.round((solved / total) * 100) : 0;

          return (
            <button
              key={sprint.sprintNumber}
              type="button"
              onClick={() => onSelectSprint(index)}
              className={`flex min-w-[172px] shrink-0 flex-col justify-between rounded-xl p-3.5 text-left transition-colors duration-150 ${
                isActive
                  ? ""
                  : "border border-slate-200 bg-slate-50/70 hover:bg-slate-100/70 dark:border-[#272E3C] dark:bg-[#171B23] dark:hover:bg-[#1D222C]"
              }`}
              style={
                isActive
                  ? {
                      backgroundColor: swatch.bg,
                      outline: `2px solid ${swatch.ring}`,
                      outlineOffset: "-1px",
                    }
                  : undefined
              }
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-heading text-sm font-extrabold text-slate-900 dark:text-slate-100"
                  style={isActive ? { color: swatch.text } : undefined}
                >
                  {sprint.title}
                </span>
                <span
                  className="tabular-nums text-xs font-bold text-slate-600 dark:text-slate-300"
                  style={isActive ? { color: swatch.text } : undefined}
                >
                  {solved}/{total}
                </span>
              </div>

              <p
                className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400"
                style={isActive ? { color: swatch.muted } : undefined}
              >
                {formatShortDate(sprint.startDate)} –{" "}
                {formatShortDate(sprint.endDate)}
              </p>

              <p
                className="mt-1 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400"
                style={isActive ? { color: swatch.muted } : undefined}
                title={sprint.topics.join(", ")}
              >
                {sprint.topics.slice(0, 2).join(", ")}
              </p>

              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/80 dark:bg-black/30">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: swatch.bar,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
