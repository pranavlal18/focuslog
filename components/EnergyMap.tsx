import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Rect } from "react-native-svg";
import { THEME } from "../constants/theme";

interface EnergyMapProps {
  data: number[]; // 24 values
}

export default function EnergyMap({ data }: EnergyMapProps) {
  const maxVal = Math.max(...data, 1);
  const CHART_HEIGHT = 120;
  const BAR_WIDTH = 10;
  const GAP = 2; // Fixed gap between bars
  const CHART_WIDTH = 24 * (BAR_WIDTH + GAP) - GAP;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Peak Energy Map</Text>
      <Text style={styles.subtitle}>Showing your focus intensity by hour of the day.</Text>
      
      <View style={styles.chartWrapper}>
        <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
          {data.map((val, i) => {
            const barHeight = (val / maxVal) * CHART_HEIGHT;
            const x = i * (BAR_WIDTH + GAP);
            const y = CHART_HEIGHT - Math.max(barHeight, 2); // Minimum 2px height
            
            return (
              <Rect
                key={i}
                x={x}
                y={y}
                width={BAR_WIDTH}
                height={Math.max(barHeight, 2)}
                fill={THEME.colors.focused}
                opacity={0.3 + (val / maxVal) * 0.7} // More intensity, more opaque
                rx={2}
              />
            );
          })}
        </Svg>
      </View>
      
      <View style={styles.labels}>
        <Text style={styles.labelText}>12 AM</Text>
        <Text style={styles.labelText}>12 PM</Text>
        <Text style={styles.labelText}>11 PM</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME.colors.surface,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginVertical: 10,
  },
  title: {
    fontSize: 18,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    marginBottom: 24,
  },
  chartWrapper: {
    alignItems: "center",
    marginBottom: 8,
  },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  labelText: {
    fontSize: 10,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.medium,
  },
});
