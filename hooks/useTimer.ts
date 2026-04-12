import { useState, useEffect, useRef } from "react";
import { Alert, AppState, AppStateStatus } from "react-native";
import * as Haptics from "expo-haptics";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { Session, Day, TimerStatus, Settings } from "../types";
import { getTodayDateString } from "../utils/calculate";
import { useDayStore } from "./useDayStore";

export const useTimer = (settings: Settings) => {
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [todaySessions, setTodaySessions] = useState<Session[]>([]);
  const [currentSessionStart, setCurrentSessionStart] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [intention, setIntention] = useState<string | null>(null);

  const elapsedTime = currentSessionStart ? currentTime - currentSessionStart : 0;
  
  // For gap detection
  const [backgroundTime, setBackgroundTime] = useState<number | null>(null);
  const [gapDuration, setGapDuration] = useState<number>(0);
  const [showGapModal, setShowGapModal] = useState(false);
  
  // For Smart Breaks
  const [accumulatedFocusBlockTime, setAccumulatedFocusBlockTime] = useState(0); // focus ms from finished sessions in this block
  const focusBlockDuration = accumulatedFocusBlockTime + (status === "focused" && currentSessionStart ? currentTime - currentSessionStart : 0);
  const [showBreakModal, setShowBreakModal] = useState(false);
  const distractionStartTime = useRef<number | null>(null);
  const alertedForSession = useRef<string | null>(null); // To prevent multiple alerts per session
  
  const { saveDay } = useDayStore();
  const todayDate = getTodayDateString();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Keep screen awake only while actively timing
  useEffect(() => {
    if (status === "focused" || status === "distracted") {
      activateKeepAwakeAsync("timer").catch(() => {});
    } else {
      deactivateKeepAwake("timer");
    }
    return () => {
      deactivateKeepAwake("timer");
    };
  }, [status]);

  useEffect(() => {
    // Tick every second if active to force re-render
    if (status === "focused" || status === "distracted") {
      timerRef.current = setInterval(() => {
        const now = Date.now();
        
        // Security check for manual clock adjustment (backwards)
        if (now < currentTime - 10000) { // More than 10s jump backwards
          Alert.alert(
            "Time Sync Error",
            "A shift in device time was detected. Session timing may be adjusted."
          );
          if (currentSessionStart) {
            setCurrentSessionStart(now - (currentTime - currentSessionStart));
          }
        }

        setCurrentTime(now);
        
        if (status === "focused") {
          // Check for smart break
          if (focusBlockDuration >= 5400000 && !showBreakModal) {
            setShowBreakModal(true);
          }
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (status === "idle" || status === "ended") {
        setAccumulatedFocusBlockTime(0);
        alertedForSession.current = null;
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, currentSessionStart, showBreakModal]);

  // Separate effect for alerts so they don't depend on interval tick
  useEffect(() => {
    if ((status === "focused" || status === "distracted") && currentSessionStart) {
      const targetMins = status === "focused" ? settings.focusSessionMinutes : settings.breakSessionMinutes;
      const targetMs = (targetMins || (status === "focused" ? 25 : 5)) * 60 * 1000;
      
      const elapsed = currentTime - currentSessionStart;
      const sessionKey = `${status}-${currentSessionStart}`;

      if (elapsed >= targetMs && alertedForSession.current !== sessionKey) {
        alertedForSession.current = sessionKey;
        
        if (status === "focused") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Alert.alert(
            "Focus Session Complete",
            `You've reached your focus goal of ${settings.focusSessionMinutes}m! Time for a break?`,
            [
              { text: "Keep Going", style: "cancel" },
              { text: "Start Break", onPress: () => gotDistracted() }
            ]
          );
        } else {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          Alert.alert(
            "Break Over",
            `Your ${settings.breakSessionMinutes}m break is up. Ready to get back to work?`,
            [
              { text: "A bit more", style: "cancel" },
              { text: "Back to Focus", onPress: () => backOnTrack() }
            ]
          );
        }
      }
    }
  }, [currentTime, status, currentSessionStart, settings]);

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
          } else if (gap < -5000) {
            // Clock moved backwards significantly
            Alert.alert("Time Error", "Device clock was moved backwards. Resetting current session start to maintain integrity.");
            if (currentSessionStart) {
              setCurrentSessionStart(now - (currentTime - currentSessionStart));
            }
          }
          setBackgroundTime(null);
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [status, backgroundTime]);

  const saveCurrentState = async (newSessions: Session[], endedAt: number | null = null, currentIntention: string | null = intention) => {
    const day: Day = {
      date: todayDate,
      sessions: newSessions,
      endedAt,
      intention: currentIntention,
      intentionKept: null,
      goalHit: null
    };
    await saveDay(day);
  };

  const startDay = async (newIntention: string | null = null) => {
    const now = Date.now();
    const newSession: Session = { type: "focused", startTime: now, endTime: null };
    const newSessions = [...todaySessions, newSession];
    
    setTodaySessions(newSessions);
    setCurrentSessionStart(now);
    setIntention(newIntention);
    setStatus("focused");
    await saveCurrentState(newSessions, null, newIntention);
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
    distractionStartTime.current = now;
    setStatus("distracted");
    
    // Add current session time to accumulation
    if (currentSessionStart) {
      setAccumulatedFocusBlockTime(prev => prev + (now - currentSessionStart));
    }

    await saveCurrentState(updatedSessions);
  };

  const backOnTrack = async () => {
    if (status !== "distracted") return;
    const now = Date.now();
    
    // Check if distraction was long (> 5 mins = 300,000 ms)
    if (distractionStartTime.current && (now - distractionStartTime.current > 300000)) {
      setAccumulatedFocusBlockTime(0);
    }
    distractionStartTime.current = null;
    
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

  const endDay = async (dailyGoalMinutes: number): Promise<Day> => {
    const now = Date.now();
    const updatedSessions = [...todaySessions];
    
    if (status === "focused" || status === "distracted") {
      const lastSession = updatedSessions[updatedSessions.length - 1];
      if (lastSession) lastSession.endTime = now;
    }
    
    // Calculate total focused time
    const focusedTimeMs = updatedSessions
      .filter((s) => s.type === "focused")
      .reduce((acc, s) => acc + ((s.endTime || now) - s.startTime), 0);
      
    const goalHit = focusedTimeMs >= dailyGoalMinutes * 60 * 1000;

    const day: Day = {
      date: todayDate,
      sessions: updatedSessions,
      endedAt: now,
      intention,
      intentionKept: null,
      goalHit
    };
    
    setTodaySessions([]);
    setStatus("ended");
    setCurrentSessionStart(null);
    setCurrentTime(Date.now());
    setIntention(null);
    
    await saveDay(day);
    return day;
  };

  const resumeDay = (day: Day) => {
    if (day.date !== todayDate || day.endedAt !== null) return;
    
    setTodaySessions(day.sessions);
    setIntention(day.intention || null);
    const lastSession = day.sessions[day.sessions.length - 1];
    
    if (lastSession && lastSession.endTime === null) {
      setCurrentSessionStart(lastSession.startTime);
      setStatus(lastSession.type);
    } else {
      setStatus("idle");
    }
  };

  const restartSession = async () => {
    if (status === "idle" || status === "ended") return;
    const now = Date.now();
    
    const updatedSessions = [...todaySessions];
    const lastSession = updatedSessions[updatedSessions.length - 1];
    if (lastSession) {
      lastSession.startTime = now;
      lastSession.endTime = null;
    }
    
    setCurrentSessionStart(now);
    setCurrentTime(now);
    setAccumulatedFocusBlockTime(0);
    await saveCurrentState(updatedSessions);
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
      setCurrentTime(now);
    }
    
    setGapDuration(0);
  };

  return {
    status,
    todaySessions,
    currentSessionStart,
    elapsedTime,
    intention,
    showGapModal,
    gapDuration,
    focusBlockDuration,
    showBreakModal,
    setShowBreakModal,
    resetFocusBlock: () => setAccumulatedFocusBlockTime(0),
    restartSession,
    startDay,
    gotDistracted,
    backOnTrack,
    endDay,
    resumeDay,
    handleGapFill
  };
};
