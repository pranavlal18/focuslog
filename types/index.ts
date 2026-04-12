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
};

export type TimerStatus = "idle" | "focused" | "distracted" | "ended";
