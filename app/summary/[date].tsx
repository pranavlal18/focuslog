import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, Alert, ScrollView } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { THEME } from "../../constants/theme";
import { useDayStore } from "../../hooks/useDayStore";
import { Day } from "../../types";
import {
  getTotalFocused,
  getTotalWasted,
  getDistractionCount,
  getLongestStreak,
  formatDuration,
  formatDate,
} from "../../utils/calculate";
import HeatmapGrid from "../../components/HeatmapGrid";
import { useStreak } from "../../hooks/useStreak";
import { useSettings } from "../../hooks/useSettings";
import { useUserStats } from "../../hooks/useUserStats";
import FocusLevelBadge from "../../components/FocusLevelBadge";

export default function SummaryScreen() {
  const { date, fromEndDay } = useLocalSearchParams<{
    date: string;
    fromEndDay?: string;
  }>();
  const [day, setDay] = useState<Day | null>(null);
  const [allDays, setAllDays] = useState<Day[]>([]);
  const { getDay, saveDay, getAllDays } = useDayStore();
  const { streak, incrementStreak, resetCurrentStreak, addFocusMinutes } = useStreak();
  const { settings } = useSettings();

  const calculateLifetimeMinutes = (days: Day[]) => {
    return days.reduce((acc, day) => {
      const dayMinutes = day.sessions
        .filter((s) => s.type === "focused")
        .reduce((sum, s) => {
          const start = s.startTime;
          const end = s.endTime || (day.endedAt || Date.now());
          return sum + (end - start);
        }, 0);
      return acc + (dayMinutes / 60000);
    }, 0);
  };

  const lifetimeFocusMinutes = calculateLifetimeMinutes(allDays);
  const stats = useUserStats(lifetimeFocusMinutes, allDays);
  
  useEffect(() => {
    const load = async () => {
      if (date) {
        const d = await getDay(date);
        setDay(d);
      }
      const all = await getAllDays();
      setAllDays(all);
    };
    load();
  }, [date]);

  if (!day) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const endedAtTime = day.endedAt || Date.now();
  const focused = getTotalFocused(day.sessions, endedAtTime);
  const wasted = getTotalWasted(day.sessions, endedAtTime);
  const distractions = getDistractionCount(day.sessions);
  const longestStreak = getLongestStreak(day.sessions, endedAtTime);
  const totalMinutes = focused + wasted;
  const focusPercentage = totalMinutes > 0 ? Math.round((focused / totalMinutes) * 100) : 0;

  const handleSaveDay = async () => {
    if (!day) return;

    let updatedDay = day;

    // Handle streak update only once — persisted in the Day model
    if (fromEndDay === "true" && !day.streakProcessed) {
      if (day.goalHit) {
        await incrementStreak(focused);
      } else {
        await addFocusMinutes(focused);
        await resetCurrentStreak();
      }
      // Mark as processed so force-close + reopen won't double-count
      updatedDay = { ...day, streakProcessed: true };
      setDay(updatedDay);
    }

    await saveDay(updatedDay);
    router.replace("/");
  };

  const setIntentionKept = (kept: boolean) => {
    if (!day) return;
    setDay({ ...day, intentionKept: kept });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Subtle green gradient at top for positive reinforcement */}
      <LinearGradient
        colors={[THEME.colors.focused + "10", "transparent"]}
        style={styles.topGradient}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          {!fromEndDay && (
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.5 }]}
            >
              <Ionicons name="arrow-back" size={24} color={THEME.colors.text} />
            </Pressable>
          )}
          <View style={styles.headerText}>
            <Text style={styles.title}>Day Summary</Text>
            <Text style={styles.date}>{formatDate(day.date)}</Text>
          </View>
        </View>

        {/* Rank Progress */}
        <View style={{ paddingHorizontal: THEME.spacing.lg, marginBottom: 20 }}>
          <FocusLevelBadge 
            level={stats.currentLevel} 
            progress={stats.levelProgress} 
            variant="full"
          />
        </View>

        {/* Focus Score */}
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>Focus Score</Text>
          <Text style={[styles.scoreValue, {
            color: focusPercentage >= 70 ? THEME.colors.focused :
                   focusPercentage >= 40 ? THEME.colors.gold :
                   THEME.colors.distracted
          }]}>
            {focusPercentage}%
          </Text>
        </View>

        {/* Stat Cards */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { borderColor: THEME.colors.focused + "30" }]}>
            <MaterialCommunityIcons name="target" size={20} color={THEME.colors.focused} style={{ marginBottom: 6 }} />
            <Text style={styles.statValue}>{formatDuration(focused)}</Text>
            <Text style={styles.statLabel}>Focused</Text>
          </View>

          <View style={[styles.statCard, { borderColor: THEME.colors.distracted + "30" }]}>
            <Ionicons name="bed-outline" size={20} color={THEME.colors.distracted} style={{ marginBottom: 6 }} />
            <Text style={styles.statValue}>{formatDuration(wasted)}</Text>
            <Text style={styles.statLabel}>Wasted</Text>
          </View>

          <View style={[styles.statCard, { borderColor: THEME.colors.idle + "30" }]}>
            <Ionicons name="refresh" size={20} color={THEME.colors.idle} style={{ marginBottom: 6 }} />
            <Text style={styles.statValue}>{distractions}</Text>
            <Text style={styles.statLabel}>Distractions</Text>
          </View>
        </View>

        {/* Intention Reflection */}
        {day.intention && (
          <View style={styles.reflectionCard}>
            <Text style={styles.reflectionPrompt}>Daily Intention</Text>
            <Text style={styles.intentionText}>"{day.intention}"</Text>
            
            {day.intentionKept === null ? (
              <View style={styles.reflectionOptions}>
                <Text style={styles.didYouText}>Did you do it?</Text>
                <View style={styles.optionButtons}>
                  <Pressable 
                    onPress={() => setIntentionKept(true)}
                    style={styles.optionBtn}
                  >
                    <Ionicons name="checkmark-circle" size={24} color={THEME.colors.focused} />
                    <Text style={styles.optionLabel}>Yes</Text>
                  </Pressable>
                  <Pressable 
                    onPress={() => setIntentionKept(false)}
                    style={styles.optionBtn}
                  >
                    <Ionicons name="sad-outline" size={24} color={THEME.colors.distracted} />
                    <Text style={styles.optionLabel}>Not really</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.reflectionResult}>
                <Text style={styles.resultText}>
                  {day.intentionKept ? "✅ You nailed it!" : "😔 Not this time, but tomorrow is a new day."}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Goal Hit Card */}
        <View style={[styles.goalStatusCard, day.goalHit && styles.goalHitActive]}>
          <View style={styles.goalStatusHeader}>
            <MaterialCommunityIcons 
              name={day.goalHit ? "bullseye" : "trending-down"} 
              size={24} 
              color={day.goalHit ? THEME.colors.gold : THEME.colors.distracted} 
            />
            <Text style={styles.goalStatusTitle}>
              {day.goalHit ? "Goal Reached!" : "Goal Not Hit"}
            </Text>
          </View>
          <Text style={styles.goalStatusSub}>
            {day.goalHit 
              ? `You focused for ${formatDuration(focused)}, exceeding your ${settings.dailyGoalMinutes}m target.`
              : `You focus for ${formatDuration(focused)}, which was under your ${settings.dailyGoalMinutes}m goal.`
            }
          </Text>
          {fromEndDay === "true" && (
            <Text style={[styles.streakStatus, day.goalHit ? {color: THEME.colors.focused} : {color: THEME.colors.distracted}]}>
              {day.goalHit ? "🔥 Streak extended!" : "😔 Streak reset to 0"}
            </Text>
          )}
        </View>

        {/* Longest Streak (Sessions in one go) */}
        <View style={styles.streakCard}>
          <View style={styles.streakHeader}>
            <Ionicons name="flash" size={16} color={THEME.colors.focused} />
            <Text style={styles.streakTitle}>Longest Single Focus</Text>
          </View>
          <Text style={styles.streakValue}>{formatDuration(longestStreak)}</Text>
        </View>

        {/* Heatmap */}
        <View style={styles.heatmapCard}>
          <HeatmapGrid sessions={day.sessions} dateStr={day.date} />
        </View>

        {/* Action */}
        {fromEndDay === "true" ? (
          <Pressable
            onPress={handleSaveDay}
            style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.8 }]}
          >
            <Text style={styles.saveBtnText}>Save & Go Home</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  topGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 200,
  },
  content: {
    paddingBottom: THEME.spacing.xxl,
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: THEME.spacing.lg,
    paddingTop: THEME.spacing.md,
    paddingBottom: THEME.spacing.lg,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: THEME.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  headerText: {},
  title: {
    fontSize: 24,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
  },
  date: {
    fontSize: 14,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    marginTop: 2,
  },
  scoreCard: {
    alignItems: "center",
    marginBottom: THEME.spacing.lg,
    paddingVertical: THEME.spacing.md,
  },
  scoreLabel: {
    fontSize: 12,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.medium,
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 56,
    fontFamily: THEME.fonts.bold,
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: THEME.spacing.lg,
    gap: 10,
    marginBottom: THEME.spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.borderRadius.lg,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
  },
  statValue: {
    fontSize: 18,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  streakCard: {
    marginHorizontal: THEME.spacing.lg,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.borderRadius.lg,
    padding: THEME.spacing.md,
    marginBottom: THEME.spacing.md,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  streakHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  streakTitle: {
    fontSize: 13,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.medium,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  streakValue: {
    fontSize: 24,
    color: THEME.colors.focused,
    fontFamily: THEME.fonts.bold,
    paddingLeft: 24,
  },
  heatmapCard: {
    marginHorizontal: THEME.spacing.lg,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.borderRadius.lg,
    padding: THEME.spacing.md,
    marginBottom: THEME.spacing.lg,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  saveBtn: {
    marginHorizontal: THEME.spacing.lg,
    backgroundColor: THEME.colors.focused,
    paddingVertical: 18,
    borderRadius: THEME.borderRadius.xl,
    alignItems: "center",
    shadowColor: THEME.colors.focused,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  saveBtnText: {
    fontSize: 17,
    color: "#fff",
    fontFamily: THEME.fonts.bold,
    letterSpacing: 0.5,
  },
  
  // Reflection Card
  reflectionCard: {
    marginHorizontal: THEME.spacing.lg,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.borderRadius.lg,
    padding: THEME.spacing.lg,
    marginBottom: THEME.spacing.md,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  reflectionPrompt: {
    fontSize: 12,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.medium,
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 8,
  },
  intentionText: {
    fontSize: 18,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.medium,
    fontStyle: "italic",
    marginBottom: 20,
  },
  reflectionOptions: {
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
    paddingTop: 16,
  },
  didYouText: {
    fontSize: 14,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    marginBottom: 16,
    textAlign: "center",
  },
  optionButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  optionBtn: {
    alignItems: "center",
    gap: 4,
  },
  optionLabel: {
    fontSize: 12,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.medium,
  },
  reflectionResult: {
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
    paddingTop: 16,
    alignItems: "center",
  },
  resultText: {
    fontSize: 14,
    color: THEME.colors.focused,
    fontFamily: THEME.fonts.medium,
    textAlign: "center",
  },

  // Goal Status
  goalStatusCard: {
    marginHorizontal: THEME.spacing.lg,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.borderRadius.lg,
    padding: THEME.spacing.lg,
    marginBottom: THEME.spacing.md,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  goalHitActive: {
    borderColor: THEME.colors.gold, // Gold
    backgroundColor: THEME.colors.gold + "10",
  },
  goalStatusHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  goalStatusTitle: {
    fontSize: 18,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
  },
  goalStatusSub: {
    fontSize: 14,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    lineHeight: 20,
  },
  streakStatus: {
    fontSize: 14,
    fontFamily: THEME.fonts.bold,
    marginTop: 12,
  },
});
