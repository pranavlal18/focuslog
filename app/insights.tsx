import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { THEME } from "../constants/theme";
import { useDayStore } from "../hooks/useDayStore";
import { useStreak } from "../hooks/useStreak";
import { useUserStats } from "../hooks/useUserStats";
import { Day } from "../types";
import EnergyMap from "../components/EnergyMap";
import { formatDuration } from "../utils/calculate";
import FocusLevelBadge from "../components/FocusLevelBadge";

export default function InsightsScreen() {
  const { getAllDays } = useDayStore();
  const { streak } = useStreak();
  const [days, setDays] = useState<Day[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const all = await getAllDays();
      setDays(all);
      setLoading(false);
    };
    load();
  }, []);

  const calculateLifetimeMinutes = (allDays: Day[]) => {
    return allDays.reduce((acc, day) => {
      const dayMinutes = day.sessions
        .filter((s) => s.type === "focused")
        .reduce((sum, s) => {
          const start = s.startTime;
          const end = s.endTime || Date.now();
          return sum + (end - start);
        }, 0);
      return acc + (dayMinutes / 60000);
    }, 0);
  };

  const totalMinutes = calculateLifetimeMinutes(days);
  const stats = useUserStats(totalMinutes, days);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Analyzing your focus...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const formatHour = (h: number) => {
    if (h === -1) return "N/A";
    const ampm = h >= 12 ? "PM" : "AM";
    const displayHour = h % 12 || 12;
    return `${displayHour} ${ampm}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.5 }]}
        >
          <Ionicons name="arrow-back" size={24} color={THEME.colors.text} />
        </Pressable>
        <Text style={styles.title}>Insights</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Main Insight Card */}
        <View style={styles.peakCard}>
          <View style={[styles.iconCircle, { backgroundColor: THEME.colors.focused + "15" }]}>
            <Ionicons name="flash" size={28} color={THEME.colors.focused} />
          </View>
          <Text style={styles.peakLabel}>Your Peak Performance Time</Text>
          <Text style={styles.peakValue}>{formatHour(stats.peakHour)}</Text>
          <Text style={styles.peakSub}>This is when you stay focused the longest.</Text>
        </View>

        {/* Energy Map Chart */}
        <EnergyMap data={stats.hourlyDistribution} />

        {/* Level Stats */}
        <View style={{ marginBottom: 20 }}>
          <FocusLevelBadge 
            level={stats.currentLevel} 
            progress={stats.levelProgress} 
            variant="full"
          />
        </View>

        <View style={styles.tipCard}>
          <Ionicons name="bulb-outline" size={20} color="#eab308" />
          <Text style={styles.tipText}>
            Try scheduling your deepest work for {formatHour(stats.peakHour)} to maximize your natural energy flow.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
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
    gap: 16,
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
  title: {
    fontSize: 24,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
  },
  content: {
    padding: THEME.spacing.lg,
    paddingBottom: 40,
  },
  peakCard: {
    backgroundColor: THEME.colors.surface,
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginBottom: 20,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  peakLabel: {
    fontSize: 14,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.medium,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  peakValue: {
    fontSize: 36,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
    marginBottom: 8,
  },
  peakSub: {
    fontSize: 14,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    backgroundColor: THEME.colors.surface,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  statLabel: {
    fontSize: 12,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.medium,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
  },
  tipCard: {
    flexDirection: "row",
    backgroundColor: "#eab30810",
    padding: 16,
    borderRadius: 16,
    gap: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#eab30830",
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.medium,
    lineHeight: 18,
  },
});
