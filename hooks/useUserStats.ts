import { useMemo } from "react";
import { UserLevel, Day } from "../types";

export const LEVELS: UserLevel[] = [
  { 
    title: "Apprentice", 
    minMinutes: 0, 
    maxMinutes: 300, 
    nextLevel: "Focus Initiate",
    rangeLabel: "0 – 5 hours",
    description: "You are just starting your journey into deep work."
  },
  { 
    title: "Focus Initiate", 
    minMinutes: 301, 
    maxMinutes: 1200, 
    nextLevel: "Deep Work Practitioner",
    rangeLabel: "5 – 20 hours",
    description: "You’ve built the foundational habit of focusing."
  },
  { 
    title: "Deep Work Practitioner", 
    minMinutes: 1201, 
    maxMinutes: 6000, 
    nextLevel: "Zen Master",
    rangeLabel: "20 – 100 hours",
    description: "You can sustain long periods of high-intensity focus."
  },
  { 
    title: "Zen Master", 
    minMinutes: 6001, 
    maxMinutes: null,
    rangeLabel: "100+ hours",
    description: "You have mastered your attention and can enter 'flow state' at will."
  },
];

export const useUserStats = (totalFocusMinutes: number, allDays: Day[]) => {
  const currentLevel = useMemo(() => {
    return LEVELS.find(
      (l) =>
        totalFocusMinutes >= l.minMinutes &&
        (l.maxMinutes === null || totalFocusMinutes <= l.maxMinutes)
    ) || LEVELS[0];
  }, [totalFocusMinutes]);

  const levelProgress = useMemo(() => {
    if (currentLevel.maxMinutes === null) return 1;
    const range = currentLevel.maxMinutes - currentLevel.minMinutes;
    const progress = totalFocusMinutes - currentLevel.minMinutes;
    return Math.min(Math.max(progress / range, 0), 1);
  }, [totalFocusMinutes, currentLevel]);

  const hourlyDistribution = useMemo(() => {
    const distribution = new Array(24).fill(0);

    allDays.forEach((day) => {
      day.sessions.forEach((session) => {
        if (session.type === "focused") {
          const start = new Date(session.startTime);
          const end = new Date(session.endTime || Date.now());
          
          let current = new Date(start);
          while (current < end) {
            const hour = current.getHours();
            const nextHour = new Date(current);
            nextHour.setHours(hour + 1, 0, 0, 0);
            
            const segmentEnd = nextHour < end ? nextHour : end;
            const minutes = (segmentEnd.getTime() - current.getTime()) / 60000;
            
            distribution[hour] += minutes;
            current = segmentEnd;
          }
        }
      });
    });

    return distribution;
  }, [allDays]);

  const peakHour = useMemo(() => {
    let max = 0;
    let hour = -1;
    hourlyDistribution.forEach((val, i) => {
      if (val > max) {
        max = val;
        hour = i;
      }
    });
    return hour;
  }, [hourlyDistribution]);

  return {
    currentLevel,
    levelProgress,
    hourlyDistribution,
    peakHour,
    totalFocusMinutes,
  };
};
