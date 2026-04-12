import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, Pressable } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Rect, Line } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import { THEME } from "../constants/theme";
import { useDayStore } from "../hooks/useDayStore";
import { Day } from "../types";
import { getTotalFocused } from "../utils/calculate";
import DaySummaryCard from "../components/DaySummaryCard";

export default function HistoryScreen() {
  const [days, setDays] = useState<Day[]>([]);
  const [loading, setLoading] = useState(true);
  const { getAllDays } = useDayStore();

  useEffect(() => {
    const load = async () => {
      const allDays = await getAllDays();
      // Only show completed days
      setDays(allDays.filter((d) => d.endedAt !== null));
      setLoading(false);
    };
    load();
  }, []);

  // Get last 7 days for chart
  const last7 = days.slice(0, 7).reverse();
  const maxFocused = Math.max(...last7.map((d) => getTotalFocused(d.sessions, d.endedAt || undefined)), 60);

  const CHART_WIDTH = 280;
  const CHART_HEIGHT = 100;
  const BAR_WIDTH = 28;
  const BAR_GAP = (CHART_WIDTH - last7.length * BAR_WIDTH) / Math.max(last7.length - 1, 1);

  const renderChart = () => {
    if (last7.length === 0) return null;

    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Last 7 Days</Text>
        <View style={styles.chartWrapper}>
          <Svg width={CHART_WIDTH} height={CHART_HEIGHT + 24}>
            {/* Baseline */}
            <Line
              x1={0}
              y1={CHART_HEIGHT}
              x2={CHART_WIDTH}
              y2={CHART_HEIGHT}
              stroke={THEME.colors.border}
              strokeWidth={1}
            />
            {last7.map((day, i) => {
              const focused = getTotalFocused(day.sessions, day.endedAt || undefined);
              const barHeight = Math.max((focused / maxFocused) * CHART_HEIGHT, 4);
              const x = i * (BAR_WIDTH + BAR_GAP);
              const y = CHART_HEIGHT - barHeight;
              const dayLabel = day.date.split("-")[2]; // just DD

              return (
                <React.Fragment key={day.date}>
                  <Rect
                    x={x}
                    y={y}
                    width={BAR_WIDTH}
                    height={barHeight}
                    rx={6}
                    ry={6}
                    fill={THEME.colors.focused}
                    opacity={0.8}
                  />
                </React.Fragment>
              );
            })}
          </Svg>
          {/* Day labels below chart */}
          <View style={[styles.dayLabels, { width: CHART_WIDTH }]}>
            {last7.map((day, i) => (
              <Text
                key={day.date}
                style={[
                  styles.dayLabel,
                  { width: BAR_WIDTH, left: i * (BAR_WIDTH + BAR_GAP) },
                ]}
              >
                {day.date.split("-")[2]}
              </Text>
            ))}
          </View>
        </View>
      </View>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Ionicons name="stats-chart" size={64} color={THEME.colors.border} style={{ marginBottom: THEME.spacing.md }} />
      <Text style={styles.emptyTitle}>No days logged yet</Text>
      <Text style={styles.emptySubtitle}>
        Complete your first day to see your history here
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Text style={styles.title}>History</Text>
          <Pressable
            onPress={() => router.push("/insights")}
            style={({ pressed }) => [styles.insightsBtn, pressed && { opacity: 0.6 }]}
          >
            <Ionicons name="flash" size={20} color={THEME.colors.focused} />
            <Text style={styles.insightsBtnText}>Insights</Text>
          </Pressable>
        </View>
        <Text style={styles.subtitle}>Track your long-term focus journey</Text>
      </View>

      {days.length === 0 && !loading ? (
        renderEmpty()
      ) : (
        <FlatList
          data={days}
          keyExtractor={(item) => item.date}
          renderItem={({ item }) => <DaySummaryCard day={item} />}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderChart}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  header: {
    paddingHorizontal: THEME.spacing.lg,
    paddingTop: THEME.spacing.md,
    paddingBottom: THEME.spacing.lg,
  },
  headerTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  insightsBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.colors.focused + "15",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: THEME.colors.focused + "30",
  },
  insightsBtnText: {
    fontSize: 12,
    color: THEME.colors.focused,
    fontFamily: THEME.fonts.bold,
  },
  title: {
    fontSize: 24,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
  },
  subtitle: {
    fontSize: 13,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    marginTop: 4,
  },
  chartContainer: {
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.borderRadius.lg,
    padding: THEME.spacing.lg,
    marginBottom: THEME.spacing.lg,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    alignItems: "center",
  },
  chartTitle: {
    fontSize: 13,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.medium,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: THEME.spacing.md,
    alignSelf: "flex-start",
  },
  chartWrapper: {
    position: "relative",
  },
  dayLabels: {
    flexDirection: "row",
    position: "absolute",
    bottom: 0,
  },
  dayLabel: {
    position: "absolute",
    fontSize: 10,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    textAlign: "center",
    bottom: 0,
  },
  listContent: {
    paddingHorizontal: THEME.spacing.lg,
    paddingBottom: THEME.spacing.xxl,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: THEME.spacing.xxl,
  },
  emptyTitle: {
    fontSize: 20,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
    marginBottom: THEME.spacing.sm,
  },
  emptySubtitle: {
    fontSize: 14,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    textAlign: "center",
    lineHeight: 20,
  },
});
