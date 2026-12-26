import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { ATECH_SPACING, ATECH_TYPOGRAPHY } from "@atech/shared";
import { Bookmark, Crosshair, Layers, Play, Search, Share2 } from "lucide-react-native";
import {
  PersonalHeatmapView,
  type HeatmapSegment
} from "../../src/components/PersonalHeatmapView";
import { useMobileTheme } from "../../src/theme/ThemeContext";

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
  const [is3d, setIs3d] = useState(false);
  const [saved, setSaved] = useState(false);
  const { isDark, palette, cardBg, chipBg, hairline } = useMobileTheme();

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
  const fabBg = isDark ? "rgba(15, 23, 42, 0.92)" : "rgba(255, 255, 255, 0.95)";

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: cardBg }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Strava-style Map Hero with Floating Right-Side Circular Controls */}
      <View style={styles.mapHero}>
        <PersonalHeatmapView
          cityLabel="Baguio"
          totalKm={totalKm}
          segments={SAMPLE_HEATMAP_SEGMENTS}
        />

        <View style={styles.floatingTools}>
          <Pressable
            style={[styles.fab, { backgroundColor: fabBg, borderColor: hairline }]}
            accessibilityLabel="Map Layers"
          >
            <Layers color={palette.textPrimary} size={16} />
          </Pressable>
          <Pressable
            onPress={() => setIs3d((v) => !v)}
            style={[
              styles.fab,
              {
                backgroundColor: is3d ? palette.emerald : fabBg,
                borderColor: is3d ? palette.emerald : hairline
              }
            ]}
            accessibilityLabel="Toggle 3D Terrain"
          >
            <Text
              style={[
                styles.fab3dText,
                { color: is3d ? "#FFFFFF" : palette.textPrimary }
              ]}
            >
              3D
            </Text>
          </Pressable>
          <Pressable
            style={[styles.fab, { backgroundColor: fabBg, borderColor: hairline }]}
            accessibilityLabel="Center on Location"
          >
            <Crosshair color={palette.textPrimary} size={16} />
          </Pressable>
          <Pressable
            style={[styles.fab, { backgroundColor: fabBg, borderColor: hairline }]}
            accessibilityLabel="Replay Route"
          >
            <Play color={palette.textPrimary} size={15} />
          </Pressable>
        </View>
      </View>

      {/* Strava-style Bottom Sheet Surface */}
      <View style={[styles.sheet, { backgroundColor: cardBg, borderTopColor: hairline }]}>
        <View style={[styles.grabber, { backgroundColor: hairline }]} />

        <View style={styles.sheetTopRow}>
          <View>
            <Text style={[styles.sheetTitle, { color: palette.textPrimary }]}>Baguio City</Text>
            <Text style={[styles.sheetSub, { color: palette.textMuted }]}>
              {totalKm.toFixed(1)} km logged · {filteredRoads.length} roads
            </Text>
          </View>
          <View style={styles.sheetActions}>
            <Pressable onPress={() => setSaved((v) => !v)} style={styles.sheetIconBtn}>
              <Bookmark
                color={saved ? palette.emerald : palette.textSecondary}
                fill={saved ? palette.emerald : "transparent"}
                size={18}
              />
            </Pressable>
            <Pressable style={styles.sheetIconBtn}>
              <Share2 color={palette.textSecondary} size={18} />
            </Pressable>
          </View>
        </View>

        <View style={[styles.searchBar, { backgroundColor: chipBg, borderColor: hairline }]}>
          <Search color={palette.textMuted} size={15} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search street, barangay, or trail"
            placeholderTextColor={palette.textMuted}
            style={[styles.searchInput, { color: palette.textPrimary }]}
            accessibilityLabel="Search logged roads"
          />
        </View>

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
                <Text style={[styles.roadName, { color: palette.textPrimary }]}>
                  {road.roadName}
                </Text>
                <Text style={[styles.roadMeta, { color: palette.textMuted }]}>
                  {road.barangay} · {road.surface} · {road.totalRuns} runs
                </Text>
                <View style={[styles.progressTrack, { backgroundColor: hairline }]}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${pct}%`, backgroundColor: palette.emerald }
                    ]}
                  />
                </View>
              </View>

              <View style={styles.roadRight}>
                <Text style={[styles.kmValue, { color: palette.textPrimary }]}>
                  {road.totalKm.toFixed(1)} km
                </Text>
                <Text style={[styles.elevValue, { color: palette.textMuted }]}>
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
    flex: 1
  },
  mapHero: {
    position: "relative",
    paddingHorizontal: ATECH_SPACING.md,
    paddingTop: 10
  },
  floatingTools: {
    position: "absolute",
    right: 24,
    top: 20,
    gap: 8
  },
  fab: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  fab3dText: {
    fontSize: 11,
    fontWeight: "800"
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    paddingHorizontal: ATECH_SPACING.lg,
    paddingTop: 10,
    paddingBottom: 28
  },
  grabber: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 14
  },
  sheetTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.4
  },
  sheetSub: {
    fontSize: 12,
    marginTop: 2
  },
  sheetActions: {
    flexDirection: "row",
    gap: 6
  },
  sheetIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center"
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 38,
    marginBottom: 10
  },
  searchInput: {
    flex: 1,
    fontSize: 13
  },
  roadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 14,
    borderBottomWidth: 1
  },
  roadLeft: {
    flex: 1,
    paddingRight: 16
  },
  roadName: {
    fontSize: 15,
    fontWeight: "600"
  },
  roadMeta: {
    fontSize: 12,
    marginTop: 3
  },
  progressTrack: {
    height: 3,
    width: "75%",
    borderRadius: 999,
    marginTop: 9,
    overflow: "hidden"
  },
  progressFill: {
    height: "100%",
    borderRadius: 999
  },
  roadRight: {
    alignItems: "flex-end"
  },
  kmValue: {
    fontSize: 15,
    fontWeight: "700",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  elevValue: {
    fontSize: 11,
    marginTop: 3,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  }
});
