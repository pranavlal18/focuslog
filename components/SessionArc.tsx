import React from "react";
import { View, StyleSheet, Text } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { THEME } from "../constants/theme";
import { TimerStatus } from "../types";

interface Props {
  progress: number; // 0 to 1
  size?: number;
  strokeWidth?: number;
  status?: TimerStatus;
}

export default function SessionArc({ progress, size = 64, strokeWidth = 5, status = "idle" }: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const boundedProgress = Math.max(0, Math.min(1, progress));
  const strokeDashoffset = circumference - boundedProgress * circumference;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        {/* Background Track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={THEME.colors.primary + "30"}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress Track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={status === "distracted" ? THEME.colors.distracted : THEME.colors.success}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.centerContent}>
        <Text style={styles.percentage}>
          {Math.round(boundedProgress * 100)}%
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  centerContent: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  percentage: {
    fontSize: 12,
    fontWeight: "700",
    color: THEME.colors.textLight,
    fontFamily: THEME.fonts.bold,
  },
});
