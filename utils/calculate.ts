import { Session, SessionType } from "../types";

export const getTotalDuration = (sessions: Session[], type: SessionType, now = Date.now()): number => {
  return sessions
    .filter((s) => s.type === type)
    .reduce((total, s) => {
      const start = s.startTime;
      const end = s.endTime || now;
      return total + (end - start);
    }, 0) / (1000 * 60); // Convert to minutes
};

export const getTotalFocused = (sessions: Session[], now?: number): number => {
  return getTotalDuration(sessions, "focused", now);
};

export const getTotalWasted = (sessions: Session[], now?: number): number => {
  return getTotalDuration(sessions, "distracted", now);
};

export const getDistractionCount = (sessions: Session[]): number => {
  return sessions.filter((s) => s.type === "distracted").length;
};

export const getLongestStreak = (sessions: Session[], now = Date.now()): number => {
  return sessions
    .filter((s) => s.type === "focused")
    .map((s) => ((s.endTime || now) - s.startTime) / (1000 * 60))
    .reduce((max, duration) => Math.max(max, duration), 0);
};

export const formatDuration = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

export const formatTimeDisplay = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  if (h > 0) return `${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
};

export const formatDate = (dateStr: string): string => {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
};

// 96 slots for 24 hours (15 mins each)
export const getHeatmapSlots = (sessions: Session[], dateStr: string): Array<{ type: "focused" | "distracted" | "idle" }> => {
  const slots: Array<{ type: "focused" | "distracted" | "idle" }> = Array(96).fill({ type: "idle" });
  
  const [year, month, day] = dateStr.split("-").map(Number);
  const dayStart = new Date(year, month - 1, day, 0, 0, 0).getTime();
  const dayEnd = dayStart + 24 * 60 * 60 * 1000;
  
  const SLOT_DURATION = 15 * 60 * 1000; // 15 mins in ms
  
  for (let i = 0; i < 96; i++) {
    const slotStart = dayStart + i * SLOT_DURATION;
    const slotEnd = slotStart + SLOT_DURATION;
    
    // Find if a session covers the majority of this slot
    // For simplicity, we just check if any session overlaps with this slot's midpoint
    const midPoint = slotStart + SLOT_DURATION / 2;
    
    const overlappingSession = sessions.find((s) => {
      const sStart = s.startTime;
      const sEnd = s.endTime || Date.now();
      return midPoint >= sStart && midPoint <= Math.min(sEnd, dayEnd);
    });
    
    if (overlappingSession) {
      slots[i] = { type: overlappingSession.type };
    }
  }
  
  return slots;
};

export const getTodayDateString = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};
