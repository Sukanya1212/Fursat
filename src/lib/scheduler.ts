import {
  DsaProblem,
  LevelTier,
  PlanConfig,
  PlanDay,
  PlanSprint,
  ProblemProgress,
} from "./types";

function parseIsoDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

function formatIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isStudyDay(date: Date, studyDaysPerWeek: 5 | 6 | 7): boolean {
  const dow = date.getUTCDay(); // 0 = Sun, 6 = Sat
  if (studyDaysPerWeek === 7) return true;
  if (studyDaysPerWeek === 6) return dow !== 0; // Skip Sunday
  return dow !== 0 && dow !== 6; // Skip Saturday & Sunday
}

function nextStudyDates(
  startDateStr: string,
  count: number,
  studyDaysPerWeek: 5 | 6 | 7
): string[] {
  const dates: string[] = [];
  const cursor = parseIsoDate(startDateStr);

  while (dates.length < count) {
    if (isStudyDay(cursor, studyDaysPerWeek)) {
      dates.push(formatIsoDate(cursor));
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}

export function filterProblemsByLevel(
  level: LevelTier,
  allProblems: DsaProblem[]
): DsaProblem[] {
  const sorted = [...allProblems].sort((a, b) => a.order - b.order);
  if (level === "Beginner") {
    return sorted;
  }
  if (level === "Intermediate") {
    return sorted.filter((p) => p.levelTier !== "Beginner");
  }
  return sorted.filter((p) => p.levelTier === "Advanced");
}

export function selectProblemsForConfig(
  config: PlanConfig,
  allProblems: DsaProblem[]
): DsaProblem[] {
  const levelFiltered = filterProblemsByLevel(config.currentLevel, allProblems);

  if (config.durationMode !== "target" || !config.targetDays) {
    return levelFiltered;
  }

  const totalBudgetMinutes = Math.max(
    60,
    Math.round(config.targetDays * config.dailyHours * 60)
  );
  const fullMinutes = levelFiltered.reduce(
    (sum, p) => sum + p.estimatedMinutes,
    0
  );

  if (fullMinutes <= totalBudgetMinutes * 1.08) {
    return levelFiltered;
  }

  // Fit highest-priority problems across topics within the target time budget
  const priorityRank: Record<DsaProblem["priority"], number> = {
    Core: 1,
    Standard: 2,
    DeepDive: 3,
  };

  const selectedIds = new Set<string>();
  let usedMinutes = 0;
  const maxAllowed = Math.round(totalBudgetMinutes * 1.05);

  // Pass 1: Core problems first (distributed in curriculum order)
  // Pass 2: Standard problems
  // Pass 3: DeepDive problems
  for (const tier of [1, 2, 3]) {
    const candidates = levelFiltered.filter(
      (p) => priorityRank[p.priority] === tier
    );
    for (const problem of candidates) {
      if (usedMinutes + problem.estimatedMinutes <= maxAllowed) {
        selectedIds.add(problem.id);
        usedMinutes += problem.estimatedMinutes;
      }
    }
  }

  // Always guarantee at least 1 problem per day if budget was tiny
  if (selectedIds.size === 0 && levelFiltered.length > 0) {
    selectedIds.add(levelFiltered[0].id);
  }

  return levelFiltered.filter((p) => selectedIds.has(p.id));
}

function packProblemsIntoDays(
  problems: DsaProblem[],
  dailyBudgetMinutes: number,
  startDate: string,
  studyDaysPerWeek: 5 | 6 | 7,
  startingDayNumber = 1
): PlanDay[] {
  if (problems.length === 0) return [];

  const safeBudget = Math.max(30, dailyBudgetMinutes);
  const softCap = Math.round(safeBudget * 1.15);

  const buckets: DsaProblem[][] = [];
  let currentBucket: DsaProblem[] = [];
  let currentMinutes = 0;

  for (const problem of problems) {
    if (
      currentBucket.length > 0 &&
      currentMinutes + problem.estimatedMinutes > softCap
    ) {
      buckets.push(currentBucket);
      currentBucket = [problem];
      currentMinutes = problem.estimatedMinutes;
    } else {
      currentBucket.push(problem);
      currentMinutes += problem.estimatedMinutes;
    }
  }

  if (currentBucket.length > 0) {
    buckets.push(currentBucket);
  }

  const studyDates = nextStudyDates(
    startDate,
    buckets.length,
    studyDaysPerWeek
  );

  return buckets.map((bucket, idx) => {
    const topics = Array.from(new Set(bucket.map((p) => p.topic)));
    const estimatedMinutes = bucket.reduce(
      (sum, p) => sum + p.estimatedMinutes,
      0
    );
    return {
      dayNumber: startingDayNumber + idx,
      date: studyDates[idx],
      problemIds: bucket.map((p) => p.id),
      estimatedMinutes,
      topics,
    };
  });
}

function groupDaysIntoSprints(
  days: PlanDay[],
  sprintLengthDays: number
): PlanSprint[] {
  const safeSprintLen = Math.max(1, Math.min(30, Math.round(sprintLengthDays)));
  const sprints: PlanSprint[] = [];

  for (let i = 0; i < days.length; i += safeSprintLen) {
    const slice = days.slice(i, i + safeSprintLen);
    const sprintNumber = sprints.length + 1;
    const topics = Array.from(new Set(slice.flatMap((d) => d.topics)));
    const estimatedMinutes = slice.reduce(
      (sum, d) => sum + d.estimatedMinutes,
      0
    );
    sprints.push({
      sprintNumber,
      title: `Sprint ${sprintNumber}`,
      startDate: slice[0].date,
      endDate: slice[slice.length - 1].date,
      topics,
      estimatedMinutes,
      days: slice,
    });
  }

  return sprints;
}

export function generatePlanSchedule(
  config: PlanConfig,
  allProblems: DsaProblem[]
): PlanSprint[] {
  const selected = selectProblemsForConfig(config, allProblems);
  const dailyBudgetMinutes = Math.round(config.dailyHours * 60);
  const days = packProblemsIntoDays(
    selected,
    dailyBudgetMinutes,
    config.startDate,
    config.studyDaysPerWeek
  );
  return groupDaysIntoSprints(days, config.sprintLengthDays);
}

export function previewPlanStats(
  config: PlanConfig,
  allProblems: DsaProblem[]
): {
  totalProblems: number;
  totalEstimatedMinutes: number;
  totalDays: number;
  totalSprints: number;
  endDate: string | null;
} {
  const sprints = generatePlanSchedule(config, allProblems);
  const days = sprints.flatMap((s) => s.days);
  const totalProblems = days.reduce((sum, d) => sum + d.problemIds.length, 0);
  const totalEstimatedMinutes = days.reduce(
    (sum, d) => sum + d.estimatedMinutes,
    0
  );
  return {
    totalProblems,
    totalEstimatedMinutes,
    totalDays: days.length,
    totalSprints: sprints.length,
    endDate: days.length > 0 ? days[days.length - 1].date : null,
  };
}

export function rebalanceUncompletedPlan(
  config: PlanConfig,
  currentSprints: PlanSprint[],
  progress: Record<string, ProblemProgress>,
  allProblems: DsaProblem[],
  newStartDate: string
): PlanSprint[] {
  const problemMap = new Map(allProblems.map((p) => [p.id, p]));
  const currentIds = currentSprints.flatMap((s) =>
    s.days.flatMap((d) => d.problemIds)
  );

  const completedProblems: DsaProblem[] = [];
  const pendingProblems: DsaProblem[] = [];

  for (const id of currentIds) {
    const prob = problemMap.get(id);
    if (!prob) continue;
    if (progress[id]?.completed) {
      completedProblems.push(prob);
    } else {
      pendingProblems.push(prob);
    }
  }

  const dailyBudgetMinutes = Math.round(config.dailyHours * 60);
  const completedDays =
    completedProblems.length > 0
      ? packProblemsIntoDays(
          completedProblems,
          dailyBudgetMinutes,
          config.startDate,
          config.studyDaysPerWeek,
          1
        )
      : [];

  const pendingDays = packProblemsIntoDays(
    pendingProblems,
    dailyBudgetMinutes,
    newStartDate,
    config.studyDaysPerWeek,
    completedDays.length + 1
  );

  return groupDaysIntoSprints(
    [...completedDays, ...pendingDays],
    config.sprintLengthDays
  );
}
