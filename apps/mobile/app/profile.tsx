import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { ATECH_SPACING, ATECH_TYPOGRAPHY } from "@atech/shared";
import { Footprints, Shield, Trophy } from "lucide-react-native";
import { useMobileTheme } from "../src/theme/ThemeContext";

export default function ProfileModalScreen(): React.JSX.Element {
  const { isDark, palette, cardBg, chipBg, hairline } = useMobileTheme();
  const accent = isDark ? palette.emerald : "#059669";

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: cardBg }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.identityRow}>
        <View style={[styles.avatar, { backgroundColor: chipBg, borderColor: hairline }]}>
          <Text style={[styles.avatarText, { color: palette.textPrimary }]}>AR</Text>
        </View>
        <View>
          <Text style={[styles.name, { color: palette.textPrimary }]}>Alex Reyes</Text>
          <Text style={[styles.handle, { color: palette.textMuted }]}>
            @alexreyes · Baguio City
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.statsStrip,
          { borderTopColor: hairline, borderBottomColor: hairline }
        ]}
      >
        <View style={styles.statCell}>
          <Text style={[styles.statLabel, { color: palette.textMuted }]}>STREAK</Text>
          <Text style={[styles.statValue, { color: palette.textPrimary }]}>12 days</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: hairline }]} />
        <View style={styles.statCell}>
          <Text style={[styles.statLabel, { color: palette.textMuted }]}>SEASON XP</Text>
          <Text style={[styles.statValue, { color: palette.textPrimary }]}>3,450</Text>
        </View>
        <View style={[styles.divider, { backgroundColor: hairline }]} />
        <View style={styles.statCell}>
          <Text style={[styles.statLabel, { color: palette.textMuted }]}>MEDALS</Text>
          <Text style={[styles.statValue, { color: palette.textPrimary }]}>3</Text>
        </View>
      </View>

      <View style={[styles.section, { borderBottomColor: hairline }]}>
        <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Finisher Medals</Text>
        <View style={styles.medalRow}>
          {["Baguio 21K", "Pine Trail 10K", "Session 5K"].map((medal) => (
            <View
              key={medal}
              style={[styles.medalItem, { backgroundColor: chipBg, borderColor: hairline }]}
            >
              <Trophy color={palette.amber} size={18} strokeWidth={1.7} />
              <Text style={[styles.medalName, { color: palette.textPrimary }]}>{medal}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.section, { borderBottomColor: hairline }]}>
        <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
          Club Monthly Battle
        </Text>
        <View style={styles.clubRow}>
          <Text style={[styles.clubName, { color: palette.textPrimary }]}>
            1. Baguio Pine Pacers
          </Text>
          <Text style={[styles.clubKm, { color: accent }]}>1,124.5 km</Text>
        </View>
        <View style={styles.clubRow}>
          <Text style={[styles.clubName, { color: palette.textSecondary }]}>
            2. BGC Midnight Striders
          </Text>
          <Text style={[styles.clubKm, { color: palette.textSecondary }]}>980.2 km</Text>
        </View>
      </View>

      <View style={[styles.section, { borderBottomColor: hairline }]}>
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Shoe Rotation</Text>
          <Text style={[styles.warnLabel, { color: palette.amber }]}>Replace soon</Text>
        </View>
        <View style={styles.shoeRow}>
          <Footprints color={palette.textSecondary} size={16} strokeWidth={1.7} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.shoeName, { color: palette.textPrimary }]}>ASICS Novablast 5</Text>
            <Text style={[styles.shoeMeta, { color: palette.textMuted }]}>562.4 / 650 km</Text>
          </View>
        </View>
      </View>

      <View style={[styles.section, { borderBottomWidth: 0 }]}>
        <View style={styles.shoeRow}>
          <Shield color={accent} size={16} strokeWidth={1.7} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.shoeName, { color: palette.textPrimary }]}>
              Home Privacy Zone Active
            </Text>
            <Text style={[styles.shoeMeta, { color: palette.textMuted }]}>
              500m radius · RA 10173 compliant
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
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
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarText: {
    fontSize: 15,
    fontWeight: "600"
  },
  name: {
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: -0.3
  },
  handle: {
    fontSize: 13,
    marginTop: 2
  },
  statsStrip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1
  },
  statCell: {
    flex: 1,
    alignItems: "center"
  },
  divider: {
    width: 1,
    height: 24
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "500",
    letterSpacing: 0.5
  },
  statValue: {
    fontSize: 17,
    fontWeight: "600",
    marginTop: 3,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  section: {
    paddingVertical: 18,
    borderBottomWidth: 1
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12
  },
  warnLabel: {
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
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 8
  },
  medalName: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 8,
    textAlign: "center"
  },
  clubRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5
  },
  clubName: {
    fontSize: 13,
    fontWeight: "500"
  },
  clubKm: {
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
    fontSize: 14,
    fontWeight: "600"
  },
  shoeMeta: {
    fontSize: 12,
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  }
});
