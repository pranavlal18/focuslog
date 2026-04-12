import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StreakData } from "../types";
import { getTodayDateString } from "../utils/calculate";
import { useDayStore } from "./useDayStore";

const STREAK_KEY = "aurafocus_streak";

const DEFAULT_STREAK: StreakData = {
  current: 0,
  longest: 0,
  lastGoalHitDate: null,
  totalFocusMinutes: 0,
};

export const useStreak = () => {
  const [streak, setStreak] = useState<StreakData>(DEFAULT_STREAK);
  const [loaded, setLoaded] = useState(false);
  const { getAllDays } = useDayStore();

  useEffect(() => {
    loadStreak();
  }, []);

  const loadStreak = async () => {
    try {
      const data = await AsyncStorage.getItem(STREAK_KEY);
      if (data) {
        const parsed = JSON.parse(data) as StreakData;
        await checkGraceRule(parsed);
      } else {
        setStreak(DEFAULT_STREAK);
      }
    } catch (e) {
      console.error("Failed to load streak", e);
    } finally {
      setLoaded(true);
    }
  };

  // Check if we lost the streak due to a missed goal on a recorded day
  // Grace rule: if no day recorded between lastGoalHitDate and today, streak is kept.
  const checkGraceRule = async (currentStreak: StreakData) => {
    if (!currentStreak.lastGoalHitDate || currentStreak.current === 0) {
      setStreak(currentStreak);
      return;
    }

    const todayStr = getTodayDateString();
    if (currentStreak.lastGoalHitDate === todayStr) {
      // Already hit today, all good
      setStreak(currentStreak);
      return;
    }

    const allDays = await getAllDays();
    
    // Check if any day between lastGoalHitDate and today was recorded but goal was NOT hit
    const missedDay = allDays.find((d) => 
      d.date > currentStreak.lastGoalHitDate! && 
      d.date < todayStr && 
      d.goalHit === false
    );

    if (missedDay) {
      // Streak lost
      const reset: StreakData = {
        ...currentStreak,
        current: 0,
      };
      setStreak(reset);
      await saveStreak(reset);
    } else {
      setStreak(currentStreak);
    }
  };

  const saveStreak = async (data: StreakData) => {
    try {
      await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(data));
      setStreak(data); // ensure state is updated
    } catch (e) {
      console.error("Failed to save streak", e);
    }
  };

  const incrementStreak = async (minutesToday: number) => {
    const today = getTodayDateString();
    
    // If already hit today, we only update totalFocusMinutes
    const isGoalAlreadyHit = streak.lastGoalHitDate === today;
    const newCurrent = isGoalAlreadyHit ? streak.current : streak.current + 1;
    
    const newStreak: StreakData = {
      current: newCurrent,
      longest: Math.max(streak.longest, newCurrent),
      lastGoalHitDate: today,
      totalFocusMinutes: streak.totalFocusMinutes + minutesToday,
    };
    
    await saveStreak(newStreak);
    return newStreak;
  };

  const addFocusMinutes = async (minutes: number) => {
    const newStreak: StreakData = {
      ...streak,
      totalFocusMinutes: (streak.totalFocusMinutes || 0) + minutes,
    };
    await saveStreak(newStreak);
    return newStreak;
  };

  const resetCurrentStreak = async () => {
    const newStreak: StreakData = {
      ...streak,
      current: 0,
    };
    await saveStreak(newStreak);
    return newStreak;
  };

  const overrideStreak = async (newStreak: StreakData) => {
      await saveStreak(newStreak);
      return newStreak;
  };

  return { streak, incrementStreak, addFocusMinutes, resetCurrentStreak, overrideStreak, loaded };
};
