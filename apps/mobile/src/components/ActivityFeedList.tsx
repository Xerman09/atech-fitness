import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import {
  ATECH_COLORS,
  ATECH_SPACING,
  ATECH_TYPOGRAPHY,
  formatDistance,
  formatDuration,
  formatElevation,
  formatPace
} from "@atech/shared";
import { Activity, ArrowUpRight, Footprints, Mountain } from "lucide-react-native";
import { RouteMiniMap } from "./RouteMiniMap";

const palette = ATECH_COLORS.dark;

export type PersonalFilter = "All" | "Walks" | "Runs" | "Trails" | "Saved";
export type SummaryPeriod = "Week" | "Month";

export interface PersonalActivityItem {
  id: string;
  slug: string;
  sport: "walk" | "run" | "trail";
  timestampLabel: string;
  city: string;
  title: string;
  distanceM: number;
  avgPaceSecKm: number;
  durationSec: number;
  elevationGainM: number;
  steps: number;
  roads: string[];
  isSaved: boolean;
  coordinates: [number, number][];
}

export const PERSONAL_ACTIVITIES: PersonalActivityItem[] = [
  {
    id: "act-walk-1",
    slug: "burnham-morning-walk",
    sport: "walk",
    timestampLabel: "Today, 7:15 AM",
    city: "Baguio City",
    title: "Morning Walk — Burnham Park",
    distanceM: 4320,
    avgPaceSecKm: 645,
    durationSec: 2786,
    elevationGainM: 42,
    steps: 5640,
    roads: ["Burnham Park Loop", "Harrison Rd"],
    isSaved: true,
    coordinates: [
      [120.5949, 16.4106],
      [120.5934, 16.4119],
      [120.5923, 16.4131],
      [120.5938, 16.4142],
      [120.5952, 16.4126],
      [120.5949, 16.4106]
    ]
  },
  {
    id: "act-run-1",
    slug: "baguio-21k",
    sport: "run",
    timestampLabel: "Yesterday, 6:12 AM",
    city: "Baguio City",
    title: "Baguio Virtual 21K — Session Rd Loop",
    distanceM: 21120,
    avgPaceSecKm: 324,
    durationSec: 6848,
    elevationGainM: 248,
    steps: 22410,
    roads: ["Session Rd", "Burnham Loop", "Leonard Wood Rd", "South Drive"],
    isSaved: true,
    coordinates: [
      [120.5964, 16.4136],
      [120.5983, 16.4114],
      [120.5994, 16.4102],
      [120.5949, 16.4106],
      [120.6064, 16.4082],
      [120.6114, 16.4122],
      [120.6043, 16.4153],
      [120.5975, 16.4135]
    ]
  },
  {
    id: "act-walk-2",
    slug: "session-evening-walk",
    sport: "walk",
    timestampLabel: "Dec 24, 6:40 PM",
    city: "Baguio City",
    title: "Evening Recovery Walk — Session Rd",
    distanceM: 3150,
    avgPaceSecKm: 690,
    durationSec: 2173,
    elevationGainM: 64,
    steps: 4120,
    roads: ["Session Rd", "Upper Session"],
    isSaved: false,
    coordinates: [
      [120.5964, 16.4136],
      [120.5973, 16.4126],
      [120.5983, 16.4114],
      [120.5994, 16.4102],
      [120.6012, 16.4094]
    ]
  },
  {
    id: "act-trail-1",
    slug: "tempo-10k-cjj",
    sport: "trail",
    timestampLabel: "Dec 23, 5:45 AM",
    city: "Baguio City",
    title: "Pine Ridge Trail 10K — Camp John Hay",
    distanceM: 10040,
    avgPaceSecKm: 338,
    durationSec: 3393,
    elevationGainM: 312,
    steps: 11280,
    roads: ["Loakan Rd", "Ordonio Dr", "Pine Trail"],
    isSaved: true,
    coordinates: [
      [120.606, 16.396],
      [120.609, 16.398],
      [120.613, 16.4],
      [120.616, 16.403],
      [120.612, 16.405]
    ]
  }
];

