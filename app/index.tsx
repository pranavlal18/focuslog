import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, Alert, ScrollView } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Day } from "../types";
import { THEME } from "../constants/theme";
import { useTimer } from "../hooks/useTimer";
import { useDayStore } from "../hooks/useDayStore";
import { formatDate, getTodayDateString } from "../utils/calculate";
import { useSettings } from "../hooks/useSettings";
import { useStreak } from "../hooks/useStreak";
import TimerDisplay from "../components/TimerDisplay";
import DayCounter from "../components/DayCounter";
import ActionButton from "../components/ActionButton";
import BackgroundModal from "../components/BackgroundModal";
import ProgressRing from "../components/ProgressRing";
import IntentionModal from "../components/IntentionModal";
import IntentionCard from "../components/IntentionCard";
import StreakBadge from "../components/StreakBadge";
import FocusLevelBadge from "../components/FocusLevelBadge";
import BreakModal from "../components/BreakModal";
import SessionArc from "../components/SessionArc";
import HorizontalProgressBar from "../components/HorizontalProgressBar";
import { useUserStats } from "../hooks/useUserStats";

export default function HomeScreen() {
  const { settings, loaded: settingsLoaded } = useSettings();
  const timer = useTimer(settings);
  const { getUnfinishedDay, saveDay, getAllDays } = useDayStore();
  const { streak, loaded: streakLoaded } = useStreak();
  const [loaded, setLoaded] = useState(false);
  const [showIntentionModal, setShowIntentionModal] = useState(false);
  const [allDays, setAllDays] = useState<Day[]>([]);
  
  const calculateTotalFocused = () => {
    let total = 0;
    for (const session of timer.todaySessions) {
      if (session.type === "focused") {
        const end = session.endTime || Date.now();
        total += (end - session.startTime);
      }
    }
    return total;
  };

  const totalFocusedMs = calculateTotalFocused();
  const totalFocusedMinutesToday = totalFocusedMs / 60000;
  const stats = useUserStats((streak.totalFocusMinutes || 0) + totalFocusedMinutesToday, allDays);

  const goalMs = settings.dailyGoalMinutes * 60 * 1000;
  const progressRatio = goalMs > 0 ? totalFocusedMs / goalMs : 0;

  const formatGoal = (mins: number) => {
    const hrs = Math.floor(mins / 60);
    const rm = mins % 60;
    if (rm === 0) return `${hrs}h`;
    return `${hrs}h ${rm}m`;
  };

  const getBigNum = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    return mins;
  };

  useEffect(() => {
    const init = async () => {
      const unfinished = await getUnfinishedDay();
      if (unfinished) {
        const todayStr = getTodayDateString();
        if (unfinished.date === todayStr) {
          // Resume today's session
          timer.resumeDay(unfinished);
        } else {
          // Auto-close old day at midnight
          const [y, m, d] = unfinished.date.split("-").map(Number);
          const midnight = new Date(y, m - 1, d, 23, 59, 59).getTime();
          const closedSessions = unfinished.sessions.map((s) => ({
            ...s,
            endTime: s.endTime || midnight,
          }));
          const closedDay = {
            ...unfinished,
            sessions: closedSessions,
            endedAt: midnight,
          };
          await saveDay(closedDay);
          Alert.alert(
            "Previous Day Closed",
            `Your session from ${formatDate(unfinished.date)} was automatically ended at midnight.`
          );
        }
      }
      
      const all = await getAllDays();
      setAllDays(all);
      
      setLoaded(true);
    };
    init();
  }, []);

  const handleAction = () => {
    switch (timer.status) {
      case "idle":
        setShowIntentionModal(true);
        break;
      case "focused":
        timer.gotDistracted();
        break;
      case "distracted":
        timer.backOnTrack();
        break;
    }
  };

  const handleStartWithIntention = (intention: string | null) => {
    setShowIntentionModal(false);
    timer.startDay(intention);
  };

  const handleEndDay = () => {
    if (timer.todaySessions.length === 0) {
      Alert.alert("No Sessions", "You haven't started your day yet.");
      return;
    }

    Alert.alert("End Day", "Are you sure you want to end your day?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "End Day",
        style: "destructive",
        onPress: async () => {
          const day = await timer.endDay(settings.dailyGoalMinutes);
          router.push({
            pathname: "/summary/[date]",
            params: { date: day.date, fromEndDay: "true" },
          });
        },
      },
    ]);
  };

  const handleRestart = () => {
    if (timer.status === "idle" || timer.status === "ended") return;
    
    Alert.alert(
      "Restart Session",
      "This will reset your current timer to zero. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Restart", 
          onPress: () => timer.restartSession() 
        }
      ]
    );
  };

  const getStatusLabel = () => {
    switch (timer.status) {
      case "focused":
        return { text: "FOCUSED", color: THEME.colors.focused };
      case "distracted":
        return { text: "DISTRACTED", color: THEME.colors.distracted };
      case "ended":
        return { text: "DAY ENDED", color: THEME.colors.idle };
      default:
        return { text: "READY", color: THEME.colors.idle };
    }
  };

  const statusLabel = getStatusLabel();

  const isGoalMet = progressRatio >= 1;
  const bonusMins = isGoalMet ? Math.floor((totalFocusedMs - goalMs) / 60000) : 0;
  const progressLabel = isGoalMet 
    ? `Goal Met! (+${bonusMins}m)` 
    : `${Math.round(progressRatio * 100)}% of ${formatGoal(settings.dailyGoalMinutes)}`;

  const FOCUS_TARGET_MS = (settings.focusSessionMinutes || 25) * 60 * 1000;
  const BREAK_TARGET_MS = (settings.breakSessionMinutes || 5) * 60 * 1000;

  const sessionProgress = timer.status === "distracted"
    ? (BREAK_TARGET_MS > 0 ? Math.min(1, timer.elapsedTime / BREAK_TARGET_MS) : 0)
    : (FOCUS_TARGET_MS > 0 ? Math.min(1, timer.elapsedTime / FOCUS_TARGET_MS) : 0);

  if (!loaded || !settingsLoaded || !streakLoaded) return <View style={styles.container} />;

  return (
    <SafeAreaView style={styles.container}>
      {/* Background Blobs */}
      <View style={styles.blob1} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <FocusLevelBadge 
              level={stats.currentLevel} 
              progress={stats.levelProgress} 
              variant="compact"
            />
          </View>
          <View style={styles.headerRight}>
            <Pressable
              onPress={() => router.push("/insights")}
              style={({ pressed }) => [styles.iconPill, pressed && { opacity: 0.6 }]}
              accessibilityLabel="View insights"
              accessibilityRole="button"
            >
              <Ionicons name="flash" size={16} color={THEME.colors.background} />
            </Pressable>
            <Pressable
              onPress={() => router.push("/history")}
              style={({ pressed }) => [styles.iconPill, pressed && { opacity: 0.6 }]}
              accessibilityLabel="View history"
              accessibilityRole="button"
            >
              <Ionicons name="menu" size={20} color={THEME.colors.background} />
            </Pressable>
            <Pressable
              onPress={() => router.push("/settings")}
              style={({ pressed }) => [styles.iconPill, pressed && { opacity: 0.6 }]}
              accessibilityLabel="Open settings"
              accessibilityRole="button"
            >
              <Ionicons name="settings-sharp" size={18} color={THEME.colors.background} />
            </Pressable>
          </View>
        </View>

        {/* Status */}
        <View style={styles.statusRow}>
          <View style={[styles.livePill, timer.status === "distracted" && styles.distractedPill]}>
            <View style={[styles.liveDot, timer.status === "distracted" && styles.distractedDot]} />
            <Text style={styles.liveText}>
              {timer.status === "distracted" ? "Off Track" : "Live"}
            </Text>
          </View>
          <Text style={styles.statusSub}>
            {timer.status === "distracted" ? "Time being wasted..." : "Deep work mode on"}
          </Text>
        </View>

        {/* Big Number Block */}
        <View style={styles.bigNumberBlock}>
          <Text style={styles.bigLabel}>Today's focus</Text>
          <Text style={styles.bigNum}>
            {getBigNum(totalFocusedMs)}<Text style={styles.bigUnit}>min</Text>
          </Text>
          <HorizontalProgressBar 
            progress={progressRatio} 
            label={progressLabel}
            activeColor={isGoalMet ? THEME.colors.gold : THEME.colors.primary}
          />
        </View>

        {/* Active Session Card */}
        <View style={styles.sessionCard}>
          <View style={styles.sessionLeft}>
            <Text style={styles.sessionLabel}>Current session</Text>
            <TimerDisplay 
              elapsedTime={timer.elapsedTime} 
              status={timer.status} 
              variant="v2"
            />
          </View>
          <SessionArc progress={sessionProgress} status={timer.status} />
        </View>

        {/* Bottom Stats Row */}
        <View style={styles.bottomRow}>
          <View style={styles.miniCard}>
            <Text style={styles.miniLabel}>Sessions</Text>
            <Text style={styles.miniVal}>{timer.todaySessions.length}</Text>
            <Text style={styles.miniSub}>today</Text>
          </View>
          <View style={styles.miniCard}>
            <Text style={styles.miniLabel}>Streak</Text>
            <Text style={styles.miniVal}>{streak.current}</Text>
            <Text style={styles.miniSub}>days in a row</Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <Pressable 
            style={styles.ctrlSm}
            onPress={handleRestart}
            accessibilityLabel="Restart current session"
            accessibilityRole="button"
          >
            <Ionicons name="refresh-outline" size={20} color={THEME.colors.primary} />
          </Pressable>
          
          <Pressable 
            style={styles.ctrlMain}
            onPress={handleAction}
            accessibilityLabel={timer.status === "focused" ? "Take a break" : timer.status === "distracted" ? "Back to focus" : "Start focusing"}
            accessibilityRole="button"
          >
            <Ionicons 
              name={timer.status === "focused" ? "pause" : "play"} 
              size={28} 
              color={THEME.colors.background} 
            />
          </Pressable>

          <Pressable 
            style={styles.ctrlSm}
            onPress={handleEndDay}
            accessibilityLabel="End day"
            accessibilityRole="button"
          >
            <Ionicons name="chevron-forward" size={20} color={THEME.colors.primary} />
          </Pressable>
        </View>
      </ScrollView>

      {/* Background Gap Modal */}
      <BackgroundModal
        visible={timer.showGapModal}
        gapDuration={timer.gapDuration}
        onSelectFocused={() => timer.handleGapFill(true)}
        onSelectDistracted={() => timer.handleGapFill(false)}
      />

      <IntentionModal 
        visible={showIntentionModal} 
        onSubmit={handleStartWithIntention} 
      />

      <BreakModal
        visible={timer.showBreakModal}
        onClose={() => timer.setShowBreakModal(false)}
        onResetTimer={() => timer.resetFocusBlock()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  blob1: {
    position: "absolute",
    width: 280,
    height: 280,
    backgroundColor: THEME.colors.blob1,
    borderRadius: 140,
    top: -80,
    right: -80,
    opacity: 0.4,
  },
  content: {
    flexGrow: 1,
    paddingTop: THEME.spacing.lg,
    paddingHorizontal: THEME.spacing.lg,
    paddingBottom: THEME.spacing.xxl,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerRight: {
    flexDirection: "row",
    gap: 8,
  },
  iconPill: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: THEME.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 36,
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: THEME.colors.primary,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: THEME.colors.success,
  },
  liveText: {
    color: THEME.colors.background,
    fontSize: 11,
    fontFamily: THEME.fonts.bold,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  distractedPill: {
    backgroundColor: THEME.colors.distracted,
  },
  distractedDot: {
    backgroundColor: THEME.colors.background,
  },
  statusSub: {
    fontSize: 12,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
  },
  bigNumberBlock: {
    marginBottom: 32,
  },
  bigLabel: {
    fontSize: 11,
    fontFamily: THEME.fonts.bold,
    color: THEME.colors.subtext,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  bigNum: {
    fontSize: 80,
    fontFamily: THEME.fonts.bold,
    color: THEME.colors.primary,
    letterSpacing: -3,
  },
  bigUnit: {
    fontSize: 24,
    fontFamily: THEME.fonts.regular,
    color: THEME.colors.subtext,
    letterSpacing: 0,
    marginLeft: 4,
  },
  sessionCard: {
    backgroundColor: THEME.colors.card,
    borderRadius: 24,
    padding: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  sessionLeft: {
    flex: 1,
  },
  sessionLabel: {
    fontSize: 11,
    fontFamily: THEME.fonts.medium,
    color: THEME.colors.subtext, // Session label color
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  bottomRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  miniCard: {
    flex: 1,
    backgroundColor: THEME.colors.surface,
    borderRadius: 18,
    padding: 16,
  },
  miniLabel: {
    fontSize: 10,
    fontFamily: THEME.fonts.bold,
    color: THEME.colors.subtext,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  miniVal: {
    fontSize: 26,
    fontFamily: THEME.fonts.bold,
    color: THEME.colors.primary,
    letterSpacing: -1,
  },
  miniSub: {
    fontSize: 11,
    fontFamily: THEME.fonts.regular,
    color: THEME.colors.subtext,
    marginTop: 2,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    marginTop: 8,
  },
  ctrlSm: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: THEME.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  ctrlMain: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: THEME.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});
