import React from "react";
import { View, Text, StyleSheet, Modal, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { THEME } from "../constants/theme";
import { formatDuration } from "../utils/calculate";

type Props = {
  visible: boolean;
  gapDuration: number; // ms
  onSelectFocused: () => void;
  onSelectDistracted: () => void;
};

export default function BackgroundModal({
  visible,
  gapDuration,
  onSelectFocused,
  onSelectDistracted,
}: Props) {
  const durationMinutes = gapDuration / (1000 * 60);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.iconContainer}>
            <Ionicons name="hourglass-outline" size={28} color={THEME.colors.focused} />
          </View>

          <Text style={styles.title}>Welcome back!</Text>
          <Text style={styles.subtitle}>
            You were away for{" "}
            <Text style={styles.duration}>{formatDuration(durationMinutes)}</Text>
          </Text>
          <Text style={styles.question}>
            What were you doing while away?
          </Text>

          <View style={styles.buttons}>
            <Pressable
              onPress={onSelectFocused}
              style={({ pressed }) => [
                styles.btn,
                styles.focusedBtn,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="checkmark-circle-outline" size={24} color={THEME.colors.focused} style={{ marginBottom: 6 }} />
              <Text style={[styles.btnText, { color: THEME.colors.focused }]}>
                I was focused
              </Text>
            </Pressable>

            <Pressable
              onPress={onSelectDistracted}
              style={({ pressed }) => [
                styles.btn,
                styles.distractedBtn,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="close-circle-outline" size={24} color={THEME.colors.distracted} style={{ marginBottom: 6 }} />
              <Text style={[styles.btnText, { color: THEME.colors.distracted }]}>
                I was distracted
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: THEME.spacing.lg,
  },
  card: {
    width: "100%",
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.borderRadius.xl,
    padding: THEME.spacing.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: THEME.colors.background,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: THEME.spacing.md,
  },
  iconText: {
    fontSize: 28,
  },
  title: {
    fontSize: 22,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    textAlign: "center",
    marginBottom: 4,
  },
  duration: {
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
  },
  question: {
    fontSize: 14,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    textAlign: "center",
    marginBottom: THEME.spacing.lg,
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  btn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 16,
    borderRadius: THEME.borderRadius.lg,
    borderWidth: 1.5,
  },
  focusedBtn: {
    borderColor: THEME.colors.focused + "50",
    backgroundColor: THEME.colors.focused + "10",
  },
  distractedBtn: {
    borderColor: THEME.colors.distracted + "50",
    backgroundColor: THEME.colors.distracted + "10",
  },
  pressed: {
    opacity: 0.7,
  },
  btnIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  btnText: {
    fontSize: 13,
    fontFamily: THEME.fonts.bold,
    letterSpacing: 0.3,
  },
});
