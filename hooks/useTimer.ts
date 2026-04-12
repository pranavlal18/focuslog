import { useState, useEffect, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";
import { useKeepAwake } from "expo-keep-awake";
import { Session, Day, TimerStatus } from "../types";
import { getTodayDateString } from "../utils/calculate";
import { useDayStore } from "./useDayStore";

export const useTimer = () => {
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [todaySessions, setTodaySessions] = useState<Session[]>([]);
  const [currentSessionStart, setCurrentSessionStart] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0); // for current session display
  
  // For gap detection
  const [backgroundTime, setBackgroundTime] = useState<number | null>(null);
  const [gapDuration, setGapDuration] = useState<number>(0);
  const [showGapModal, setShowGapModal] = useState(false);
  
  const { saveDay } = useDayStore();
  const todayDate = getTodayDateString();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Keep screen awake while focusing or distracted
  useKeepAwake(); // Default behavior: keeps awake as long as component is mounted
  // If we only wanted it active during specific states, we'd use activateKeepAwakeAsync / deactivateKeepAwake
  // But expo-keep-awake hook handles component lifecycle. We can conditionally render a component that uses it
  // or use the imperative API. Let's just keep it awake while the app is foregrounded and status isn't idle/ended.

  useEffect(() => {
    // Tick every second if active
    if (status === "focused" || status === "distracted") {
      timerRef.current = setInterval(() => {
        if (currentSessionStart) {
          setElapsedTime(Date.now() - currentSessionStart);
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setElapsedTime(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, currentSessionStart]);

  // Handle App background/foreground
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState: AppStateStatus) => {
      if (nextAppState === "background" || nextAppState === "inactive") {
        if (status === "focused" || status === "distracted") {
          setBackgroundTime(Date.now());
        }
      } else if (nextAppState === "active") {
        if (backgroundTime && (status === "focused" || status === "distracted")) {
          const now = Date.now();
          const gap = now - backgroundTime;
          // If gap is more than 1 minute, ask user
          if (gap > 60000) {
            setGapDuration(gap);
            setShowGapModal(true);
          }
          setBackgroundTime(null);
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [status, backgroundTime]);

  const saveCurrentState = async (newSessions: Session[], endedAt: number | null = null) => {
    const day: Day = {
      date: todayDate,
      sessions: newSessions,
      endedAt
    };
    await saveDay(day);
  };

  const startDay = async () => {
    const now = Date.now();
    const newSession: Session = { type: "focused", startTime: now, endTime: null };
    const newSessions = [...todaySessions, newSession];
    
    setTodaySessions(newSessions);
    setCurrentSessionStart(now);
    setStatus("focused");
    await saveCurrentState(newSessions);
  };

  const gotDistracted = async () => {
    if (status !== "focused") return;
    const now = Date.now();
    
    // Close current
    const updatedSessions = [...todaySessions];
    const lastSession = updatedSessions[updatedSessions.length - 1];
    if (lastSession) lastSession.endTime = now;
    
    // Open new
    const newSession: Session = { type: "distracted", startTime: now, endTime: null };
    updatedSessions.push(newSession);
    
    setTodaySessions(updatedSessions);
    setCurrentSessionStart(now);
    setStatus("distracted");
    await saveCurrentState(updatedSessions);
  };

  const backOnTrack = async () => {
    if (status !== "distracted") return;
    const now = Date.now();
    
    // Close current
    const updatedSessions = [...todaySessions];
    const lastSession = updatedSessions[updatedSessions.length - 1];
    if (lastSession) lastSession.endTime = now;
    
    // Open new
    const newSession: Session = { type: "focused", startTime: now, endTime: null };
    updatedSessions.push(newSession);
    
    setTodaySessions(updatedSessions);
    setCurrentSessionStart(now);
    setStatus("focused");
    await saveCurrentState(updatedSessions);
  };

  const endDay = async (): Promise<Day> => {
    const now = Date.now();
    const updatedSessions = [...todaySessions];
    
    if (status === "focused" || status === "distracted") {
      const lastSession = updatedSessions[updatedSessions.length - 1];
      if (lastSession) lastSession.endTime = now;
    }
    
    const day: Day = {
      date: todayDate,
      sessions: updatedSessions,
      endedAt: now
    };
    
    setTodaySessions([]);
    setStatus("ended");
    setCurrentSessionStart(null);
    setElapsedTime(0);
    
    await saveDay(day);
    return day;
  };

  const resumeDay = (day: Day) => {
    if (day.date !== todayDate || day.endedAt !== null) return;
    
    setTodaySessions(day.sessions);
    const lastSession = day.sessions[day.sessions.length - 1];
    
    if (lastSession && lastSession.endTime === null) {
      setCurrentSessionStart(lastSession.startTime);
      setStatus(lastSession.type);
    } else {
      setStatus("idle");
    }
  };

  const handleGapFill = async (wasFocused: boolean) => {
    setShowGapModal(false);
    if (!currentSessionStart) return;
    
    const now = Date.now();
    const gapType = wasFocused ? "focused" : "distracted";
    
    // If the gap type is different from current status, we split the session
    if (gapType !== status) {
      const updatedSessions = [...todaySessions];
      const lastSession = updatedSessions[updatedSessions.length - 1];
      
      if (lastSession && backgroundTime) {
        lastSession.endTime = backgroundTime;
        
        // The gap session
        updatedSessions.push({
          type: gapType,
          startTime: backgroundTime,
          endTime: now
        });
        
        // Auto resume whatever state user picks
        const newSession: Session = { type: gapType, startTime: now, endTime: null };
        updatedSessions.push(newSession);
        
        setTodaySessions(updatedSessions);
        setCurrentSessionStart(now);
        setStatus(gapType);
        await saveCurrentState(updatedSessions);
      }
    } else {
      // If same type, just let the timer jump forward (no session change needed)
      setElapsedTime(now - currentSessionStart);
    }
    
    setGapDuration(0);
  };

  return {
    status,
    todaySessions,
    currentSessionStart,
    elapsedTime,
    showGapModal,
    gapDuration,
    startDay,
    gotDistracted,
    backOnTrack,
    endDay,
    resumeDay,
    handleGapFill
  };
};
