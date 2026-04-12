import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { THEME } from "../constants/theme";

interface Props {
  progress: number; // 0 to 1
  label: string;
  activeColor?: string;
}

export default function HorizontalProgressBar({ progress, label, activeColor }: Props) {
  const boundedProgress = Math.max(0, Math.min(1, progress));

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        <View style={[
          styles.fill, 
          { width: `${boundedProgress * 100}%` },
          activeColor && { backgroundColor: activeColor }
        ]} />
      </View>
      <Text style={[styles.label, activeColor && { color: activeColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
  },
  track: {
    flex: 1,
    height: 6,
    backgroundColor: THEME.colors.secondary + "40",
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: THEME.colors.primary,
    borderRadius: 3,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: THEME.colors.primary,
    fontFamily: THEME.fonts.bold,
  },
});
