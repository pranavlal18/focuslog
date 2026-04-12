import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { THEME } from "../constants/theme";
import { Session } from "../types";
import { getTotalFocused, getTotalWasted, formatDuration } from "../utils/calculate";

type Props = {
  sessions: Session[];
};

export default function DayCounter({ sessions }: Props) {
  const focused = getTotalFocused(sessions);
  const wasted = getTotalWasted(sessions);

  return (
    <View style={styles.container}>
      <View style={[styles.pill, { borderColor: THEME.colors.focused + "30" }]}>
        <View style={[styles.dot, { backgroundColor: THEME.colors.focused }]} />
        <View>
          <Text style={styles.pillLabel}>Focused</Text>
          <Text style={[styles.pillValue, { color: THEME.colors.focused }]}>
            {formatDuration(focused)}
          </Text>
        </View>
      </View>

      <View style={[styles.pill, { borderColor: THEME.colors.distracted + "30" }]}>
        <View style={[styles.dot, { backgroundColor: THEME.colors.distracted }]} />
        <View>
          <Text style={styles.pillLabel}>Wasted</Text>
          <Text style={[styles.pillValue, { color: THEME.colors.distracted }]}>
            {formatDuration(wasted)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: THEME.spacing.lg,
  },
  pill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: THEME.colors.surface,
    borderWidth: 1,
    borderRadius: THEME.borderRadius.lg,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  pillLabel: {
    fontSize: 11,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 2,
  },
  pillValue: {
    fontSize: 18,
    fontFamily: THEME.fonts.bold,
  },
});
