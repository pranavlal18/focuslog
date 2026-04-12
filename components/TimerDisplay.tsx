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
  nested?: boolean;
  variant?: "v1" | "v2";
};

export default function TimerDisplay({ 
  elapsedTime, 
  status, 
  nested = false,
  variant = "v1"
}: Props) {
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

  const color = 
    variant === "v2" 
      ? (status === "distracted" ? THEME.colors.distracted : THEME.colors.textLight) 
      : getColor();

  return (
    <View style={[styles.container, nested && styles.nestedContainer, variant === "v2" && styles.v2Container]}>
      {/* Glow ring behind the timer */}
      {!nested && variant === "v1" && (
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
      )}

      {/* Inner ring */}
      <View style={[
        styles.innerRing, 
        { borderColor: (nested || variant === "v2") ? "transparent" : color + "40" },
        (nested || variant === "v2") && styles.nestedInnerRing,
        variant === "v2" && styles.v2InnerRing
      ]}>
        <Animated.View style={animatedStyle}>
          <Text style={[
            styles.time, 
            { color }, 
            nested && styles.nestedTime,
            variant === "v2" && styles.v2Time
          ]}>
            {formatTimeDisplay(elapsedTime)}
          </Text>
        </Animated.View>

        {variant === "v1" && (
          <Text style={[styles.label, nested && styles.nestedLabel]}>
            {status === "focused"
              ? "current session"
              : status === "distracted"
              ? "time wasted"
              : "ready"}
          </Text>
        )}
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
  nestedTime: {
    fontSize: 56,
  },
  label: {
    fontSize: 12,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    marginTop: 4,
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  nestedLabel: {
    fontSize: 10,
    marginTop: 0,
    opacity: 0.8,
  },
  nestedContainer: {
    height: "auto",
    width: "auto",
  },
  v2Container: {
    height: "auto",
    width: "auto",
    alignSelf: "flex-start",
  },
  nestedInnerRing: {
    backgroundColor: "transparent",
    borderWidth: 0,
    height: "auto",
    width: "auto",
  },
  v2InnerRing: {
    alignItems: "flex-start",
  },
  v2Time: {
    fontSize: 42,
    letterSpacing: -2,
    fontFamily: THEME.fonts.bold,
  },
});
