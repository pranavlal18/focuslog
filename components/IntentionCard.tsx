import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { THEME } from "../constants/theme";

interface IntentionCardProps {
  intention: string | null;
}

export default function IntentionCard({ intention }: IntentionCardProps) {
  if (!intention) return null;

  return (
    <View style={styles.container}>
      <Ionicons name="chatbubble-ellipses" size={16} color={THEME.colors.text} style={{ marginRight: 10 }} />
      <Text style={styles.text} numberOfLines={2}>
        "{intention}"
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.colors.surface + "80", // 50% opacity
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginTop: 8,
    marginHorizontal: THEME.spacing.lg,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  icon: {
    fontSize: 16,
    marginRight: 10,
  },
  text: {
    flex: 1,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.medium,
    fontSize: 14,
    fontStyle: "italic",
  },
});
