import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";
import { ATECH_COLORS, type AtechColorPalette, type ThemeMode } from "@atech/shared";

const DARK_MAP_STYLE =
  process.env.EXPO_PUBLIC_MAPLIBRE_STYLE_URL ??
  "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
const LIGHT_MAP_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";

export interface MobileThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  palette: AtechColorPalette;
  mapStyleUrl: string;
  cardBg: string;
  gutterBg: string;
  hairline: string;
  chipBg: string;
  tabBarBg: string;
  webBackdropBg: string;
  hudOverlayBg: string;
  toggleTheme: () => void;
}

const ThemeContext = createContext<MobileThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [mode, setMode] = useState<ThemeMode>("dark");

  useEffect(() => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      const saved = window.localStorage.getItem("atech_mobile_theme");
      if (saved === "light" || saved === "dark") {
        setMode(saved);
      }
    }
  }, []);

  const toggleTheme = () => {
    setMode((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      if (Platform.OS === "web" && typeof window !== "undefined") {
        window.localStorage.setItem("atech_mobile_theme", next);
      }
      return next;
    });
  };

  const value = useMemo<MobileThemeContextValue>(() => {
    const isDark = mode === "dark";
    return {
      mode,
      isDark,
      palette: ATECH_COLORS[mode],
      mapStyleUrl: isDark ? DARK_MAP_STYLE : LIGHT_MAP_STYLE,
      cardBg: isDark ? "#0F172A" : "#FFFFFF",
      gutterBg: isDark ? "#070B14" : "#E2E8F0",
      hairline: isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(15, 23, 42, 0.10)",
      chipBg: isDark ? "#1E293B" : "#F1F5F9",
      tabBarBg: isDark ? "#0B1120" : "#FFFFFF",
      webBackdropBg: isDark ? "#050811" : "#E2E8F0",
      hudOverlayBg: isDark ? "rgba(15, 23, 42, 0.94)" : "rgba(255, 255, 255, 0.95)",
      toggleTheme
    };
  }, [mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useMobileTheme(): MobileThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useMobileTheme must be used inside ThemeProvider");
  }
  return ctx;
}
