import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { ATECH_COLORS, ATECH_SPACING, ATECH_TYPOGRAPHY } from "@atech/shared";
import { Footprints, Shield, Trophy } from "lucide-react-native";

const palette = ATECH_COLORS.dark;

export default function ProfileModalScreen(): React.JSX.Element {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.identityRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>AR</Text>
        </View>
        <View>
          <Text style={styles.name}>Alex Reyes</Text>
          <Text style={styles.handle}>@alexreyes · Baguio City</Text>
        </View>
      </View>

      <View style={styles.statsStrip}>
        <View style={styles.statCell}>
          <Text style={styles.statLabel}>Streak</Text>
          <Text style={styles.statValue}>12 days</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statCell}>
          <Text style={styles.statLabel}>Season XP</Text>
          <Text style={styles.statValue}>3,450</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statCell}>
          <Text style={styles.statLabel}>Medals</Text>
          <Text style={styles.statValue}>3</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3D Medal Shelf</Text>
        <View style={styles.medalRow}>
          {["Baguio 21K", "Pine Trail 10K", "Session 5K"].map((medal) => (
            <View key={medal} style={styles.medalItem}>
              <Trophy color={palette.amber} size={20} />
              <Text style={styles.medalName}>{medal}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Club Monthly Battle</Text>
        <View style={styles.clubRow}>
          <Text style={styles.clubName}>1. Baguio Pine Pacers</Text>
          <Text style={styles.clubKm}>1,124.5 km</Text>
        </View>
        <View style={styles.clubRow}>
          <Text style={[styles.clubName, { color: palette.textSecondary }]}>
            2. BGC Midnight Striders
          </Text>
          <Text style={[styles.clubKm, { color: palette.textSecondary }]}>980.2 km</Text>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Shoe Rotation</Text>
          <Text style={styles.warnLabel}>Replace soon</Text>
        </View>
        <View style={styles.shoeRow}>
          <Footprints color={palette.textSecondary} size={16} />
          <View style={{ flex: 1 }}>
            <Text style={styles.shoeName}>ASICS Novablast 5</Text>
            <Text style={styles.shoeMeta}>562.4 / 650 km</Text>
          </View>
        </View>
      </View>

      <View style={[styles.section, { borderBottomWidth: 0 }]}>
        <View style={styles.shoeRow}>
          <Shield color={palette.emerald} size={16} />
          <View style={{ flex: 1 }}>
            <Text style={styles.shoeName}>Home Privacy Zone Active</Text>
            <Text style={styles.shoeMeta}>500m radius · RA 10173 compliant</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background
  },
  content: {
    paddingHorizontal: ATECH_SPACING.lg,
    paddingVertical: 20
  },
  identityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 20
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
    alignItems: "center",
    justifyContent: "center"
  },
  avatarText: {
    color: palette.emerald,
    fontSize: 16,
    fontWeight: "700"
  },
  name: {
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: "700"
  },
  handle: {
    color: palette.textMuted,
    fontSize: 13,
    marginTop: 2
  },
  statsStrip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.12)"
  },
  statCell: {
    flex: 1,
    alignItems: "center"
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: "rgba(148, 163, 184, 0.12)"
  },
  statLabel: {
    color: palette.textMuted,
    fontSize: 11
  },
  statValue: {
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: "700",
    marginTop: 3,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  section: {
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(148, 163, 184, 0.10)"
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  sectionTitle: {
    color: palette.textPrimary,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12
  },
  warnLabel: {
    color: palette.amber,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 12
  },
  medalRow: {
    flexDirection: "row",
    gap: 10
  },
  medalItem: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "rgba(30, 41, 59, 0.55)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.12)",
    paddingVertical: 14,
    paddingHorizontal: 8
  },
  medalName: {
    color: palette.textPrimary,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 8,
    textAlign: "center"
  },
  clubRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5
  },
  clubName: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: "500"
  },
  clubKm: {
    color: palette.emerald,
    fontSize: 13,
    fontWeight: "600",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  shoeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  shoeName: {
    color: palette.textPrimary,
    fontSize: 14,
    fontWeight: "600"
  },
  shoeMeta: {
    color: palette.textMuted,
    fontSize: 12,
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  }
});
