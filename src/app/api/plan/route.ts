import { NextResponse } from "next/server";
import { DSA_PROBLEMS, DSA_PROBLEM_MAP } from "@/data/dsa-problems";
import { getAuthenticatedUser } from "@/lib/auth";
import {
  generatePlanSchedule,
  rebalanceUncompletedPlan,
} from "@/lib/scheduler";
import { readDatabase, updateDatabase } from "@/lib/storage";
import { LevelTier, PlanConfig, ProblemProgress } from "@/lib/types";

const VALID_LEVELS: LevelTier[] = ["Beginner", "Intermediate", "Advanced"];

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await readDatabase();
  return NextResponse.json({
    user,
    planConfig: db.planConfig,
    sprints: db.sprints,
    progress: db.progress,
    problemBankCount: DSA_PROBLEMS.length,
  });
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      action?: "generate" | "rebalance";
      currentLevel?: LevelTier;
      dailyHours?: number;
      sprintLengthDays?: number;
      durationMode?: "auto" | "target";
      targetDays?: number | null;
      studyDaysPerWeek?: 5 | 6 | 7;
      startDate?: string;
    };

    if (body.action === "rebalance") {
      const { db } = await updateDatabase((draft) => {
        if (!draft.planConfig || draft.sprints.length === 0) {
          return;
        }
        const newStart = body.startDate || getTodayIso();
        draft.sprints = rebalanceUncompletedPlan(
          draft.planConfig,
          draft.sprints,
          draft.progress,
          DSA_PROBLEMS,
          newStart
        );
        draft.planConfig.generatedAt = new Date().toISOString();
      });

      return NextResponse.json({
        user,
        planConfig: db.planConfig,
        sprints: db.sprints,
        progress: db.progress,
        problemBankCount: DSA_PROBLEMS.length,
      });
    }

    const level = VALID_LEVELS.includes(body.currentLevel as LevelTier)
      ? (body.currentLevel as LevelTier)
      : "Intermediate";

    const dailyHours = Math.max(
      0.5,
      Math.min(12, Number(body.dailyHours) || 2)
    );
    const sprintLengthDays = Math.max(
      3,
      Math.min(21, Math.round(Number(body.sprintLengthDays) || 7))
    );
    const durationMode = body.durationMode === "target" ? "target" : "auto";
    const targetDays =
      durationMode === "target"
        ? Math.max(7, Math.min(365, Math.round(Number(body.targetDays) || 45)))
        : null;
    const studyDaysPerWeek: 5 | 6 | 7 =
      body.studyDaysPerWeek === 5 || body.studyDaysPerWeek === 6
        ? body.studyDaysPerWeek
        : 7;
    const startDate =
      typeof body.startDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate)
        ? body.startDate
        : getTodayIso();

    const newConfig: PlanConfig = {
      currentLevel: level,
      dailyHours,
      sprintLengthDays,
      durationMode,
      targetDays,
      studyDaysPerWeek,
      startDate,
      generatedAt: new Date().toISOString(),
    };

    const sprints = generatePlanSchedule(newConfig, DSA_PROBLEMS);

    const { db } = await updateDatabase((draft) => {
      draft.planConfig = newConfig;
      draft.sprints = sprints;
    });

    return NextResponse.json({
      user,
      planConfig: db.planConfig,
      sprints: db.sprints,
      progress: db.progress,
      problemBankCount: DSA_PROBLEMS.length,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate DSA plan." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      problemId?: string;
      completed?: boolean;
      timeTakenMinutes?: number;
      timerElapsedSeconds?: number;
      notes?: string;
      needsRevision?: boolean;
    };

    const problemId = body.problemId;
    if (!problemId || !DSA_PROBLEM_MAP[problemId]) {
      return NextResponse.json(
        { error: "Invalid problemId." },
        { status: 400 }
      );
    }

    const { result: updatedEntry } = await updateDatabase((draft) => {
      const nowIso = new Date().toISOString();
      const existing: ProblemProgress = draft.progress[problemId] ?? {
        completed: false,
        completedAt: null,
        timeTakenMinutes: 0,
        timerElapsedSeconds: 0,
        notes: "",
        needsRevision: false,
        updatedAt: nowIso,
      };

      const next: ProblemProgress = {
        ...existing,
        updatedAt: nowIso,
      };

      if (typeof body.completed === "boolean") {
        next.completed = body.completed;
        next.completedAt = body.completed ? nowIso : null;
      }

      if (typeof body.timeTakenMinutes === "number" && !Number.isNaN(body.timeTakenMinutes)) {
        const clamped = Math.max(0, Math.min(999, Math.round(body.timeTakenMinutes * 10) / 10));
        next.timeTakenMinutes = clamped;
        // Keep timer seconds synced when user manually edits minutes
        if (typeof body.timerElapsedSeconds !== "number") {
          next.timerElapsedSeconds = Math.round(clamped * 60);
        }
      }

      if (typeof body.timerElapsedSeconds === "number" && !Number.isNaN(body.timerElapsedSeconds)) {
        const clampedSec = Math.max(0, Math.min(999 * 60, Math.round(body.timerElapsedSeconds)));
        next.timerElapsedSeconds = clampedSec;
        if (typeof body.timeTakenMinutes !== "number") {
          next.timeTakenMinutes = Math.round((clampedSec / 60) * 10) / 10;
        }
      }

      if (typeof body.notes === "string") {
        next.notes = body.notes.slice(0, 1000);
      }

      if (typeof body.needsRevision === "boolean") {
        next.needsRevision = body.needsRevision;
      }

      draft.progress[problemId] = next;
      return next;
    });

    return NextResponse.json({
      problemId,
      progress: updatedEntry,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to save problem progress." },
      { status: 500 }
    );
  }
}
