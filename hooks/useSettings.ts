import { useState, useEffect, useMemo } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Settings } from "../types";

const SETTINGS_KEY = "aurafocus_settings";

const DEFAULT_SETTINGS: Settings = {
  dailyGoalMinutes: 240, // 4 hours
  focusSessionMinutes: 25,
  breakSessionMinutes: 5,
};

export const useSettings = () => {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await AsyncStorage.getItem(SETTINGS_KEY);
      if (data) {
        setSettings(JSON.parse(data));
      }
    } catch (e) {
      console.error("Failed to load settings", e);
    } finally {
      setLoaded(true);
    }
  };

  const updateSettings = async (newSettings: Partial<Settings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save settings", e);
    }
  };

  return useMemo(() => ({
    settings,
    updateSettings,
    loaded
  }), [settings, loaded]);
};
