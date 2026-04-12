import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { THEME, RankConfig } from "../constants/theme";
import { UserLevel } from "../types";
import RanksModal from "./RanksModal";

interface FocusLevelBadgeProps {
  level: UserLevel;
  progress: number;
  variant?: "full" | "compact";
}

export default function FocusLevelBadge({ level, progress, variant = "full" }: FocusLevelBadgeProps) {
  const [showModal, setShowModal] = useState(false);
  const config: RankConfig = THEME.ranks[level.title] || THEME.ranks["Apprentice"];

  const renderBadge = () => {
    if (variant === "compact") {
      return (
        <LinearGradient
          colors={config.colors as [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.rankBadge}
        >
          <Ionicons name={(config.icon) as React.ComponentProps<typeof Ionicons>["name"]} size={14} color={config.iconColor} />
          <Text style={[styles.rankText, { color: config.iconColor }]}>{level.title}</Text>
        </LinearGradient>
      );
    }

    return (
      <View style={styles.container}>
        <LinearGradient
          colors={config.colors as [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBadge}
        >
          <View style={[styles.iconContainer, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
            <Ionicons name={(config.icon) as React.ComponentProps<typeof Ionicons>["name"]} size={28} color={config.iconColor} />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.levelLabel}>Current Rank</Text>
            <Text style={[styles.levelTitle, { color: config.iconColor }]}>{level.title}</Text>
          </View>
        </LinearGradient>
        
        <View style={styles.bottomInfo}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressText}>{Math.round(progress * 100)}% to next rank</Text>
            <Text style={styles.nextRankText}>{level.nextLevel || "MAX"}</Text>
          </View>
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { width: `${progress * 100}%`, backgroundColor: config.colors[0] }]} />
          </View>
        </View>
      </View>
    );
  };

  return (
    <>
      <Pressable 
        onPress={() => setShowModal(true)}
        style={({ pressed }) => [pressed && { opacity: 0.9, transform: [{ scale: 0.97 }] }]}
      >
        {renderBadge()}
      </Pressable>

      <RanksModal 
        visible={showModal} 
        onClose={() => setShowModal(false)} 
        currentLevelTitle={level.title}
      />
    </>
  );
}

const styles = StyleSheet.create({
  rankBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: THEME.borderRadius.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  rankText: {
    fontSize: 13,
    fontFamily: THEME.fonts.bold,
    letterSpacing: 0.4,
  },
  container: {
    backgroundColor: THEME.colors.surface,
    padding: 3,
    borderRadius: THEME.borderRadius.lg + 4,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderRadius: THEME.borderRadius.lg,
    gap: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  textContainer: {
    flex: 1,
  },
  levelLabel: {
    fontSize: 10,
    color: "rgba(255,255,255,0.7)",
    fontFamily: THEME.fonts.bold,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  levelTitle: {
    fontSize: 22,
    fontFamily: THEME.fonts.bold,
    letterSpacing: -0.5,
  },
  bottomInfo: {
    padding: 16,
    paddingTop: 12,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  progressText: {
    fontSize: 11,
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.medium,
  },
  nextRankText: {
    fontSize: 11,
    color: THEME.colors.primary,
    fontFamily: THEME.fonts.bold,
    textTransform: "uppercase",
  },
  progressContainer: {
    height: 8,
    backgroundColor: "rgba(0,0,0,0.06)",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
  },
});
