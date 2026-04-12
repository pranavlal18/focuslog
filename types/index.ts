export type SessionType = "focused" | "distracted";

export type Session = {
  type: SessionType;
  startTime: number;
  endTime: number | null;
};

export type Day = {
  date: string; // YYYY-MM-DD
  sessions: Session[];
  endedAt: number | null;
  intention: string | null;
  intentionKept: boolean | null;
  goalHit: boolean | null;
  streakProcessed?: boolean;
};

export type StreakData = {
  current: number;
  longest: number;
  lastGoalHitDate: string | null;
  totalFocusMinutes: number; // For levels
};

export type UserLevel = {
  title: string;
  minMinutes: number;
  maxMinutes: number | null;
  nextLevel?: string;
  description?: string;
  rangeLabel?: string;
};

export type Settings = {
  dailyGoalMinutes: number;
  focusSessionMinutes: number;
  breakSessionMinutes: number;
};

export type TimerStatus = "idle" | "focused" | "distracted" | "ended";
