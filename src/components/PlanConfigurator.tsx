"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Calendar, Clock, Layers } from "lucide-react";
import { DSA_PROBLEMS } from "@/data/dsa-problems";
import { formatMinutesCompact, formatReadableDate } from "@/lib/palette";
import { filterProblemsByLevel, previewPlanStats } from "@/lib/scheduler";
import { LevelTier, PlanApiResponse, PlanConfig } from "@/lib/types";

interface PlanConfiguratorProps {
  initialConfig: PlanConfig | null;
  hasExistingPlan: boolean;
  onGenerated: (payload: PlanApiResponse) => void;
  onCancel?: () => void;
}

const LEVELS: {
  id: LevelTier;
  title: string;
  subtitle: string;
  bg: string;
  text: string;
  muted: string;
}[] = [
  {
    id: "Beginner",
    title: "Beginner",
    subtitle: "Basics, Hashing, Sorting through Trees, Graphs & DP.",
    bg: "var(--pastel-cyan-bg)",
    text: "var(--pastel-cyan-ink)",
    muted: "var(--pastel-cyan-muted)",
  },
  {
    id: "Intermediate",
    title: "Intermediate",
    subtitle: "Skips intro basics; focuses on core SDE & A2Z patterns.",
    bg: "var(--pastel-blue-bg)",
    text: "var(--pastel-blue-ink)",
    muted: "var(--pastel-blue-muted)",
  },
  {
    id: "Advanced",
    title: "Advanced",
    subtitle: "High-yield Medium & Hard interview questions for revision.",
    bg: "var(--pastel-lavender-bg)",
    text: "var(--pastel-lavender-ink)",
    muted: "var(--pastel-lavender-muted)",
  },
];

