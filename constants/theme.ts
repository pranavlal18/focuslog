export type RankConfig = {
  colors: string[];
  icon: string;
  iconColor: string;
};

export const THEME = {
  colors: {
    background: "#F5F0E8", // Cream/Beige
    primary: "#2A2420",    // Dark Brown/Black
    secondary: "#D4C4A0",  // Muted gold/tan
    surface: "#E8E0D0",    // Lighter tan for cards
    surfaceHighlight: "#DDD5C5", // Pressed/highlighted surface
    card: "#2A2420",       // High contrast card
    text: "#2A2420",       // Dark text
    textLight: "#F5F0E8",  // Light text for dark cards
    subtext: "#8A7F6E",    // Muted slate/brown
    border: "#D4C4A0",     // Subtle border
    success: "#5EBF8A",    // Emerald green
    gold: "#C9A84C",       // Trophy gold
    distracted: "#EF4444", // Red
    blob1: "#D4C4A0",
    blob2: "#B5A882",
    focused: "#5EBF8A",
    idle: "#8A7F6E",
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
    sm: 12,
    md: 18,
    lg: 24,
    xl: 40,
    full: 9999,
  },
  fonts: {
    regular: "SpaceGrotesk_400Regular",
    medium: "SpaceGrotesk_500Medium",
    bold: "SpaceGrotesk_700Bold",
  },
  ranks: {
    Apprentice: {
      colors: ["#BC8F8F", "#8B4513"],
      icon: "school-outline",
      iconColor: "#FFF5F5",
    },
    "Focus Initiate": {
      colors: ["#68D391", "#2F855A"],
      icon: "leaf-outline",
      iconColor: "#F0FFF4",
    },
    "Deep Work Practitioner": {
      colors: ["#ECC94B", "#B7791F"],
      icon: "flame-outline",
      iconColor: "#FEF9C3",
    },
    "Zen Master": {
      colors: ["#1A1A1A", "#4A3B30", "#1A1A1A"],
      icon: "diamond-outline",
      iconColor: "#ecc94b",
    },
  } as Record<string, RankConfig>
};
