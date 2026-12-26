export const ATECH_COLORS = {
  dark: {
    background: "#0F172A",
    surface: "#1E293B",
    surfaceElevated: "#273549",
    border: "#334155",
    borderSubtle: "rgba(148, 163, 184, 0.18)",
    textPrimary: "#F8FAFC",
    textSecondary: "#94A3B8",
    textMuted: "#64748B",
    emerald: "#10B981",
    emeraldDark: "#059669",
    cyan: "#06B6D4",
    cyanDark: "#0891B2",
    amber: "#F59E0B",
    amberDark: "#D97706",
    rose: "#E11D48",
    sos: "#F43F5E"
  },
  light: {
    background: "#F8FAFC",
    surface: "#FFFFFF",
    surfaceElevated: "#F1F5F9",
    border: "#CBD5E1",
    borderSubtle: "rgba(15, 23, 42, 0.08)",
    textPrimary: "#0F172A",
    textSecondary: "#475569",
    textMuted: "#64748B",
    emerald: "#059669",
    emeraldDark: "#047857",
    cyan: "#0891B2",
    cyanDark: "#0E7490",
    amber: "#D97706",
    amberDark: "#B45309",
    rose: "#E11D48",
    sos: "#F43F5E"
  }
} as const;

export const ATECH_SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40
} as const;

export const ATECH_RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 9999
} as const;

export const ATECH_TYPOGRAPHY = {
  fontFamilySans: "Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  tabularNumsNative: {
    fontVariant: ["tabular-nums"] as ("tabular-nums")[]
  },
  tabularNumsWeb: {
    fontVariantNumeric: "tabular-nums" as const
  },
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    lg: 18,
    xl: 22,
    xxl: 28,
    metric: 32,
    hero: 42
  }
} as const;

export type ThemeMode = keyof typeof ATECH_COLORS;
export type AtechColorPalette = (typeof ATECH_COLORS)[ThemeMode];
