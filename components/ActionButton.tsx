import React from "react";
import { Text, StyleSheet, Pressable, ViewStyle } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { THEME } from "../constants/theme";
import { TimerStatus } from "../types";

type Props = {
  status: TimerStatus;
  onPress: () => void;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ActionButton({ status, onPress }: Props) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (status === "ended") return null;

  const getConfig = () => {
    switch (status) {
      case "idle":
        return {
          label: "Start Day",
          color: THEME.colors.focused,
          icon: "▶",
        };
      case "focused":
        return {
          label: "I got distracted",
          color: THEME.colors.distracted,
          icon: "✕",
        };
      case "distracted":
        return {
          label: "Back on track",
          color: THEME.colors.focused,
          icon: "↑",
        };
      default:
        return {
          label: "",
          color: THEME.colors.idle,
          icon: "",
        };
    }
  };

  const config = getConfig();

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const handlePress = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    onPress();
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.button,
        animatedStyle,
        {
          backgroundColor: config.color,
          shadowColor: config.color,
        } as ViewStyle,
      ]}
    >
      <Text style={styles.icon}>{config.icon}</Text>
      <Text style={styles.label}>{config.label}</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: THEME.borderRadius.xl,
    marginHorizontal: THEME.spacing.lg,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  icon: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "bold",
  },
  label: {
    fontSize: 17,
    color: "#fff",
    fontFamily: THEME.fonts.bold,
    letterSpacing: 0.5,
  },
});
