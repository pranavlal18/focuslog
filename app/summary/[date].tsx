import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, Alert, ScrollView } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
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

export default function SummaryScreen() {
  const { date, fromEndDay } = useLocalSearchParams<{
    date: string;
    fromEndDay?: string;
  }>();
  const [day, setDay] = useState<Day | null>(null);
  const { getDay, saveDay } = useDayStore();

  useEffect(() => {
    const load = async () => {
      if (date) {
        const d = await getDay(date);
        setDay(d);
      }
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
    await saveDay(day);
    router.replace("/");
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
              <Text style={styles.backIcon}>←</Text>
            </Pressable>
          )}
          <View style={styles.headerText}>
            <Text style={styles.title}>Day Summary</Text>
            <Text style={styles.date}>{formatDate(day.date)}</Text>
          </View>
        </View>

        {/* Focus Score */}
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>Focus Score</Text>
          <Text style={[styles.scoreValue, {
            color: focusPercentage >= 70 ? THEME.colors.focused :
                   focusPercentage >= 40 ? "#f59e0b" :
                   THEME.colors.distracted
          }]}>
            {focusPercentage}%
          </Text>
        </View>

        {/* Stat Cards */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { borderColor: THEME.colors.focused + "30" }]}>
            <Text style={styles.statIcon}>🎯</Text>
            <Text style={styles.statValue}>{formatDuration(focused)}</Text>
            <Text style={styles.statLabel}>Focused</Text>
          </View>

          <View style={[styles.statCard, { borderColor: THEME.colors.distracted + "30" }]}>
            <Text style={styles.statIcon}>💤</Text>
            <Text style={styles.statValue}>{formatDuration(wasted)}</Text>
            <Text style={styles.statLabel}>Wasted</Text>
          </View>

          <View style={[styles.statCard, { borderColor: THEME.colors.idle + "30" }]}>
            <Text style={styles.statIcon}>🔄</Text>
            <Text style={styles.statValue}>{distractions}</Text>
            <Text style={styles.statLabel}>Distractions</Text>
          </View>
        </View>

        {/* Longest Streak */}
        <View style={styles.streakCard}>
          <View style={styles.streakHeader}>
            <Text style={styles.streakIcon}>🔥</Text>
            <Text style={styles.streakTitle}>Longest Focus Streak</Text>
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
  backIcon: {
    fontSize: 20,
    color: THEME.colors.text,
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
  statIcon: {
    fontSize: 20,
    marginBottom: 6,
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
  streakIcon: {
    fontSize: 16,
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
});
