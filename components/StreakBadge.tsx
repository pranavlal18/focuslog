import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Modal, TouchableWithoutFeedback } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { THEME } from "../constants/theme";
import { StreakData } from "../types";

interface StreakBadgeProps {
  streak: StreakData | null;
}

export default function StreakBadge({ streak }: StreakBadgeProps) {
  const [showPopup, setShowPopup] = useState(false);

  if (!streak) return null;

  return (
    <>
      <Pressable 
        style={({ pressed }) => [
          styles.badge,
          pressed && { opacity: 0.7 }
        ]}
        onPress={() => setShowPopup(true)}
      >
        <Ionicons name="flame" size={16} color="#ef4444" style={{ marginRight: 4 }} />
        <Text style={styles.count}>{streak.current}</Text>
      </Pressable>

      <Modal visible={showPopup} transparent animationType="fade">
        <TouchableWithoutFeedback onPress={() => setShowPopup(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.popup}>
                <Text style={styles.popupTitle}>Your Streak</Text>
                
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Current streak:</Text>
                  <Text style={styles.statValue}>{streak.current} days</Text>
                </View>
                
                <View style={[styles.statRow, { marginBottom: 16 }]}>
                  <Text style={styles.statLabel}>Your best:</Text>
                  <Text style={styles.statValue}>{streak.longest} days</Text>
                </View>

                {streak.current > 0 ? (
                  <Text style={styles.message}>Keep it going!</Text>
                ) : (
                  <Text style={styles.message}>Start a new streak today.</Text>
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  count: {
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
    fontSize: 14,
  },
  
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  popup: {
    backgroundColor: THEME.colors.surface,
    borderRadius: 16,
    padding: 24,
    width: 250,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    alignItems: "center",
  },
  popupTitle: {
    fontSize: 18,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
    marginBottom: 20,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 8,
  },
  statLabel: {
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.regular,
    fontSize: 14,
  },
  statValue: {
    color: THEME.colors.text,
    fontFamily: THEME.fonts.bold,
    fontSize: 14,
  },
  message: {
    color: THEME.colors.focused,
    fontFamily: THEME.fonts.medium,
    fontSize: 14,
    marginTop: 8,
  },
});
