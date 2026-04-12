import AsyncStorage from "@react-native-async-storage/async-storage";
import { Day, Session } from "../types";

const PREFIX = "aurafocus_day_";

/**
 * Validates that a parsed object has the expected Day shape.
 * Returns the object if valid, or null if corrupt.
 */
const validateDay = (data: unknown): Day | null => {
  if (data == null || typeof data !== "object") return null;

  const d = data as Record<string, unknown>;

  // Required fields
  if (typeof d.date !== "string" || !d.date.match(/^\d{4}-\d{2}-\d{2}$/)) return null;
  if (!Array.isArray(d.sessions)) return null;
  if (d.endedAt !== null && typeof d.endedAt !== "number") return null;

  // Validate each session
  for (const s of d.sessions) {
    if (s == null || typeof s !== "object") return null;
    const sess = s as Record<string, unknown>;
    if (sess.type !== "focused" && sess.type !== "distracted") return null;
    if (typeof sess.startTime !== "number") return null;
    if (sess.endTime !== null && typeof sess.endTime !== "number") return null;
  }

  // Optional / nullable fields — coerce safely
  return {
    date: d.date as string,
    sessions: d.sessions as Session[],
    endedAt: (d.endedAt as number | null) ?? null,
    intention: typeof d.intention === "string" ? d.intention : null,
    intentionKept: typeof d.intentionKept === "boolean" ? d.intentionKept : null,
    goalHit: typeof d.goalHit === "boolean" ? d.goalHit : null,
    streakProcessed: typeof d.streakProcessed === "boolean" ? d.streakProcessed : undefined,
  };
};

export const useDayStore = () => {
  const saveDay = async (day: Day): Promise<void> => {
    try {
      await AsyncStorage.setItem(`${PREFIX}${day.date}`, JSON.stringify(day));
    } catch (e) {
      console.error("Failed to save day", e);
    }
  };

  const getDay = async (date: string): Promise<Day | null> => {
    try {
      const data = await AsyncStorage.getItem(`${PREFIX}${date}`);
      if (!data) return null;
      const parsed = JSON.parse(data);
      const validated = validateDay(parsed);
      if (!validated) {
        console.warn(`Corrupt day data for ${date}, skipping.`);
        return null;
      }
      return validated;
    } catch (e) {
      console.error(`Failed to get day ${date}`, e);
      return null;
    }
  };

  const getAllDays = async (): Promise<Day[]> => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const dayKeys = keys.filter((key) => key.startsWith(PREFIX));
      
      const dayStrings = await AsyncStorage.multiGet(dayKeys);
      const days = dayStrings
        .map(([_, val]) => {
          if (!val) return null;
          try {
            return validateDay(JSON.parse(val));
          } catch {
            return null;
          }
        })
        .filter((d): d is Day => d !== null);
        
      // Sort newest first
      return days.sort((a, b) => b.date.localeCompare(a.date));
    } catch (e) {
      console.error("Failed to get all days", e);
      return [];
    }
  };

  const getUnfinishedDay = async (): Promise<Day | null> => {
    const days = await getAllDays();
    return days.find((day) => day.endedAt === null) || null;
  };

  return { saveDay, getDay, getAllDays, getUnfinishedDay };
};
