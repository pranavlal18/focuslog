import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { THEME } from "../constants/theme";
import { Day } from "../types";
import { getTotalFocused, getDistractionCount, formatDuration, formatDate } from "../utils/calculate";
import HeatmapGrid from "./HeatmapGrid";

type Props = {
  day: Day;
};

export default function DaySummaryCard({ day }: Props) {
  const focused = getTotalFocused(day.sessions, day.endedAt || undefined);
  const distractions = getDistractionCount(day.sessions);

  return (
    <Pressable
      onPress={() => router.push(`/summary/${day.date}`)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.header}>
        <View style={styles.dateRow}>
          <Text style={styles.date}>{formatDate(day.date)}</Text>
          {day.goalHit && (
            <MaterialCommunityIcons name="target" size={14} color={THEME.colors.gold} style={{ marginLeft: 4 }} />
          )}
        </View>
        <View style={styles.stats}>
          <View style={styles.stat}>
            <View style={[styles.statDot, { backgroundColor: THEME.colors.focused }]} />
            <Text style={styles.statText}>{formatDuration(focused)}</Text>
          </View>
          <View style={styles.stat}>
            <View style={[styles.statDot, { backgroundColor: THEME.colors.distracted }]} />
            <Text style={styles.statText}>
              {distractions} {distractions === 1 ? "break" : "breaks"}
            </Text>
          </View>
        </View>
      </View>
      <HeatmapGrid sessions={day.sessions} dateStr={day.date} compact />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.borderRadius.lg,
    padding: THEME.spacing.md,
    marginBottom: THEME.spacing.sm,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  pressed: {
    opacity: 0.7,
    backgroundColor: THEME.colors.surfaceHighlight,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  date: {
    fontSize: 15,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.medium,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  goalIcon: {
    fontSize: 12,
  },
  stats: {
    flexDirection: "row",
    gap: 12,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statText: {
    fontSize: 12,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
  },
});
