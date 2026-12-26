import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { ATECH_COLORS, ATECH_RADII, ATECH_SPACING, ATECH_TYPOGRAPHY } from "@atech/shared";
import { AlertCircle, Flame, Footprints, Shield, Trophy, Users } from "lucide-react-native";
import { sharedMobileStyles } from "../src/theme/styles";

const palette = ATECH_COLORS.dark;

export default function ProfileModalScreen(): React.JSX.Element {
  return (
    <ScrollView
      style={sharedMobileStyles.screen}
      contentContainerStyle={sharedMobileStyles.contentPadding}
    >
      <View style={styles.xpBanner}>
        <View style={styles.xpItem}>
          <Flame color={palette.amber} size={20} />
          <Text style={styles.xpValue}>12 DAYS</Text>
          <Text style={styles.xpLabel}>ACTIVE STREAK</Text>
        </View>
        <View style={styles.xpDivider} />
        <View style={styles.xpItem}>
          <Trophy color={palette.emerald} size={20} />
          <Text style={styles.xpValue}>3,450 XP</Text>
          <Text style={styles.xpLabel}>LEVEL 7 • SEASON Q4</Text>
        </View>
      </View>

      <View style={sharedMobileStyles.card}>
        <View style={styles.cardHeader}>
          <Trophy color={palette.amber} size={18} />
          <Text style={sharedMobileStyles.sectionTitle}>3D Digital Medal Shelf</Text>
        </View>
        <View style={styles.medalRow}>
          {["Baguio 21K", "Pine Trail 10K", "Session 5K"].map((medal) => (
            <View key={medal} style={styles.medalTile}>
              <Trophy color={palette.amber} size={22} />
              <Text style={styles.medalTitle}>{medal}</Text>
              <Text style={styles.medalSub}>VERIFIED 3D</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={sharedMobileStyles.card}>
        <View style={styles.cardHeader}>
          <Users color={palette.cyan} size={18} />
          <Text style={sharedMobileStyles.sectionTitle}>Club Monthly Mileage Battle</Text>
        </View>
        <Text style={styles.clubLine}>#1 Baguio Pine Pacers — 1,124.5 km / 1,500 km</Text>
        <Text style={[styles.clubLine, { color: palette.textSecondary }]}>
          #2 BGC Midnight Striders — 980.2 km / 1,500 km
        </Text>
      </View>

      <View style={sharedMobileStyles.card}>
        <View style={styles.cardHeader}>
          <Footprints color={palette.emerald} size={18} />
          <Text style={sharedMobileStyles.sectionTitle}>Shoe &amp; Gear Rotation Tracker</Text>
        </View>
        <View style={styles.shoeRow}>
          <View>
            <Text style={styles.shoeName}>ASICS Novablast 5</Text>
            <Text style={styles.shoeMeta}>562.4 / 650 km logged</Text>
          </View>
          <View style={styles.alertChip}>
            <AlertCircle color={palette.amber} size={13} />
            <Text style={styles.alertChipText}>REPLACE SOON</Text>
          </View>
        </View>
      </View>

      <View style={sharedMobileStyles.card}>
        <View style={styles.cardHeader}>
          <Shield color={palette.emerald} size={18} />
          <Text style={sharedMobileStyles.sectionTitle}>Privacy Zones (RA 10173)</Text>
        </View>
        <Text style={[sharedMobileStyles.mutedText, { marginTop: 6 }]}>
          Home Zone (500m radius) active. Public web links and heatmaps automatically trim masked
          start and end segments.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  xpBanner: {
    flexDirection: "row",
    backgroundColor: palette.surface,
    borderRadius: ATECH_RADII.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: ATECH_SPACING.md,
    marginBottom: ATECH_SPACING.md
  },
  xpItem: {
    flex: 1,
    alignItems: "center"
  },
  xpDivider: {
    width: 1,
    backgroundColor: palette.border
  },
  xpValue: {
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 6,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  xpLabel: {
    color: palette.textMuted,
    fontSize: 10,
    fontWeight: "700",
    marginTop: 2
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10
  },
  medalRow: {
    flexDirection: "row",
    gap: 8
  },
  medalTile: {
    flex: 1,
    alignItems: "center",
    backgroundColor: palette.background,
    borderRadius: ATECH_RADII.md,
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 12,
    paddingHorizontal: 6
  },
  medalTitle: {
    color: palette.textPrimary,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 6,
    textAlign: "center"
  },
  medalSub: {
    color: palette.amber,
    fontSize: 9,
    fontWeight: "700",
    marginTop: 2
  },
  clubLine: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  shoeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  shoeName: {
    color: palette.textPrimary,
    fontSize: 14,
    fontWeight: "700"
  },
  shoeMeta: {
    color: palette.textSecondary,
    fontSize: 12,
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  alertChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: ATECH_RADII.pill,
    borderWidth: 1,
    borderColor: palette.amber,
    paddingHorizontal: 10,
    paddingVertical: 4
  },
  alertChipText: {
    color: palette.amber,
    fontSize: 10,
    fontWeight: "800"
  }
});
