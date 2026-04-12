export const THEME = {
  colors: {
    focused: "#10b981",    // Vibrant emerald green
    distracted: "#ef4444", // Bright red
    idle: "#64748b",       // Slate gray
    background: "#020617", // Very dark navy/black
    surface: "#0f172a",    // Slightly lighter card background
    surfaceHighlight: "#1e293b", // For active states
    text: "#f8fafc",       // Off-white
    subtext: "#94a3b8",    // Muted slate
    border: "#1e293b",     // Subtle border
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  fonts: {
    regular: "Inter_400Regular",
    medium: "Inter_500Medium",
    bold: "Inter_700Bold",
  },
  shadows: {
    sm: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 1.41,
      elevation: 2,
    },
    md: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
    },
    glow: (color: string) => ({
      shadowColor: color,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 10,
    }),
  },
};