const WEEKLY_BARS = [
  { day: "M", km: 4.1, type: "walk" as const },
  { day: "T", km: 10.0, type: "trail" as const },
  { day: "W", km: 3.2, type: "walk" as const },
  { day: "T", km: 0, type: "walk" as const },
  { day: "F", km: 21.1, type: "run" as const },
  { day: "S", km: 4.3, type: "walk" as const, isToday: true },
  { day: "S", km: 0, type: "walk" as const }
];

const FILTERS: PersonalFilter[] = ["All", "Walks", "Runs", "Trails", "Saved"];

function getSportMeta(sport: PersonalActivityItem["sport"]) {
  if (sport === "walk") {
    return { label: "Walk", color: palette.cyan, Icon: Footprints };
  }
  if (sport === "trail") {
    return { label: "Trail", color: palette.amber, Icon: Mountain };
  }
  return { label: "Run", color: palette.emerald, Icon: Activity };
}

export function ActivityFeedList({
  initialFilter = "All",
  showPersonalSummary = true
}: {
  initialFilter?: PersonalFilter;
  showPersonalSummary?: boolean;
}): React.JSX.Element {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<PersonalFilter>(initialFilter);
  const [period, setPeriod] = useState<SummaryPeriod>("Week");

  const filteredData = useMemo(() => {
    switch (activeFilter) {
      case "Walks":
        return PERSONAL_ACTIVITIES.filter((a) => a.sport === "walk");
      case "Runs":
        return PERSONAL_ACTIVITIES.filter((a) => a.sport === "run");
      case "Trails":
        return PERSONAL_ACTIVITIES.filter((a) => a.sport === "trail");
      case "Saved":
        return PERSONAL_ACTIVITIES.filter((a) => a.isSaved);
      default:
        return PERSONAL_ACTIVITIES;
    }
  }, [activeFilter]);

  const maxBarKm = 22;

  const summaryHeader = (
    <View>
      {showPersonalSummary && (
        <View style={styles.summarySection}>
          <View style={styles.summaryTopRow}>
            <View>
              <Text style={styles.summaryLabel}>
                {period === "Week" ? "THIS WEEK" : "THIS MONTH"}
              </Text>
              <View style={styles.heroKmRow}>
                <Text style={styles.heroKm}>{period === "Week" ? "42.7" : "164.2"}</Text>
                <Text style={styles.heroUnit}>km</Text>
              </View>
            </View>

            <View style={styles.periodSwitch}>
              {(["Week", "Month"] as const).map((p) => (
                <Pressable
                  key={p}
                  onPress={() => setPeriod(p)}
                  style={[styles.periodBtn, period === p && styles.periodBtnActive]}
                >
                  <Text style={[styles.periodText, period === p && styles.periodTextActive]}>
                    {p}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Apple Health-inspired 7-day vertical activity bar chart */}
          <View style={styles.barsRow}>
            {WEEKLY_BARS.map((bar, idx) => {
              const heightPct = bar.km > 0 ? Math.max(16, Math.round((bar.km / maxBarKm) * 100)) : 6;
              const barColor =
                bar.km === 0
                  ? "rgba(148, 163, 184, 0.14)"
                  : bar.type === "walk"
                    ? palette.cyan
                    : bar.type === "trail"
                      ? palette.amber
                      : palette.emerald;
              return (
                <View key={`${bar.day}-${idx}`} style={styles.barCol}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { height: `${heightPct}%`, backgroundColor: barColor }
                      ]}
                    />
                  </View>
                  <Text style={[styles.barDay, bar.isToday && styles.barDayToday]}>{bar.day}</Text>
                </View>
              );
            })}
          </View>

          {/* Clean Hairline Health Metrics */}
          <View style={styles.healthStrip}>
            <View style={styles.healthCell}>
              <Text style={styles.healthLabel}>Steps</Text>
              <Text style={styles.healthValue}>{period === "Week" ? "43,450" : "182,910"}</Text>
            </View>
            <View style={styles.stripDivider} />
            <View style={styles.healthCell}>
              <Text style={styles.healthLabel}>Active Time</Text>
              <Text style={styles.healthValue}>{period === "Week" ? "4h 13m" : "16h 42m"}</Text>
            </View>
            <View style={styles.stripDivider} />
            <View style={styles.healthCell}>
              <Text style={styles.healthLabel}>Sessions</Text>
              <Text style={styles.healthValue}>{period === "Week" ? "6" : "24"}</Text>
            </View>
          </View>
        </View>
      )}

      {/* Minimalist Activity Type Tabs */}
      <View style={styles.filterBar}>
        {FILTERS.map((filter) => {
          const isActive = filter === activeFilter;
          return (
            <Pressable
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={[styles.filterTab, isActive && styles.filterTabActive]}
            >
              <Text style={[styles.filterText, isActive && styles.filterTextActive]}>{filter}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlashList
        data={filteredData}
        estimatedItemSize={290}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={summaryHeader}
        renderItem={({ item }) => {
          const { label, color, Icon } = getSportMeta(item.sport);
          const visibleRoads = item.roads.slice(0, 2);
          const extraCount = Math.max(0, item.roads.length - visibleRoads.length);

          return (
            <View style={styles.entry}>
              <View style={styles.metaRow}>
                <View style={styles.sportIconWrap}>
                  <Icon color={color} size={15} />
                </View>
                <View style={styles.metaTextWrap}>
                  <Text style={styles.sportLabel}>
                    {label} · {item.timestampLabel}
                  </Text>
                  <Text style={styles.cityLabel}>{item.city}</Text>
                </View>
                <Pressable
                  onPress={() =>
                    router.push({ pathname: "/(tabs)/share", params: { slug: item.slug } })
                  }
                  style={styles.shareLink}
                >
                  <Text style={styles.shareLinkText}>Share</Text>
                  <ArrowUpRight color={palette.textSecondary} size={13} />
                </Pressable>
              </View>

              <Text style={styles.title}>{item.title}</Text>

              <View style={styles.metricsRow}>
                <View style={styles.metricBlock}>
                  <Text style={styles.metricLabel}>Distance</Text>
                  <Text style={styles.metricValue}>{formatDistance(item.distanceM)}</Text>
                </View>
                <View style={styles.metricDivider} />
                <View style={styles.metricBlock}>
                  <Text style={styles.metricLabel}>
                    {item.sport === "walk" ? "Steps" : "Pace"}
                  </Text>
                  <Text style={styles.metricValue}>
                    {item.sport === "walk"
                      ? item.steps.toLocaleString()
                      : formatPace(item.avgPaceSecKm, false)}
                  </Text>
                </View>
                <View style={styles.metricDivider} />
                <View style={styles.metricBlock}>
                  <Text style={styles.metricLabel}>Duration</Text>
                  <Text style={styles.metricValue}>{formatDuration(item.durationSec)}</Text>
                </View>
              </View>

              <RouteMiniMap coordinates={item.coordinates} strokeColor={color} height={106} />

              <View style={styles.bottomRow}>
                <View style={styles.roadsInline}>
                  {visibleRoads.map((road) => (
                    <Pressable key={road} onPress={() => router.push("/(tabs)/roads")}>
                      <Text style={styles.roadChipText}>{road}</Text>
                    </Pressable>
                  ))}
                  {extraCount > 0 && (
                    <Pressable onPress={() => router.push("/(tabs)/roads")}>
                      <Text style={styles.roadExtraText}>+{extraCount} more</Text>
                    </Pressable>
                  )}
                </View>

                <Text style={styles.elevInline}>{formatElevation(item.elevationGainM)}</Text>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background
  },
  summarySection: {
    paddingHorizontal: ATECH_SPACING.lg,
    paddingTop: 18,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(148, 163, 184, 0.10)"
  },
  summaryTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start"
  },
  summaryLabel: {
    color: palette.textMuted,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1
  },
  heroKmRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 5,
    marginTop: 2
  },
  heroKm: {
    color: palette.textPrimary,
    fontSize: 36,
    fontWeight: "700",
    letterSpacing: -1,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  heroUnit: {
    color: palette.textSecondary,
    fontSize: 15,
    fontWeight: "500"
  },
  periodSwitch: {
    flexDirection: "row",
    backgroundColor: "rgba(30, 41, 59, 0.75)",
    borderRadius: 8,
    padding: 2
  },
  periodBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6
  },
  periodBtnActive: {
    backgroundColor: palette.background
  },
  periodText: {
    color: palette.textMuted,
    fontSize: 11,
    fontWeight: "600"
  },
  periodTextActive: {
    color: palette.textPrimary
  },
  barsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 68,
    marginTop: 18,
    marginBottom: 18,
    gap: 10
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    height: "100%"
  },
  barTrack: {
    flex: 1,
    width: 10,
    justifyContent: "flex-end",
    backgroundColor: "rgba(30, 41, 59, 0.55)",
    borderRadius: 999,
    overflow: "hidden"
  },
  barFill: {
    width: "100%",
    borderRadius: 999
  },
  barDay: {
    color: palette.textMuted,
    fontSize: 10,
    fontWeight: "600",
    marginTop: 6
  },
  barDayToday: {
    color: palette.textPrimary
  },
  healthStrip: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(148, 163, 184, 0.10)"
  },
  healthCell: {
    flex: 1
  },
  stripDivider: {
    width: 1,
    height: 22,
    backgroundColor: "rgba(148, 163, 184, 0.12)",
    marginHorizontal: 10
  },
  healthLabel: {
    color: palette.textMuted,
    fontSize: 11
  },
  healthValue: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: "700",
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  filterBar: {
    flexDirection: "row",
    gap: 18,
    paddingHorizontal: ATECH_SPACING.lg,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(148, 163, 184, 0.10)"
  },
  filterTab: {
    paddingBottom: 6,
    borderBottomWidth: 2,
    borderBottomColor: "transparent"
  },
  filterTabActive: {
    borderBottomColor: palette.emerald
  },
  filterText: {
    color: palette.textMuted,
    fontSize: 13,
    fontWeight: "600"
  },
  filterTextActive: {
    color: palette.textPrimary
  },
  entry: {
    paddingHorizontal: ATECH_SPACING.lg,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(148, 163, 184, 0.10)"
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  sportIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.14)",
    alignItems: "center",
    justifyContent: "center"
  },
  metaTextWrap: {
    flex: 1
  },
  sportLabel: {
    color: palette.textSecondary,
    fontSize: 12,
    fontWeight: "500"
  },
  cityLabel: {
    color: palette.textMuted,
    fontSize: 11,
    marginTop: 1
  },
  shareLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(30, 41, 59, 0.7)"
  },
  shareLinkText: {
    color: palette.textSecondary,
    fontSize: 11,
    fontWeight: "600"
  },
  title: {
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: -0.2,
    marginTop: 10
  },
  metricsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 12
  },
  metricBlock: {
    flex: 1
  },
  metricDivider: {
    width: 1,
    height: 22,
    backgroundColor: "rgba(148, 163, 184, 0.12)",
    marginHorizontal: 10
  },
  metricLabel: {
    color: palette.textMuted,
    fontSize: 11
  },
  metricValue: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: "700",
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10
  },
  roadsInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 1
  },
  roadChipText: {
    color: palette.textSecondary,
    fontSize: 11,
    fontWeight: "500"
  },
  roadExtraText: {
    color: palette.textMuted,
    fontSize: 11
  },
  elevInline: {
    color: palette.textMuted,
    fontSize: 11,
    fontWeight: "500",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  }
});
