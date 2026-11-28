import { Difficulty } from "./types";

export interface PastelSwatch {
  key: string;
  bg: string;
  text: string;
  muted: string;
  ring: string;
  bar: string;
}

// Coolors pastel tokens mapped via CSS custom properties for crisp Light & Dark themes
export const COOLORS_SWATCHES: PastelSwatch[] = [
  {
    key: "cyan",
    bg: "var(--pastel-cyan-bg)",
    text: "var(--pastel-cyan-ink)",
    muted: "var(--pastel-cyan-muted)",
    ring: "var(--pastel-cyan-ink)",
    bar: "var(--pastel-cyan-bar)",
  },
  {
    key: "blue",
    bg: "var(--pastel-blue-bg)",
    text: "var(--pastel-blue-ink)",
    muted: "var(--pastel-blue-muted)",
    ring: "var(--pastel-blue-ink)",
    bar: "var(--pastel-blue-bar)",
  },
  {
    key: "lavender",
    bg: "var(--pastel-lavender-bg)",
    text: "var(--pastel-lavender-ink)",
    muted: "var(--pastel-lavender-muted)",
    ring: "var(--pastel-lavender-ink)",
    bar: "var(--pastel-lavender-bar)",
  },
  {
    key: "pink",
    bg: "var(--pastel-pink-bg)",
    text: "var(--pastel-pink-ink)",
    muted: "var(--pastel-pink-muted)",
    ring: "var(--pastel-pink-ink)",
    bar: "var(--pastel-pink-bar)",
  },
  {
    key: "peach",
    bg: "var(--pastel-peach-bg)",
    text: "var(--pastel-peach-ink)",
    muted: "var(--pastel-peach-muted)",
    ring: "var(--pastel-peach-ink)",
    bar: "var(--pastel-peach-bar)",
  },
  {
    key: "amber",
    bg: "var(--pastel-amber-bg)",
    text: "var(--pastel-amber-ink)",
    muted: "var(--pastel-amber-muted)",
    ring: "var(--pastel-amber-ink)",
    bar: "var(--pastel-amber-bar)",
  },
  {
    key: "mint",
    bg: "var(--pastel-mint-bg)",
    text: "var(--pastel-mint-ink)",
    muted: "var(--pastel-mint-muted)",
    ring: "var(--pastel-mint-ink)",
    bar: "var(--pastel-mint-bar)",
  },
];

export const CORAL_ACCENT = {
  bg: "var(--accent-coral-bg)",
  hover: "var(--accent-coral-hover)",
  text: "var(--accent-coral-ink)",
  muted: "var(--accent-coral-muted)",
};

export function getSprintSwatch(sprintNumber: number): PastelSwatch {
  return COOLORS_SWATCHES[(sprintNumber - 1) % COOLORS_SWATCHES.length];
}

export function getDifficultyStyle(difficulty: Difficulty): {
  bg: string;
  text: string;
} {
  switch (difficulty) {
    case "Easy":
      return { bg: "var(--pastel-mint-bg)", text: "var(--pastel-mint-ink)" };
    case "Medium":
      return { bg: "var(--pastel-peach-bg)", text: "var(--pastel-peach-ink)" };
    case "Hard":
      return { bg: "var(--pastel-pink-bg)", text: "var(--pastel-pink-ink)" };
  }
}

export function formatMinutesCompact(minutes: number): string {
  const rounded = Math.round(minutes);
  if (rounded < 60) return `${rounded}m`;
  const hrs = Math.floor(rounded / 60);
  const rem = rounded % 60;
  return rem === 0 ? `${hrs}h` : `${hrs}h ${rem}m`;
}

export function formatTimerDisplay(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatReadableDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatShortDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
