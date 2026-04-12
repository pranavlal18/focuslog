import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Rect } from "react-native-svg";
import { THEME } from "../constants/theme";
import { Session } from "../types";
import { getHeatmapSlots } from "../utils/calculate";

type Props = {
  sessions: Session[];
  dateStr: string;
  compact?: boolean; // for mini heatmap in history cards
};

export default function HeatmapGrid({ sessions, dateStr, compact = false }: Props) {
  const slots = getHeatmapSlots(sessions, dateStr);

  const COLS = 24;
  const ROWS = 4;
  const CELL_SIZE = compact ? 4 : 10;
  const GAP = compact ? 1 : 2;
  const TOTAL_WIDTH = COLS * (CELL_SIZE + GAP) - GAP;
  const TOTAL_HEIGHT = ROWS * (CELL_SIZE + GAP) - GAP;
  const CORNER_RADIUS = compact ? 1 : 2;

  const getColor = (type: string) => {
    switch (type) {
      case "focused":
        return THEME.colors.focused;
      case "distracted":
        return THEME.colors.distracted;
      default:
        return THEME.colors.border;
    }
  };

  const hourLabels = [0, 3, 6, 9, 12, 15, 18, 21];

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      {!compact && <Text style={styles.title}>Daily Activity</Text>}
      <Svg width={TOTAL_WIDTH} height={TOTAL_HEIGHT}>
        {slots.map((slot, i) => {
          const col = Math.floor(i / ROWS);
          const row = i % ROWS;
          return (
            <Rect
              key={i}
              x={col * (CELL_SIZE + GAP)}
              y={row * (CELL_SIZE + GAP)}
              width={CELL_SIZE}
              height={CELL_SIZE}
              rx={CORNER_RADIUS}
              ry={CORNER_RADIUS}
              fill={getColor(slot.type)}
              opacity={slot.type === "idle" ? 0.3 : 0.9}
            />
          );
        })}
      </Svg>
      {!compact && (
        <View style={[styles.labels, { width: TOTAL_WIDTH }]}>
          {hourLabels.map((h) => (
            <Text key={h} style={styles.label}>
              {h}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: THEME.spacing.md,
  },
  compactContainer: {
    paddingVertical: 0,
  },
  title: {
    fontSize: 13,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.medium,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: THEME.spacing.sm,
  },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    paddingHorizontal: 2,
  },
  label: {
    fontSize: 9,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
  },
});
