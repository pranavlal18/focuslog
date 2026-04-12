import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from "react-native-reanimated";
import { THEME } from "../constants/theme";
import { TimerStatus } from "../types";
import { formatTimeDisplay } from "../utils/calculate";

type Props = {
  elapsedTime: number; // ms
  status: TimerStatus;
};

export default function TimerDisplay({ elapsedTime, status }: Props) {
  const pulse = useSharedValue(1);
  const glowOpacity = useSharedValue(0.3);

  useEffect(() => {
    if (status === "focused" || status === "distracted") {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.03, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.2, { duration: 1500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      pulse.value = withTiming(1, { duration: 300 });
      glowOpacity.value = withTiming(0, { duration: 300 });
    }
  }, [status]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const getColor = () => {
    switch (status) {
      case "focused":
        return THEME.colors.focused;
      case "distracted":
        return THEME.colors.distracted;
      default:
        return THEME.colors.idle;
    }
  };

  const color = getColor();

  return (
    <View style={styles.container}>
      {/* Glow ring behind the timer */}
      <Animated.View
        style={[
          styles.glowRing,
          glowStyle,
          {
            borderColor: color,
            shadowColor: color,
          },
        ]}
      />

      {/* Inner ring */}
      <View style={[styles.innerRing, { borderColor: color + "40" }]}>
        <Animated.View style={animatedStyle}>
          <Text style={[styles.time, { color }]}>
            {formatTimeDisplay(elapsedTime)}
          </Text>
        </Animated.View>

        <Text style={styles.label}>
          {status === "focused"
            ? "current session"
            : status === "distracted"
            ? "time wasted"
            : "ready"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    height: 220,
    width: 220,
    alignSelf: "center",
  },
  glowRing: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 30,
    elevation: 20,
  },
  innerRing: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: THEME.colors.surface + "80",
  },
  time: {
    fontSize: 48,
    fontFamily: THEME.fonts.bold,
    letterSpacing: 2,
  },
  label: {
    fontSize: 12,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    marginTop: 4,
    textTransform: "uppercase",
    letterSpacing: 2,
  },
});
