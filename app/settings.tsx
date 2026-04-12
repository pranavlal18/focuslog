import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Alert, TextInput } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { THEME } from "../constants/theme";
import { useSettings } from "../hooks/useSettings";
import { useStreak } from "../hooks/useStreak";
import { Settings } from "../types";

export default function SettingsScreen() {
  const { settings, updateSettings } = useSettings();
  const { streak, overrideStreak } = useStreak();

  const [focusInput, setFocusInput] = useState(String(settings.focusSessionMinutes));
  const [breakInput, setBreakInput] = useState(String(settings.breakSessionMinutes));
  const [goalInput, setGoalInput] = useState(String(settings.dailyGoalMinutes));

  useEffect(() => {
    setFocusInput(String(settings.focusSessionMinutes));
    setBreakInput(String(settings.breakSessionMinutes));
    setGoalInput(String(settings.dailyGoalMinutes));
  }, [settings.focusSessionMinutes, settings.breakSessionMinutes, settings.dailyGoalMinutes]);

  const handleCustomGoal = (val: string) => {
    setGoalInput(val);
    const num = parseInt(val);
    if (!isNaN(num) && num >= 1 && num <= 1440) {
      const updates: Partial<Settings> = { dailyGoalMinutes: num };
      // Sync logic: Focus session cannot be > daily goal
      if (settings.focusSessionMinutes > num) {
        updates.focusSessionMinutes = num;
        setFocusInput(String(num));
      }
      updateSettings(updates);
    }
  };

  const syncGoalInput = () => {
    setGoalInput(String(settings.dailyGoalMinutes));
  };

  const handleCustomFocus = (val: string) => {
    setFocusInput(val);
    const num = parseInt(val);
    if (!isNaN(num) && num >= 1) {
      // Capping logic: cannot exceed daily goal
      const capped = Math.min(num, settings.dailyGoalMinutes);
      if (capped !== num) setFocusInput(String(capped));
      updateSettings({ focusSessionMinutes: capped });
    }
  };

  const syncFocusInput = () => {
    setFocusInput(String(settings.focusSessionMinutes));
  };

  const handleCustomBreak = (val: string) => {
    setBreakInput(val);
    const num = parseInt(val);
    if (!isNaN(num) && num >= 1 && num <= 60) {
      updateSettings({ breakSessionMinutes: num });
    }
  };

  const syncBreakInput = () => {
    setBreakInput(String(settings.breakSessionMinutes));
  };

  const handleResetStreak = () => {
    Alert.alert(
      "Reset Streak",
      "Are you sure you want to reset your streak to 0? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Reset", 
          style: "destructive", 
          onPress: async () => {
            await overrideStreak({
              ...streak,
              current: 0,
            });
            Alert.alert("Success", "Streak has been reset.");
          } 
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.5 }]}
        >
          <Ionicons name="arrow-back" size={24} color={THEME.colors.text} />
        </Pressable>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Focus Goal</Text>
          <Text style={styles.sectionDesc}>
            Set your target focused minutes per day. The progress ring on your home screen will fill based on this goal.
          </Text>
          
          <View style={[styles.customInputContainer, { borderTopWidth: 0, marginTop: 0, paddingTop: 0 }]}>
            <View>
              <Text style={styles.customInputLabel}>Target duration:</Text>
              <Text style={styles.rangeHint}>Range: 1 - 1440 min</Text>
            </View>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                keyboardType="numeric"
                value={goalInput}
                onChangeText={handleCustomGoal}
                onBlur={syncGoalInput}
                placeholder="240"
                placeholderTextColor={THEME.colors.subtext + "80"}
              />
              <Text style={styles.unitText}>min</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Focus Session Length</Text>
          <Text style={styles.sectionDesc}>
            Customize your work sprint duration. This cannot exceed your daily goal.
          </Text>

          <View style={[styles.customInputContainer, { borderTopWidth: 0, marginTop: 0, paddingTop: 0 }]}>
            <View>
              <Text style={styles.customInputLabel}>Focus duration:</Text>
              <Text style={styles.rangeHint}>Max: {settings.dailyGoalMinutes} min</Text>
            </View>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                keyboardType="numeric"
                value={focusInput}
                onChangeText={handleCustomFocus}
                onBlur={syncFocusInput}
                placeholder="25"
                placeholderTextColor={THEME.colors.subtext + "80"}
              />
              <Text style={styles.unitText}>min</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Break Length</Text>
          <Text style={styles.sectionDesc}>
            Set the duration for your distractions or breaks.
          </Text>

          <View style={[styles.customInputContainer, { borderTopWidth: 0, marginTop: 0, paddingTop: 0 }]}>
            <View>
              <Text style={styles.customInputLabel}>Break duration:</Text>
              <Text style={styles.rangeHint}>Range: 1 - 60 min</Text>
            </View>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                keyboardType="numeric"
                value={breakInput}
                onChangeText={handleCustomBreak}
                onBlur={syncBreakInput}
                placeholder="5"
                placeholderTextColor={THEME.colors.subtext + "80"}
              />
              <Text style={styles.unitText}>min</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Streak Management</Text>
          <Text style={styles.sectionDesc}>
            Current streak: {streak.current} days. Best: {streak.longest} days.
          </Text>
          
          <Pressable
            onPress={handleResetStreak}
            style={({ pressed }) => [styles.resetBtn, pressed && { opacity: 0.8 }]}
          >
            <Text style={styles.resetBtnText}>Reset Current Streak</Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.versionText}>AuraFocus v1.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: THEME.spacing.lg,
    paddingTop: THEME.spacing.md,
    paddingBottom: THEME.spacing.lg,
    gap: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: THEME.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  title: {
    fontSize: 24,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
  },
  content: {
    padding: THEME.spacing.lg,
  },
  section: {
    marginBottom: 32,
    backgroundColor: THEME.colors.surface,
    padding: THEME.spacing.lg,
    borderRadius: THEME.borderRadius.lg,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  sectionTitle: {
    fontSize: 18,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
    marginBottom: 8,
  },
  sectionDesc: {
    fontSize: 14,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    lineHeight: 20,
    marginBottom: 20,
  },
  goalGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  goalOption: {
    flex: 1,
    minWidth: "30%",
    backgroundColor: THEME.colors.background,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  goalOptionActive: {
    backgroundColor: THEME.colors.focused,
    borderColor: THEME.colors.focused,
  },
  goalLabel: {
    fontSize: 16,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
  },
  goalLabelActive: {
    color: "#fff",
  },
  resetBtn: {
    backgroundColor: THEME.colors.distracted + "20",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: THEME.colors.distracted + "40",
  },
  resetBtnText: {
    color: THEME.colors.distracted,
    fontFamily: THEME.fonts.bold,
    fontSize: 14,
  },
  footer: {
    alignItems: "center",
    marginTop: 20,
    paddingBottom: 40,
  },
  versionText: {
    fontSize: 12,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
  },
  customInputContainer: {
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
    paddingTop: 16,
  },
  customInputLabel: {
    fontSize: 14,
    fontFamily: THEME.fonts.medium,
    color: THEME.colors.text,
  },
  rangeHint: {
    fontSize: 10,
    fontFamily: THEME.fonts.regular,
    color: THEME.colors.subtext,
    marginTop: 2,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: THEME.colors.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  textInput: {
    fontSize: 16,
    fontFamily: THEME.fonts.bold,
    color: THEME.colors.primary,
    minWidth: 40,
    textAlign: "right",
    padding: 0,
  },
  unitText: {
    fontSize: 12,
    fontFamily: THEME.fonts.regular,
    color: THEME.colors.subtext,
  },
});
