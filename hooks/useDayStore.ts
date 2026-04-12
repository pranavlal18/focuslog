import AsyncStorage from "@react-native-async-storage/async-storage";
import { Day } from "../types";

const PREFIX = "focuslog_day_";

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
      return data ? JSON.parse(data) : null;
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
        .map(([_, val]) => val ? JSON.parse(val) as Day : null)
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
