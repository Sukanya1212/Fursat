export type Difficulty = "Easy" | "Medium" | "Hard";

export type LevelTier = "Beginner" | "Intermediate" | "Advanced";

export type Priority = "Core" | "Standard" | "DeepDive";

export interface DsaProblem {
  id: string;
  order: number;
  title: string;
  topic: string;
  subtopic: string;
  difficulty: Difficulty;
  levelTier: LevelTier;
  priority: Priority;
  estimatedMinutes: number;
  practiceUrl: string;
}

export interface PlanConfig {
  currentLevel: LevelTier;
  dailyHours: number;
  sprintLengthDays: number;
  durationMode: "auto" | "target";
  targetDays: number | null;
  studyDaysPerWeek: 5 | 6 | 7;
  startDate: string; // YYYY-MM-DD
  generatedAt: string; // ISO string
}

export interface PlanDay {
  dayNumber: number;
  date: string; // YYYY-MM-DD
  problemIds: string[];
  estimatedMinutes: number;
  topics: string[];
}

export interface PlanSprint {
  sprintNumber: number;
  title: string;
  startDate: string;
  endDate: string;
  topics: string[];
  estimatedMinutes: number;
  days: PlanDay[];
}

export interface ProblemProgress {
  completed: boolean;
  completedAt: string | null;
  timeTakenMinutes: number;
  timerElapsedSeconds: number;
  notes: string;
  needsRevision: boolean;
  updatedAt: string;
}

export interface UserRecord {
  email: string;
  name: string;
  passwordHash: string;
  sessionSecret: string;
}

export interface TrackerDatabase {
  version: number;
  user: UserRecord;
  planConfig: PlanConfig | null;
  sprints: PlanSprint[];
  progress: Record<string, ProblemProgress>;
}

export interface PlanApiResponse {
  user: {
    email: string;
    name: string;
  };
  planConfig: PlanConfig | null;
  sprints: PlanSprint[];
  progress: Record<string, ProblemProgress>;
  problemBankCount: number;
}
