import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { ATECH_COLORS, ATECH_RADII, ATECH_SPACING, ATECH_TYPOGRAPHY } from "@atech/shared";
import { Mountain, Route, Search } from "lucide-react-native";
import {
  PersonalHeatmapView,
  type HeatmapSegment
} from "../../src/components/PersonalHeatmapView";
import { sharedMobileStyles } from "../../src/theme/styles";

const palette = ATECH_COLORS.dark;

interface LoggedRoadItem {
  id: string;
  roadName: string;
  barangay: string;
  city: string;
  surface: string;
  totalRuns: number;
  totalKm: number;
  totalElevM: number;
  accent: string;
}

const SAMPLE_LOGGED_ROADS: LoggedRoadItem[] = [
  {
    id: "rd-1",
    roadName: "Session Road",
    barangay: "Session Road-Governor Pack",
    city: "Baguio City",
    surface: "Paved",
    totalRuns: 14,
    totalKm: 28.4,
    totalElevM: 420,
    accent: palette.emerald
  },
  {
    id: "rd-2",
    roadName: "Burnham Park Loop",
    barangay: "Burnham-Legarda",
    city: "Baguio City",
    surface: "Loop",
    totalRuns: 11,
    totalKm: 34.0,
    totalElevM: 125,
    accent: palette.cyan
  },
  {
    id: "rd-3",
    roadName: "Leonard Wood Rd",
    barangay: "Cabinet Hill-Teachers Camp",
    city: "Baguio City",
    surface: "Asphalt",
    totalRuns: 9,
    totalKm: 19.2,
    totalElevM: 310,
    accent: palette.amber
  },
  {
    id: "rd-4",
    roadName: "Camp John Hay Trail",
    barangay: "Loakan-Camp John Hay",
    city: "Baguio City",
    surface: "Trail",
    totalRuns: 6,
    totalKm: 26.5,
    totalElevM: 540,
    accent: palette.emerald
  }
];

const SAMPLE_HEATMAP_SEGMENTS: HeatmapSegment[] = [
  {
    id: "hm-1",
    roadName: "Session Road",
    intensity: "high",
    coordinates: [
      [120.5945, 16.4105],
      [120.5968, 16.4126],
      [120.5992, 16.4148]
    ]
  },
  {
    id: "hm-2",
    roadName: "Burnham Park Loop",
    intensity: "medium",
    coordinates: [
      [120.592, 16.412],
      [120.594, 16.4138],
      [120.5952, 16.4112]
    ]
  },
  {
    id: "hm-3",
    roadName: "Camp John Hay Trail",
    intensity: "low",
    coordinates: [
      [120.606, 16.396],
      [120.611, 16.399],
      [120.615, 16.402]
    ]
  }
];

export default function RoadsTabScreen(): React.JSX.Element {
  const [query, setQuery] = useState("");

  const filteredRoads = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SAMPLE_LOGGED_ROADS;
    return SAMPLE_LOGGED_ROADS.filter(
      (r) =>
        r.roadName.toLowerCase().includes(q) ||
        r.barangay.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.surface.toLowerCase().includes(q)
    );
  }, [query]);

  const totalKm = useMemo(
    () => SAMPLE_LOGGED_ROADS.reduce((acc, r) => acc + r.totalKm, 0),
    []
  );

  return (
    <ScrollView
      style={sharedMobileStyles.screen}
      contentContainerStyle={sharedMobileStyles.contentPadding}
    >
      <View style={styles.searchBar}>
        <Search color={palette.textMuted} size={18} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search road, barangay, or city..."
          placeholderTextColor={palette.textMuted}
          style={styles.searchInput}
          accessibilityLabel="Search logged roads"
        />
      </View>

      <PersonalHeatmapView
        cityLabel="Baguio"
        totalKm={totalKm}
        segments={SAMPLE_HEATMAP_SEGMENTS}
      />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionLabel}>STORED ROADS &amp; LOCATIONS VISITED</Text>
        <Text style={styles.countPill}>{filteredRoads.length} ROADS</Text>
      </View>

      {filteredRoads.map((road) => (
        <View key={road.id} style={styles.roadCard}>
          <View style={styles.roadCardLeft}>
            <View style={styles.titleRow}>
              <Route color={road.accent} size={15} />
              <Text style={styles.roadName}>{road.roadName}</Text>
            </View>
            <Text style={styles.roadMeta}>
              {road.city} • {road.surface} • {road.totalRuns} runs
            </Text>
            <View style={styles.elevRow}>
              <Mountain color={palette.textMuted} size={12} />
              <Text style={styles.barangayText}>
                {road.barangay} • +{road.totalElevM} m elev
              </Text>
            </View>
          </View>
          <View style={styles.roadCardRight}>
            <Text style={[styles.kmValue, { color: road.accent }]}>{road.totalKm.toFixed(1)} km</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: ATECH_RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: ATECH_SPACING.md
  },
  searchInput: {
    flex: 1,
    color: palette.textPrimary,
    fontSize: 14
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: ATECH_SPACING.sm
  },
  sectionLabel: {
    color: palette.textMuted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8
  },
  countPill: {
    color: palette.emerald,
    fontSize: 11,
    fontWeight: "700"
  },
  roadCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: palette.surface,
    borderRadius: ATECH_RADII.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: ATECH_SPACING.md,
    marginBottom: ATECH_SPACING.xs
  },
  roadCardLeft: {
    flex: 1,
    paddingRight: ATECH_SPACING.sm
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6
  },
  roadName: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: "700"
  },
  roadMeta: {
    color: palette.textSecondary,
    fontSize: 12,
    marginTop: 4
  },
  elevRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4
  },
  barangayText: {
    color: palette.textMuted,
    fontSize: 11
  },
  roadCardRight: {
    alignItems: "flex-end"
  },
  kmValue: {
    fontSize: 16,
    fontWeight: "800",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  }
});
