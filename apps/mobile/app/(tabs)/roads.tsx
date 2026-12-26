import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { ATECH_COLORS, ATECH_SPACING, ATECH_TYPOGRAPHY } from "@atech/shared";
import { Search } from "lucide-react-native";
import {
  PersonalHeatmapView,
  type HeatmapSegment
} from "../../src/components/PersonalHeatmapView";
import { useMobileTheme } from "../../src/theme/ThemeContext";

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
}

const SAMPLE_LOGGED_ROADS: LoggedRoadItem[] = [
  {
    id: "rd-1",
    roadName: "Burnham Park Loop",
    barangay: "Burnham-Legarda",
    city: "Baguio City",
    surface: "Loop",
    totalRuns: 11,
    totalKm: 34.0,
    totalElevM: 125
  },
  {
    id: "rd-2",
    roadName: "Session Road",
    barangay: "Session Road-Governor Pack",
    city: "Baguio City",
    surface: "Paved",
    totalRuns: 14,
    totalKm: 28.4,
    totalElevM: 420
  },
  {
    id: "rd-3",
    roadName: "Camp John Hay Trail",
    barangay: "Loakan-Camp John Hay",
    city: "Baguio City",
    surface: "Trail",
    totalRuns: 6,
    totalKm: 26.5,
    totalElevM: 540
  },
  {
    id: "rd-4",
    roadName: "Leonard Wood Rd",
    barangay: "Cabinet Hill-Teachers Camp",
    city: "Baguio City",
    surface: "Asphalt",
    totalRuns: 9,
    totalKm: 19.2,
    totalElevM: 310
  }
];

const SAMPLE_HEATMAP_SEGMENTS: HeatmapSegment[] = [
  {
    id: "hm-1",
    roadName: "Session Road",
    intensity: "high",
    coordinates: [
      [120.5964, 16.4136],
      [120.5973, 16.4126],
      [120.5983, 16.4114],
      [120.5994, 16.4102],
      [120.6012, 16.4094]
    ]
  },
  {
    id: "hm-2",
    roadName: "Burnham Park Loop",
    intensity: "medium",
    coordinates: [
      [120.5949, 16.4106],
      [120.5934, 16.4119],
      [120.5923, 16.4131],
      [120.5934, 16.4143],
      [120.5952, 16.4132],
      [120.5949, 16.4106]
    ]
  },
  {
    id: "hm-3",
    roadName: "Leonard Wood & South Drive",
    intensity: "low",
    coordinates: [
      [120.6012, 16.4094],
      [120.6052, 16.4084],
      [120.6095, 16.4102],
      [120.6114, 16.4126],
      [120.6082, 16.4152],
      [120.6031, 16.4148],
      [120.5991, 16.4138]
    ]
  }
];

export default function RoadsTabScreen(): React.JSX.Element {
  const [query, setQuery] = useState("");
  const { palette: theme, chipBg, hairline } = useMobileTheme();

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
  const maxKm = Math.max(...SAMPLE_LOGGED_ROADS.map((r) => r.totalKm), 1);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.searchBar, { backgroundColor: chipBg, borderColor: hairline }]}>
        <Search color={theme.textMuted} size={16} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search street, barangay, or city"
          placeholderTextColor={theme.textMuted}
          style={[styles.searchInput, { color: theme.textPrimary }]}
          accessibilityLabel="Search logged roads"
        />
      </View>

      <PersonalHeatmapView
        cityLabel="Baguio"
        totalKm={totalKm}
        segments={SAMPLE_HEATMAP_SEGMENTS}
      />

      <View style={styles.listHeader}>
        <Text style={[styles.listTitle, { color: theme.textPrimary }]}>Roads Logged</Text>
        <Text style={[styles.listCount, { color: theme.textMuted }]}>
          {filteredRoads.length} streets
        </Text>
      </View>

      <View style={styles.listWrap}>
        {filteredRoads.map((road, index) => {
          const pct = Math.max(18, Math.round((road.totalKm / maxKm) * 100));
          return (
            <View
              key={road.id}
              style={[
                styles.roadRow,
                { borderBottomColor: hairline },
                index === filteredRoads.length - 1 && { borderBottomWidth: 0 }
              ]}
            >
              <View style={styles.roadLeft}>
                <Text style={[styles.roadName, { color: theme.textPrimary }]}>{road.roadName}</Text>
                <Text style={[styles.roadMeta, { color: theme.textMuted }]}>
                  {road.barangay} · {road.surface} · {road.totalRuns} runs
                </Text>
                <View style={[styles.progressTrack, { backgroundColor: hairline }]}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${pct}%`, backgroundColor: theme.emerald }
                    ]}
                  />
                </View>
              </View>

              <View style={styles.roadRight}>
                <Text style={[styles.kmValue, { color: theme.textPrimary }]}>
                  {road.totalKm.toFixed(1)} km
                </Text>
                <Text style={[styles.elevValue, { color: theme.textMuted }]}>
                  +{road.totalElevM} m
                </Text>
              </View>
            </View>
          );
        })}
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
    paddingTop: 14,
    paddingBottom: 32
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(30, 41, 59, 0.65)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.12)",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 42,
    marginBottom: 14
  },
  searchInput: {
    flex: 1,
    color: palette.textPrimary,
    fontSize: 14
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginTop: 6,
    marginBottom: 4
  },
  listTitle: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: "600"
  },
  listCount: {
    color: palette.textMuted,
    fontSize: 12
  },
  listWrap: {
    marginTop: 4
  },
  roadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(148, 163, 184, 0.10)"
  },
  roadLeft: {
    flex: 1,
    paddingRight: 16
  },
  roadName: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: "600"
  },
  roadMeta: {
    color: palette.textMuted,
    fontSize: 12,
    marginTop: 3
  },
  progressTrack: {
    height: 3,
    width: "75%",
    borderRadius: 999,
    backgroundColor: "rgba(148, 163, 184, 0.14)",
    marginTop: 10,
    overflow: "hidden"
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: palette.emerald
  },
  roadRight: {
    alignItems: "flex-end"
  },
  kmValue: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: "700",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  elevValue: {
    color: palette.textMuted,
    fontSize: 11,
    marginTop: 3,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  }
});
