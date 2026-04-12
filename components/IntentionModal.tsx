import React, { useState } from "react";
import { View, StyleSheet, Text, Modal, TextInput, Pressable, KeyboardAvoidingView, Platform } from "react-native";
import { THEME } from "../constants/theme";

interface IntentionModalProps {
  visible: boolean;
  onSubmit: (intention: string | null) => void;
}

export default function IntentionModal({ visible, onSubmit }: IntentionModalProps) {
  const [text, setText] = useState("");
  const maxLength = 80;

  const handleStart = () => {
    onSubmit(text.trim() || null);
    setText("");
  };

  const handleSkip = () => {
    onSubmit(null);
    setText("");
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <KeyboardAvoidingView 
        style={styles.overlay} 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Daily Intention</Text>
          <Text style={styles.prompt}>What's the one thing you want to finish today?</Text>
          
          <TextInput
            style={styles.input}
            placeholder="e.g., Finish Chapter 5 and solve 10 problems"
            placeholderTextColor={THEME.colors.border}
            value={text}
            onChangeText={setText}
            maxLength={maxLength}
            multiline
            returnKeyType="done"
            onSubmitEditing={handleStart}
            autoFocus
          />
          
          <Text style={styles.charCount}>
            {text.length}/{maxLength}
          </Text>

          <View style={styles.buttonRow}>
            <Pressable style={styles.skipButton} onPress={handleSkip}>
              <Text style={styles.skipText}>Skip for today</Text>
            </Pressable>
            <Pressable 
              style={[styles.startButton, !text.trim() && styles.startButtonDisabled]} 
              onPress={handleStart}
              disabled={!text.trim()}
            >
              <Text style={styles.startText}>Start Timer</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalContainer: {
    backgroundColor: THEME.colors.background,
    width: "100%",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  title: {
    fontSize: 20,
    fontFamily: THEME.fonts.bold,
    color: THEME.colors.text,
    marginBottom: 8,
  },
  prompt: {
    fontSize: 14,
    fontFamily: THEME.fonts.regular,
    color: THEME.colors.subtext,
    marginBottom: 16,
  },
  input: {
    backgroundColor: THEME.colors.surface,
    color: THEME.colors.text,
    fontFamily: THEME.fonts.regular,
    fontSize: 16,
    borderRadius: 12,
    padding: 16,
    minHeight: 100,
    textAlignVertical: "top",
  },
  charCount: {
    textAlign: "right",
    fontSize: 12,
    color: THEME.colors.subtext,
    marginTop: 8,
    fontFamily: THEME.fonts.regular,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 24,
  },
  skipButton: {
    padding: 12,
  },
  skipText: {
    color: THEME.colors.subtext,
    fontFamily: THEME.fonts.medium,
    fontSize: 14,
  },
  startButton: {
    backgroundColor: THEME.colors.focused,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  startButtonDisabled: {
    opacity: 0.5,
  },
  startText: {
    color: "#fff",
    fontFamily: THEME.fonts.bold,
    fontSize: 14,
  },
});
