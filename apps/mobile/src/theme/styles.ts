import { StyleSheet } from "react-native";
import { ATECH_COLORS, ATECH_RADII, ATECH_SPACING, ATECH_TYPOGRAPHY } from "@atech/shared";

export const darkPalette = ATECH_COLORS.dark;

export const sharedMobileStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: darkPalette.background
  },
  contentPadding: {
    paddingHorizontal: ATECH_SPACING.md,
    paddingTop: ATECH_SPACING.md,
    paddingBottom: ATECH_SPACING.xxl
  },
  card: {
    backgroundColor: darkPalette.surface,
    borderRadius: ATECH_RADII.lg,
    borderWidth: 1,
    borderColor: darkPalette.border,
    padding: ATECH_SPACING.md,
    marginBottom: ATECH_SPACING.sm
  },
  sectionTitle: {
    color: darkPalette.textPrimary,
    fontSize: ATECH_TYPOGRAPHY.sizes.lg,
    fontWeight: "700"
  },
  mutedText: {
    color: darkPalette.textSecondary,
    fontSize: ATECH_TYPOGRAPHY.sizes.sm
  },
  metricValue: {
    color: darkPalette.textPrimary,
    fontSize: ATECH_TYPOGRAPHY.sizes.xl,
    fontWeight: "700",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  metricLabel: {
    color: darkPalette.textMuted,
    fontSize: ATECH_TYPOGRAPHY.sizes.xs,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.8
  }
});
