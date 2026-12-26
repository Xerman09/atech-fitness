import { ATECH_COLORS } from "@atech/shared";

export const ATECH_MAPLIBRE_STYLE_URL =
  process.env.EXPO_PUBLIC_MAPLIBRE_STYLE_URL ??
  "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

export const ATECH_MAP_LAYER_COLORS = {
  background: ATECH_COLORS.dark.background,
  trailGlow: "rgba(16, 185, 129, 0.30)",
  trailCore: ATECH_COLORS.dark.emerald,
  runnerPulseOuter: "rgba(16, 185, 129, 0.25)",
  runnerPulseInner: ATECH_COLORS.dark.emerald,
  runnerBorder: "#F8FAFC"
} as const;

export const DEFAULT_BAGUIO_CENTER: [number, number] = [120.596, 16.412];