const QUICK_HOURS = [1, 1.5, 2, 2.5, 3, 4];
const QUICK_SPRINTS = [5, 7, 10, 14];
const QUICK_TARGETS = [30, 45, 60, 90];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function PlanConfigurator({
  initialConfig,
  hasExistingPlan,
  onGenerated,
  onCancel,
}: PlanConfiguratorProps) {
  const [currentLevel, setCurrentLevel] = useState<LevelTier>(
    initialConfig?.currentLevel ?? "Intermediate"
  );
  const [dailyHours, setDailyHours] = useState<number>(
    initialConfig?.dailyHours ?? 2
  );
  const [sprintLengthDays, setSprintLengthDays] = useState<number>(
    initialConfig?.sprintLengthDays ?? 7
  );
  const [durationMode, setDurationMode] = useState<"auto" | "target">(
    initialConfig?.durationMode ?? "auto"
  );
  const [targetDays, setTargetDays] = useState<number>(
    initialConfig?.targetDays ?? 45
  );
  const [studyDaysPerWeek, setStudyDaysPerWeek] = useState<5 | 6 | 7>(
    initialConfig?.studyDaysPerWeek ?? 7
  );
  const [startDate, setStartDate] = useState<string>(
    initialConfig?.startDate ?? todayIso()
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const levelCounts = useMemo(() => {
    return {
      Beginner: filterProblemsByLevel("Beginner", DSA_PROBLEMS).length,
      Intermediate: filterProblemsByLevel("Intermediate", DSA_PROBLEMS).length,
      Advanced: filterProblemsByLevel("Advanced", DSA_PROBLEMS).length,
    };
  }, []);

  const draftConfig: PlanConfig = useMemo(
    () => ({
      currentLevel,
      dailyHours: Math.max(0.5, Math.min(12, dailyHours || 2)),
      sprintLengthDays,
      durationMode,
      targetDays: durationMode === "target" ? targetDays : null,
      studyDaysPerWeek,
      startDate: startDate || todayIso(),
      generatedAt: new Date().toISOString(),
    }),
    [
      currentLevel,
      dailyHours,
      sprintLengthDays,
      durationMode,
      targetDays,
      studyDaysPerWeek,
      startDate,
    ]
  );

  const preview = useMemo(
    () => previewPlanStats(draftConfig, DSA_PROBLEMS),
    [draftConfig]
  );

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          ...draftConfig,
        }),
      });
      const data = (await res.json()) as PlanApiResponse & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to generate plan.");
        setSubmitting(false);
        return;
      }
      onGenerated(data);
    } catch {
      setError("Network error while saving plan.");
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-[#272E3C] dark:bg-[#171B23]">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5 dark:border-[#272E3C]">
        <div>
          <p
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: "var(--pastel-blue-ink)" }}
          >
            TUF Planly-Style Generator
          </p>
          <h2 className="font-heading mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            {hasExistingPlan
              ? "Reconfigure your DSA Prep Plan"
              : "Build your personalized DSA Prep Plan"}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Select your current DSA level and daily study commitment to generate
            a sprint-wise and day-wise sheet.
            {hasExistingPlan &&
              " Previously checked problems and logged times are safely preserved."}
          </p>
        </div>

        {hasExistingPlan && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors duration-150 hover:bg-slate-50 dark:border-[#272E3C] dark:text-slate-300 dark:hover:bg-[#1D222C]"
          >
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleGenerate} className="space-y-7">
        {/* Step 1: Current Level */}
        <div>
          <label className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Layers className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            1. What is your current DSA level?
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {LEVELS.map((lvl) => {
              const selected = currentLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setCurrentLevel(lvl.id)}
                  className={`rounded-xl p-4 text-left transition-colors duration-150 ${
                    selected
                      ? ""
                      : "border border-slate-200 bg-slate-50/70 hover:bg-slate-100/70 dark:border-[#272E3C] dark:bg-[#1D222C]/70 dark:hover:bg-[#232936]"
                  }`}
                  style={
                    selected
                      ? {
                          backgroundColor: lvl.bg,
                          outline: `2px solid ${lvl.text}`,
                          outlineOffset: "-1px",
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="font-heading text-base font-extrabold text-slate-900 dark:text-slate-100"
                      style={selected ? { color: lvl.text } : undefined}
                    >
                      {lvl.title}
                    </span>
                    <span
                      className={`tabular-nums rounded-md px-2 py-0.5 text-xs font-bold ${
                        selected
                          ? "bg-white/75 dark:bg-black/30"
                          : "bg-slate-200 text-slate-700 dark:bg-[#272E3C] dark:text-slate-300"
                      }`}
                      style={selected ? { color: lvl.text } : undefined}
                    >
                      {levelCounts[lvl.id]} Qs
                    </span>
                  </div>
                  <p
                    className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400"
                    style={selected ? { color: lvl.muted } : undefined}
                  >
                    {lvl.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Time & Sprint Cadence */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Daily Hours */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-[#272E3C] dark:bg-[#11141A]/60">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Clock className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              2. How much time can you spend per day?
            </label>
            <div className="flex flex-wrap gap-2">
              {QUICK_HOURS.map((hrs) => {
                const active = dailyHours === hrs;
                return (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setDailyHours(hrs)}
                    className={`tabular-nums rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors duration-150 ${
                      active
                        ? "border-[#1D5CE0] bg-[#1D5CE0] text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-300 dark:hover:bg-[#1D222C]"
                    }`}
                  >
                    {hrs}h / day
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-3 pt-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Custom hours/day:
              </span>
              <input
                type="number"
                min={0.5}
                max={12}
                step={0.5}
                value={dailyHours}
                onChange={(e) => setDailyHours(parseFloat(e.target.value) || 0.5)}
                className="tabular-nums w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 focus:border-[#1D5CE0] focus:outline-none dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-100 dark:focus:border-[#60A5FA]"
              />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                ({Math.round((dailyHours || 0) * 60)} min/day)
              </span>
            </div>
          </div>

          {/* Sprint & Week Cadence */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-[#272E3C] dark:bg-[#11141A]/60">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Calendar className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              3. Sprint length, study days &amp; start date
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                Sprint:
              </span>
              {QUICK_SPRINTS.map((len) => {
                const active = sprintLengthDays === len;
                return (
                  <button
                    key={len}
                    type="button"
                    onClick={() => setSprintLengthDays(len)}
                    className={`tabular-nums rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors duration-150 ${
                      active
                        ? "border-[#7B1FA2] bg-[#7B1FA2] text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-300 dark:hover:bg-[#1D222C]"
                    }`}
                  >
                    {len} days
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              <div>
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Study days / week
                </span>
                <select
                  value={studyDaysPerWeek}
                  onChange={(e) =>
                    setStudyDaysPerWeek(Number(e.target.value) as 5 | 6 | 7)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#1D5CE0] focus:outline-none dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-200 dark:focus:border-[#60A5FA]"
                >
                  <option value={7}>7 days / week (Daily)</option>
                  <option value={6}>6 days / week (Mon–Sat)</option>
                  <option value={5}>5 days / week (Mon–Fri)</option>
                </select>
              </div>
              <div>
                <span className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Start date
                </span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#1D5CE0] focus:outline-none dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-200 dark:focus:border-[#60A5FA]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: Timeline Mode */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-[#272E3C] dark:bg-[#11141A]/60">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                4. Timeline scope
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Auto-schedule the entire track or compress core problems into a
                target deadline.
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-[#272E3C] dark:bg-[#171B23]">
              <button
                type="button"
                onClick={() => setDurationMode("auto")}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                  durationMode === "auto"
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                }`}
              >
                Full Track (Auto Days)
              </button>
              <button
                type="button"
                onClick={() => setDurationMode("target")}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                  durationMode === "target"
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                }`}
              >
                Target Deadline
              </button>
            </div>
          </div>

          {durationMode === "target" && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-[#272E3C]">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Target study days:
              </span>
              {QUICK_TARGETS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setTargetDays(d)}
                  className={`tabular-nums rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors duration-150 ${
                    targetDays === d
                      ? "border-[#007A8C] bg-[#007A8C] text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-300 dark:hover:bg-[#1D222C]"
                  }`}
                >
                  {d} days
                </button>
              ))}
              <input
                type="number"
                min={7}
                max={365}
                value={targetDays}
                onChange={(e) =>
                  setTargetDays(Math.max(7, parseInt(e.target.value, 10) || 30))
                }
                className="tabular-nums w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:border-[#007A8C] focus:outline-none dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-100"
              />
            </div>
          )}
        </div>

        {/* Live Preview Strip (Coolors Mint) */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl p-4"
          style={{ backgroundColor: "var(--pastel-mint-bg)" }}
        >
          <div className="space-y-0.5">
            <p
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: "var(--pastel-mint-muted)" }}
            >
              Generated Plan Preview
            </p>
            <p
              className="font-heading tabular-nums text-base font-extrabold sm:text-lg"
              style={{ color: "var(--pastel-mint-ink)" }}
            >
              {preview.totalProblems} Problems · {preview.totalDays} Study Days
              · {preview.totalSprints} Sprints
            </p>
            <p
              className="text-xs font-medium"
              style={{ color: "var(--pastel-mint-muted)" }}
            >
              Total est. {formatMinutesCompact(preview.totalEstimatedMinutes)}
              {preview.endDate
                ? ` · Projected finish: ${formatReadableDate(preview.endDate)}`
                : ""}
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#EF4444] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#DC2626] disabled:opacity-60 dark:bg-[#DC2626] dark:hover:bg-[#B91C1C]"
          >
            <span>
              {submitting
                ? "Generating plan..."
                : hasExistingPlan
                  ? "Update Sprint Plan"
                  : "Create Sprint Plan"}
            </span>
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg px-3.5 py-2.5 text-sm font-medium"
            style={{
              backgroundColor: "var(--pastel-pink-bg)",
              color: "var(--pastel-pink-ink)",
            }}
          >
            {error}
          </div>
        )}
      </form>
    </section>
  );
}
