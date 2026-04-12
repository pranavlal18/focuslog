import React from "react";
import { View, Text, StyleSheet, Modal, Pressable, ScrollView } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { THEME } from "../constants/theme";

interface BreakModalProps {
  visible: boolean;
  onClose: () => void;
  onResetTimer: () => void;
}

const BREAK_ACTIVITIES = [
  {
    title: "Stretch",
    desc: "Roll your shoulders and do a quick neck stretch to release tension.",
    icon: <MaterialCommunityIcons name="human-handsup" size={24} color={THEME.colors.focused} />,
  },
  {
    title: "Breathe",
    desc: "Try the 4-7-8 technique: breathe in for 4, hold for 7, exhale for 8.",
    icon: <Ionicons name="leaf" size={24} color={THEME.colors.focused} />,
  },
  {
    title: "Hydrate",
    desc: "Get up and grab a glass of water. Your brain needs it to stay sharp.",
    icon: <Ionicons name="water" size={24} color={THEME.colors.focused} />,
  },
];

export default function BreakModal({ visible, onClose, onResetTimer }: BreakModalProps) {
  const handleTakeBreak = () => {
    onResetTimer(); // Reset the 90-min counter
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Ionicons name="cafe" size={32} color={THEME.colors.focused} />
            </View>
            <Text style={styles.title}>Flow Break Needed</Text>
            <Text style={styles.subtitle}>
              You've been in deep focus for 90 minutes. A short reset will actually boost your productivity.
            </Text>
          </View>

          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            {BREAK_ACTIVITIES.map((activity, index) => (
              <View key={index} style={styles.activityItem}>
                <View style={styles.activityIcon}>{activity.icon}</View>
                <View style={styles.activityText}>
                  <Text style={styles.activityTitle}>{activity.title}</Text>
                  <Text style={styles.activityDesc}>{activity.desc}</Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              onPress={handleTakeBreak}
              style={({ pressed }) => [styles.mainBtn, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.mainBtnText}>I'll take a break</Text>
            </Pressable>
            
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [styles.skipBtn, pressed && { opacity: 0.5 }]}
            >
              <Text style={styles.skipBtnText}>I'm in the zone, continue</Text>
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
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "flex-end",
  },
  content: {
    backgroundColor: THEME.colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: THEME.spacing.xl,
    paddingBottom: 40,
    maxHeight: "80%",
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  header: {
    alignItems: "center",
    marginBottom: THEME.spacing.xl,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: THEME.colors.focused + "20",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: THEME.spacing.md,
  },
  title: {
    fontSize: 24,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    textAlign: "center",
    lineHeight: 22,
  },
  list: {
    marginBottom: THEME.spacing.xl,
  },
  activityItem: {
    flexDirection: "row",
    backgroundColor: THEME.colors.background,
    padding: THEME.spacing.md,
    borderRadius: 16,
    marginBottom: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  activityIcon: {
    marginRight: 16,
  },
  activityText: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
    marginBottom: 4,
  },
  activityDesc: {
    fontSize: 13,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    lineHeight: 18,
  },
  footer: {
    gap: 12,
  },
  mainBtn: {
    backgroundColor: THEME.colors.focused,
    paddingVertical: 18,
    borderRadius: THEME.borderRadius.xl,
    alignItems: "center",
  },
  mainBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: THEME.fonts.bold,
  },
  skipBtn: {
    alignItems: "center",
    paddingVertical: 8,
  },
  skipBtnText: {
    color: THEME.colors.subtext,
    fontSize: 14,
    fontFamily: THEME.fonts.medium,
  },
});
