import React from "react";
import { View, Text, StyleSheet, Modal, Pressable, ScrollView } from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { THEME, RankConfig } from "../constants/theme";
import { LEVELS } from "../hooks/useUserStats";
import { UserLevel } from "../types";

interface RanksModalProps {
  visible: boolean;
  onClose: () => void;
  currentLevelTitle: string;
}

export default function RanksModal({ visible, onClose, currentLevelTitle }: RanksModalProps) {
  const currentIndex = LEVELS.findIndex(l => l.title === currentLevelTitle);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <BlurView intensity={30} style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        
        <View style={styles.content}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Focus Ranks</Text>
              <Text style={styles.headerSub}>Master your attention</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color={THEME.colors.text} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {LEVELS.map((level, index) => {
              const isCurrent = level.title === currentLevelTitle;
              const isPast = index < currentIndex;
              const isFuture = index > currentIndex;
              const config: RankConfig = THEME.ranks[level.title] || THEME.ranks.Apprentice;

              return (
                <View 
                  key={level.title} 
                  style={[
                    styles.rankCard, 
                    isCurrent && styles.activeCard,
                    isFuture && styles.futureCard
                  ]}
                >
                  <LinearGradient
                    colors={config.colors as [string, string, ...string[]]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[styles.rankIconContainer, isFuture && styles.futureIcon]}
                  >
                    <Ionicons 
                      name={isFuture ? "lock-closed" : (config.icon) as React.ComponentProps<typeof Ionicons>["name"]} 
                      size={24} 
                      color={isFuture ? "rgba(255,255,255,0.4)" : config.iconColor} 
                    />
                  </LinearGradient>

                  <View style={styles.rankInfo}>
                    <View style={styles.rankTitleRow}>
                      <Text style={[styles.rankTitle, isFuture && styles.futureText]}>{level.title}</Text>
                      {isCurrent && (
                        <View style={styles.currentPill}>
                          <Text style={styles.currentText}>Current</Text>
                        </View>
                      )}
                      {isPast && (
                        <Ionicons name="checkmark-circle" size={16} color={THEME.colors.success} />
                      )}
                    </View>
                    <Text style={styles.rangeText}>{level.rangeLabel}</Text>
                    <Text style={[styles.description, isFuture && styles.futureText]}>{level.description}</Text>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  content: {
    backgroundColor: THEME.colors.background,
    width: "100%",
    maxHeight: "85%",
    borderRadius: 36,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontFamily: THEME.fonts.bold,
    color: THEME.colors.primary,
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 14,
    fontFamily: THEME.fonts.medium,
    color: THEME.colors.subtext,
    marginTop: -2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.05)",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingBottom: 24,
    gap: 16,
  },
  rankCard: {
    flexDirection: "row",
    padding: 20,
    backgroundColor: THEME.colors.surface,
    borderRadius: 28,
    alignItems: "center",
    gap: 16,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  activeCard: {
    borderColor: THEME.colors.gold,
    backgroundColor: "#FFFFFF",
    shadowColor: THEME.colors.gold,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  futureCard: {
    opacity: 0.6,
    borderStyle: "dashed",
    borderColor: "rgba(0,0,0,0.1)",
  },
  rankIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  futureIcon: {
    opacity: 0.5,
  },
  rankInfo: {
    flex: 1,
  },
  rankTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  rankTitle: {
    fontSize: 18,
    fontFamily: THEME.fonts.bold,
    color: THEME.colors.primary,
  },
  futureText: {
    color: THEME.colors.subtext,
  },
  currentPill: {
    backgroundColor: THEME.colors.gold + "15",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  currentText: {
    fontSize: 10,
    fontFamily: THEME.fonts.bold,
    color: THEME.colors.gold,
    textTransform: "uppercase",
  },
  rangeText: {
    fontSize: 12,
    fontFamily: THEME.fonts.medium,
    color: THEME.colors.subtext,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    fontFamily: THEME.fonts.regular,
    color: "#4A4A4A",
    lineHeight: 20,
  },
});
