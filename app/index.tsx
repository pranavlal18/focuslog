import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, Alert, ScrollView } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { THEME } from "../constants/theme";
import { useTimer } from "../hooks/useTimer";
import { useDayStore } from "../hooks/useDayStore";
import { formatDate, getTodayDateString } from "../utils/calculate";
import TimerDisplay from "../components/TimerDisplay";
import DayCounter from "../components/DayCounter";
import ActionButton from "../components/ActionButton";
import BackgroundModal from "../components/BackgroundModal";

export default function HomeScreen() {
  const timer = useTimer();
  const { getUnfinishedDay, saveDay } = useDayStore();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const init = async () => {
      const unfinished = await getUnfinishedDay();
      if (unfinished) {
        const todayStr = getTodayDateString();
        if (unfinished.date === todayStr) {
          // Resume today's session
          timer.resumeDay(unfinished);
        } else {
          // Auto-close old day at midnight
          const [y, m, d] = unfinished.date.split("-").map(Number);
          const midnight = new Date(y, m - 1, d, 23, 59, 59).getTime();
          const closedSessions = unfinished.sessions.map((s) => ({
            ...s,
            endTime: s.endTime || midnight,
          }));
          const closedDay = {
            ...unfinished,
            sessions: closedSessions,
            endedAt: midnight,
          };
          await saveDay(closedDay);
          Alert.alert(
            "Previous Day Closed",
            `Your session from ${formatDate(unfinished.date)} was automatically ended at midnight.`
          );
        }
      }
      setLoaded(true);
    };
    init();
  }, []);

  const handleAction = () => {
    switch (timer.status) {
      case "idle":
        timer.startDay();
        break;
      case "focused":
        timer.gotDistracted();
        break;
      case "distracted":
        timer.backOnTrack();
        break;
    }
  };

  const handleEndDay = () => {
    if (timer.todaySessions.length === 0) {
      Alert.alert("No Sessions", "You haven't started your day yet.");
      return;
    }

    Alert.alert("End Day", "Are you sure you want to end your day?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "End Day",
        style: "destructive",
        onPress: async () => {
          const day = await timer.endDay();
          router.push({
            pathname: "/summary/[date]",
            params: { date: day.date, fromEndDay: "true" },
          });
        },
      },
    ]);
  };

  const getStatusLabel = () => {
    switch (timer.status) {
      case "focused":
        return { text: "FOCUSED", color: THEME.colors.focused };
      case "distracted":
        return { text: "DISTRACTED", color: THEME.colors.distracted };
      case "ended":
        return { text: "DAY ENDED", color: THEME.colors.idle };
      default:
        return { text: "READY", color: THEME.colors.idle };
    }
  };

  const statusLabel = getStatusLabel();

  if (!loaded) return <View style={styles.container} />;

  return (
    <SafeAreaView style={styles.container}>
      {/* Ambient gradient glow at top */}
      <LinearGradient
        colors={[
          timer.status === "focused"
            ? THEME.colors.focused + "15"
            : timer.status === "distracted"
            ? THEME.colors.distracted + "15"
            : "transparent",
          "transparent",
        ]}
        style={styles.ambientGlow}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.dateText}>{formatDate(getTodayDateString())}</Text>
          </View>
          <Pressable
            onPress={() => router.push("/history")}
            style={({ pressed }) => [styles.historyBtn, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.historyIcon}>☰</Text>
          </Pressable>
        </View>

        {/* Status */}
        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, { backgroundColor: statusLabel.color }]} />
          <Text style={[styles.statusText, { color: statusLabel.color }]}>
            {statusLabel.text}
          </Text>
        </View>

        {/* Timer */}
        <View style={styles.timerSection}>
          <TimerDisplay elapsedTime={timer.elapsedTime} status={timer.status} />
        </View>

        {/* Day Counters */}
        <DayCounter sessions={timer.todaySessions} />

        {/* Action Button */}
        <View style={styles.actionSection}>
          <ActionButton status={timer.status} onPress={handleAction} />
        </View>

        {/* End Day */}
        {(timer.status === "focused" || timer.status === "distracted") && (
          <Pressable
            onPress={handleEndDay}
            style={({ pressed }) => [
              styles.endDayBtn,
              pressed && { opacity: 0.5 },
            ]}
          >
            <Text style={styles.endDayText}>End Day</Text>
          </Pressable>
        )}
      </ScrollView>

      {/* Background Gap Modal */}
      <BackgroundModal
        visible={timer.showGapModal}
        gapDuration={timer.gapDuration}
        onSelectFocused={() => timer.handleGapFill(true)}
        onSelectDistracted={() => timer.handleGapFill(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  ambientGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 300,
  },
  content: {
    flexGrow: 1,
    paddingTop: THEME.spacing.md,
    paddingBottom: THEME.spacing.xxl,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: THEME.spacing.lg,
    marginBottom: THEME.spacing.md,
  },
  dateText: {
    fontSize: 18,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.medium,
  },
  historyBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: THEME.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  historyIcon: {
    fontSize: 18,
    color: THEME.colors.subtext,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: THEME.spacing.lg,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 13,
    fontFamily: THEME.fonts.bold,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  timerSection: {
    marginBottom: THEME.spacing.xl,
  },
  actionSection: {
    marginTop: THEME.spacing.xl,
  },
  endDayBtn: {
    alignSelf: "center",
    marginTop: THEME.spacing.lg,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  endDayText: {
    fontSize: 14,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.medium,
    letterSpacing: 0.5,
  },
});
