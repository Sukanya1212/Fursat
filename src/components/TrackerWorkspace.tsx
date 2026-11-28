"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { DSA_PROBLEM_MAP } from "@/data/dsa-problems";
import {
  Difficulty,
  DsaProblem,
  PlanApiResponse,
  PlanConfig,
  PlanSprint,
  ProblemProgress,
} from "@/lib/types";
import { DayAccordion } from "./DayAccordion";
import { PlanConfigurator } from "./PlanConfigurator";
import { SprintNav } from "./SprintNav";
import { SummaryCards } from "./SummaryCards";
import { TopBar } from "./TopBar";

interface TrackerWorkspaceProps {
  initialData: PlanApiResponse;
}

type StatusFilter = "all" | "pending" | "completed" | "revision";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function TrackerWorkspace({ initialData }: TrackerWorkspaceProps) {
  const router = useRouter();
  const [planConfig, setPlanConfig] = useState<PlanConfig | null>(
    initialData.planConfig
  );
  const [sprints, setSprints] = useState<PlanSprint[]>(initialData.sprints);
  const [progress, setProgress] = useState<Record<string, ProblemProgress>>(
    initialData.progress
  );

  // Pick the sprint containing the first incomplete problem on load
  const initialSprintIndex = useMemo(() => {
    const idx = initialData.sprints.findIndex((s) =>
      s.days.some((d) =>
        d.problemIds.some((id) => !initialData.progress[id]?.completed)
      )
    );
    return idx >= 0 ? idx : 0;
  }, [initialData.sprints, initialData.progress]);

  const [activeSprintIndex, setActiveSprintIndex] =
    useState<number>(initialSprintIndex);
  const [showConfig, setShowConfig] = useState<boolean>(
    !initialData.planConfig || initialData.sprints.length === 0
  );
  const [rebalancing, setRebalancing] = useState(false);
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<"all" | Difficulty>(
    "all"
  );

  // Single active stopwatch state
  const [activeTimerId, setActiveTimerId] = useState<string | null>(null);
  const [liveTimerSeconds, setLiveTimerSeconds] = useState<number>(0);
  const activeTimerRef = useRef<{ id: string | null; seconds: number }>({
    id: null,
    seconds: 0,
  });

  useEffect(() => {
    activeTimerRef.current = { id: activeTimerId, seconds: liveTimerSeconds };
  }, [activeTimerId, liveTimerSeconds]);

  const saveIndicatorTimeout = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const patchProgress = useCallback(
    async (
      problemId: string,
      patch: Partial<{
        completed: boolean;
        timeTakenMinutes: number;
        timerElapsedSeconds: number;
        notes: string;
        needsRevision: boolean;
      }>,
      keepalive = false
    ) => {
      setSaveStatus("saving");

      // Optimistic local state update
      const nowIso = new Date().toISOString();
      setProgress((prev) => {
        const existing: ProblemProgress = prev[problemId] ?? {
          completed: false,
          completedAt: null,
          timeTakenMinutes: 0,
          timerElapsedSeconds: 0,
          notes: "",
          needsRevision: false,
          updatedAt: nowIso,
        };
        const next: ProblemProgress = { ...existing, updatedAt: nowIso };
        if (typeof patch.completed === "boolean") {
          next.completed = patch.completed;
          next.completedAt = patch.completed ? nowIso : null;
        }
        if (typeof patch.timeTakenMinutes === "number") {
          next.timeTakenMinutes = patch.timeTakenMinutes;
          if (typeof patch.timerElapsedSeconds !== "number") {
            next.timerElapsedSeconds = Math.round(patch.timeTakenMinutes * 60);
          }
        }
        if (typeof patch.timerElapsedSeconds === "number") {
          next.timerElapsedSeconds = patch.timerElapsedSeconds;
          if (typeof patch.timeTakenMinutes !== "number") {
            next.timeTakenMinutes =
              Math.round((patch.timerElapsedSeconds / 60) * 10) / 10;
          }
        }
        if (typeof patch.notes === "string") {
          next.notes = patch.notes;
        }
        if (typeof patch.needsRevision === "boolean") {
          next.needsRevision = patch.needsRevision;
        }
        return { ...prev, [problemId]: next };
      });

      try {
        const res = await fetch("/api/plan", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ problemId, ...patch }),
          keepalive,
        });
        if (!res.ok) {
          setSaveStatus("error");
          return;
        }
        const data = (await res.json()) as {
          problemId: string;
          progress: ProblemProgress;
        };
        setProgress((prev) => ({
          ...prev,
          [data.problemId]: data.progress,
        }));
        setSaveStatus("saved");
        if (saveIndicatorTimeout.current) {
          clearTimeout(saveIndicatorTimeout.current);
        }
        saveIndicatorTimeout.current = setTimeout(() => {
          setSaveStatus("idle");
        }, 2500);
      } catch {
        setSaveStatus("error");
      }
    },
    []
  );

  // Stopwatch tick every 1 second + periodic flush every 30s
  useEffect(() => {
    if (!activeTimerId) return;

    const interval = setInterval(() => {
      setLiveTimerSeconds((prev) => {
        const next = prev + 1;
        if (next > 0 && next % 30 === 0) {
          void patchProgress(activeTimerId, {
            timerElapsedSeconds: next,
            timeTakenMinutes: Math.round((next / 60) * 10) / 10,
          });
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeTimerId, patchProgress]);

  // Flush active timer on tab close / reload
  useEffect(() => {
    function handleBeforeUnload() {
      const { id, seconds } = activeTimerRef.current;
      if (id && seconds > 0) {
        void fetch("/api/plan", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            problemId: id,
            timerElapsedSeconds: seconds,
            timeTakenMinutes: Math.round((seconds / 60) * 10) / 10,
          }),
          keepalive: true,
        });
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  const handleToggleTimer = useCallback(
    (problemId: string) => {
      // Pausing currently running timer
      if (activeTimerId === problemId) {
        const finalSecs = liveTimerSeconds;
        setActiveTimerId(null);
        void patchProgress(problemId, {
          timerElapsedSeconds: finalSecs,
          timeTakenMinutes: Math.round((finalSecs / 60) * 10) / 10,
        });
        return;
      }

      // If another timer is running, flush it first
      if (activeTimerId) {
        const prevId = activeTimerId;
        const prevSecs = liveTimerSeconds;
        void patchProgress(prevId, {
          timerElapsedSeconds: prevSecs,
          timeTakenMinutes: Math.round((prevSecs / 60) * 10) / 10,
        });
      }

      const existingSecs = progress[problemId]?.timerElapsedSeconds ?? 0;
      setLiveTimerSeconds(existingSecs);
      setActiveTimerId(problemId);
    },
    [activeTimerId, liveTimerSeconds, patchProgress, progress]
  );

  const handleResetTimer = useCallback(
    (problemId: string) => {
      if (activeTimerId === problemId) {
        setActiveTimerId(null);
        setLiveTimerSeconds(0);
      }
      void patchProgress(problemId, {
        timerElapsedSeconds: 0,
        timeTakenMinutes: 0,
      });
    },
    [activeTimerId, patchProgress]
  );

  const handleToggleComplete = useCallback(
    (problemId: string, nextCompleted: boolean) => {
      // If completing while this problem's timer is running, stop and save time together
      if (nextCompleted && activeTimerId === problemId) {
        const finalSecs = liveTimerSeconds;
        setActiveTimerId(null);
        void patchProgress(problemId, {
          completed: true,
          timerElapsedSeconds: finalSecs,
          timeTakenMinutes: Math.round((finalSecs / 60) * 10) / 10,
        });
        return;
      }
      void patchProgress(problemId, { completed: nextCompleted });
    },
    [activeTimerId, liveTimerSeconds, patchProgress]
  );

  const handleUpdateTimeMinutes = useCallback(
    (problemId: string, minutes: number) => {
      void patchProgress(problemId, {
        timeTakenMinutes: minutes,
        timerElapsedSeconds: Math.round(minutes * 60),
      });
    },
    [patchProgress]
  );

  const handleToggleRevision = useCallback(
    (problemId: string, nextRevision: boolean) => {
      void patchProgress(problemId, { needsRevision: nextRevision });
    },
    [patchProgress]
  );

  const handleUpdateNotes = useCallback(
    (problemId: string, notes: string) => {
      void patchProgress(problemId, { notes });
    },
    [patchProgress]
  );

  async function handleRebalance() {
    setRebalancing(true);
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "rebalance",
          startDate: todayIso(),
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as PlanApiResponse;
        setPlanConfig(data.planConfig);
        setSprints(data.sprints);
        setProgress(data.progress);
        const nextIdx = data.sprints.findIndex((s) =>
          s.days.some((d) =>
            d.problemIds.some((id) => !data.progress[id]?.completed)
          )
        );
        setActiveSprintIndex(nextIdx >= 0 ? nextIdx : 0);
        setSaveStatus("saved");
      }
    } finally {
      setRebalancing(false);
    }
  }

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function handlePlanGenerated(data: PlanApiResponse) {
    setPlanConfig(data.planConfig);
    setSprints(data.sprints);
    setProgress(data.progress);
    setActiveSprintIndex(0);
    setShowConfig(false);
    setSaveStatus("saved");
  }

  function handleJumpToNextDay() {
    const targetSprintIdx = sprints.findIndex((s) =>
      s.days.some((d) => d.problemIds.some((id) => !progress[id]?.completed))
    );
    const resolvedSprintIdx = targetSprintIdx >= 0 ? targetSprintIdx : 0;
    setActiveSprintIndex(resolvedSprintIdx);
    const sprint = sprints[resolvedSprintIdx];
    const targetDay = sprint?.days.find((d) =>
      d.problemIds.some((id) => !progress[id]?.completed)
    );
    if (targetDay) {
      setTimeout(() => {
        const el = document.getElementById(`day-${targetDay.dayNumber}`);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  }

  const activeSprint = sprints[activeSprintIndex] ?? sprints[0];
  const today = todayIso();

  // Filtered days within active sprint
  const filteredDays = useMemo(() => {
    if (!activeSprint) return [];
    const query = searchQuery.trim().toLowerCase();

    return activeSprint.days
      .map((day) => {
        const problems: DsaProblem[] = day.problemIds
          .map((id) => DSA_PROBLEM_MAP[id])
          .filter((p): p is DsaProblem => Boolean(p))
          .filter((p) => {
            const entry = progress[p.id];
            const isDone = entry?.completed ?? false;
            const isRev = entry?.needsRevision ?? false;

            if (statusFilter === "pending" && isDone) return false;
            if (statusFilter === "completed" && !isDone) return false;
            if (statusFilter === "revision" && !isRev) return false;
            if (difficultyFilter !== "all" && p.difficulty !== difficultyFilter) {
              return false;
            }
            if (query) {
              const hay =
                `${p.title} ${p.topic} ${p.subtopic}`.toLowerCase();
              if (!hay.includes(query)) return false;
            }
            return true;
          });

        return { day, problems };
      })
      .filter((item) => item.problems.length > 0);
  }, [activeSprint, progress, searchQuery, statusFilter, difficultyFilter]);

  return (
    <div className="min-h-screen bg-white dark:bg-[#11141A]">
      <TopBar
        user={initialData.user}
        planConfig={planConfig}
        showConfig={showConfig}
        onToggleConfig={() => setShowConfig((prev) => !prev)}
        onRebalance={handleRebalance}
        rebalancing={rebalancing}
        saveStatus={saveStatus}
        onSignOut={handleSignOut}
      />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
        {/* Plan Configurator (First-time setup or toggled) */}
        {showConfig && (
          <PlanConfigurator
            initialConfig={planConfig}
            hasExistingPlan={Boolean(planConfig && sprints.length > 0)}
            onGenerated={handlePlanGenerated}
            onCancel={
              planConfig && sprints.length > 0
                ? () => setShowConfig(false)
                : undefined
            }
          />
        )}

        {/* Active Plan Tracker Workspace */}
        {planConfig && sprints.length > 0 && (
          <>
            <SummaryCards
              sprints={sprints}
              progress={progress}
              planConfig={planConfig}
              activeSprintIndex={activeSprintIndex}
              onJumpToNextDay={handleJumpToNextDay}
            />

            <SprintNav
              sprints={sprints}
              activeSprintIndex={activeSprintIndex}
              onSelectSprint={setActiveSprintIndex}
              progress={progress}
            />

            {/* Filter Bar + Day-wise Sheet */}
            {activeSprint && (
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-[#272E3C]">
                  <div>
                    <h2 className="font-heading text-xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                      {activeSprint.title} — Day-wise Problems
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Topics: {activeSprint.topics.join(" · ")}
                    </p>
                  </div>

                  {/* Search & Filters */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search problem or topic..."
                        className="w-48 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#1D5CE0] focus:outline-none sm:w-56 dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#60A5FA]"
                      />
                    </div>

                    <select
                      aria-label="Filter by completion status"
                      value={statusFilter}
                      onChange={(e) =>
                        setStatusFilter(e.target.value as StatusFilter)
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-[#1D5CE0] focus:outline-none dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-200 dark:focus:border-[#60A5FA]"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                      <option value="revision">Needs Revision</option>
                    </select>

                    <select
                      aria-label="Filter by difficulty"
                      value={difficultyFilter}
                      onChange={(e) =>
                        setDifficultyFilter(
                          e.target.value as "all" | Difficulty
                        )
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-[#1D5CE0] focus:outline-none dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-200 dark:focus:border-[#60A5FA]"
                    >
                      <option value="all">All Difficulty</option>
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                </div>

                {/* Days List */}
                {filteredDays.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-10 text-center dark:border-[#272E3C] dark:bg-[#171B23]">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      No problems match your current filters in{" "}
                      {activeSprint.title}.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setStatusFilter("all");
                        setDifficultyFilter("all");
                      }}
                      className="mt-2 text-xs font-semibold hover:underline"
                      style={{ color: "var(--pastel-blue-ink)" }}
                    >
                      Clear filters
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredDays.map(({ day, problems }) => (
                      <DayAccordion
                        key={day.dayNumber}
                        day={day}
                        isToday={day.date === today}
                        defaultOpen={true}
                        problems={problems}
                        progress={progress}
                        activeTimerId={activeTimerId}
                        liveTimerSeconds={liveTimerSeconds}
                        onToggleComplete={handleToggleComplete}
                        onUpdateTimeMinutes={handleUpdateTimeMinutes}
                        onToggleTimer={handleToggleTimer}
                        onResetTimer={handleResetTimer}
                        onToggleRevision={handleToggleRevision}
                        onUpdateNotes={handleUpdateNotes}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
