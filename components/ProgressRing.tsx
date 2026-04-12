import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Text, Animated } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { THEME } from "../constants/theme";

interface ProgressRingProps {
  progress: number; // 0 to 1
  size?: number;
  strokeWidth?: number;
  elapsedLabel?: string;
  goalLabel?: string;
  children?: React.ReactNode;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function ProgressRing({
  progress,
  size = 280,
  strokeWidth = 14,
  elapsedLabel = "0m",
  goalLabel = "Goal: --",
  children,
}: ProgressRingProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  const boundedProgress = Math.max(0, Math.min(1, progress));
  const isGoalReached = boundedProgress >= 1;

  useEffect(() => {
    Animated.spring(animatedValue, {
      toValue: boundedProgress,
      useNativeDriver: true,
      bounciness: 10,
    }).start();
  }, [boundedProgress]);

  const strokeDashoffset = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  const activeColor = isGoalReached ? THEME.colors.gold || "#eab308" : THEME.colors.focused;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        {/* Background Track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={THEME.colors.surface}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress Track */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={activeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          // Rotate -90 chars to start at 12 o'clock
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>

      <View style={styles.centerContent}>
        {children ? (
          children
        ) : (
          <>
            {isGoalReached && (
              <View style={styles.goalReachedContainer}>
                <MaterialCommunityIcons name="bullseye" size={18} color="#eab308" />
                <Text style={styles.targetIcon}>Goal reached!</Text>
              </View>
            )}
            <Text style={[styles.elapsed, isGoalReached && { color: activeColor }]}>
              {elapsedLabel}
            </Text>
            <Text style={styles.subLabel}>
              {isGoalReached ? "focused" : `of ${goalLabel}`}
            </Text>
            {!isGoalReached && (
              <Text style={styles.percentage}>
                {Math.floor(boundedProgress * 100)}%
              </Text>
            )}
          </>
        )}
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
  targetIcon: {
    fontSize: 16,
    color: "#eab308", // Gold
    fontFamily: THEME.fonts.bold,
  },
  goalReachedContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  elapsed: {
    fontSize: 48,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
  },
  subLabel: {
    fontSize: 16,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.medium,
    marginTop: 4,
  },
  percentage: {
    fontSize: 14,
    color: THEME.colors.focused,
    fontFamily: THEME.fonts.bold,
    marginTop: 8,
  },
});
