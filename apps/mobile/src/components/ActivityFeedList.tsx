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
import {
  Activity,
  Award,
  ChevronRight,
  Footprints,
  MessageSquare,
  Mountain,
  Share2,
  ThumbsUp
} from "lucide-react-native";
import { RouteMiniMap } from "./RouteMiniMap";
import { useMobileTheme } from "../theme/ThemeContext";

const palette = ATECH_COLORS.dark;

export type PersonalFilter = "All" | "Walks" | "Runs" | "Trails" | "Saved";

export interface PersonalActivityItem {
  id: string;
  slug: string;
  sport: "walk" | "run" | "trail";
  athleteName: string;
  athleteInitials: string;
  timestampLabel: string;
  city: string;
  title: string;
  distanceM: number;
  avgPaceSecKm: number;
  durationSec: number;
  elevationGainM: number;
  steps: number;
  kudosCount: number;
  commentsCount: number;
  achievementLabel?: string;
  roads: string[];
  isSaved: boolean;
  coordinates: [number, number][];
}

export const PERSONAL_ACTIVITIES: PersonalActivityItem[] = [
  {
    id: "act-walk-1",
    slug: "burnham-morning-walk",
    sport: "walk",
    athleteName: "Alex Reyes",
    athleteInitials: "AR",
    timestampLabel: "Today at 7:15 AM",
    city: "Baguio City, Benguet",
    title: "Morning Walk — Burnham Park",
    distanceM: 4320,
    avgPaceSecKm: 645,
    durationSec: 2786,
    elevationGainM: 42,
    steps: 5640,
    kudosCount: 14,
    commentsCount: 2,
    achievementLabel: "Personal Record · Burnham Park Loop",
    roads: ["Burnham Park Loop", "Harrison Rd"],
    isSaved: true,
    coordinates: [
      [120.5949, 16.4106],
      [120.5937, 16.4112],
      [120.5926, 16.4122],
      [120.5923, 16.4133],
      [120.5934, 16.4142],
      [120.5948, 16.4137],
      [120.5955, 16.4123],
      [120.5951, 16.4111]
    ]
  },
  {
    id: "act-run-1",
    slug: "baguio-21k",
    sport: "run",
    athleteName: "Alex Reyes",
    athleteInitials: "AR",
    timestampLabel: "Yesterday at 6:12 AM",
    city: "Baguio City, Benguet",
    title: "Baguio Virtual 21K — Session Rd Loop",
    distanceM: 21120,
    avgPaceSecKm: 324,
    durationSec: 6848,
    elevationGainM: 248,
    steps: 22410,
    kudosCount: 42,
    commentsCount: 8,
    achievementLabel: "3 Achievements · Fastest Session Rd Segment",
    roads: ["Session Rd", "Burnham Loop", "Leonard Wood Rd", "South Drive"],
    isSaved: true,
    coordinates: [
      [120.5964, 16.4136],
      [120.5983, 16.4114],
      [120.5994, 16.4102],
      [120.5949, 16.4106],
      [120.6012, 16.4084],
      [120.6064, 16.4082],
      [120.6114, 16.4122],
      [120.6075, 16.4158],
      [120.6015, 16.4144],
      [120.5975, 16.4135]
    ]
  },
  {
    id: "act-walk-2",
    slug: "session-evening-walk",
    sport: "walk",
    athleteName: "Alex Reyes",
    athleteInitials: "AR",
    timestampLabel: "Dec 24 at 6:40 PM",
    city: "Baguio City, Benguet",
    title: "Evening Recovery Walk — Session Rd",
    distanceM: 3150,
    avgPaceSecKm: 690,
    durationSec: 2173,
    elevationGainM: 64,
    steps: 4120,
    kudosCount: 9,
    commentsCount: 1,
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
    athleteName: "Alex Reyes",
    athleteInitials: "AR",
    timestampLabel: "Dec 23 at 5:45 AM",
    city: "Baguio City, Benguet",
    title: "Pine Ridge Trail 10K — Camp John Hay",
    distanceM: 10040,
    avgPaceSecKm: 338,
    durationSec: 3393,
    elevationGainM: 312,
    steps: 11280,
    kudosCount: 27,
    commentsCount: 4,
    achievementLabel: "Local Legend · Camp John Hay Trail",
    roads: ["Loakan Rd", "Ordonio Dr", "Pine Trail"],
    isSaved: true,
    coordinates: [
      [120.606, 16.396],
      [120.6085, 16.3976],
      [120.611, 16.3988],
      [120.6135, 16.4004],
      [120.616, 16.403],
      [120.6135, 16.4048],
      [120.6105, 16.4042]
    ]
  }
];

const FILTERS: PersonalFilter[] = ["All", "Walks", "Runs", "Trails", "Saved"];

function getSportMeta(sport: PersonalActivityItem["sport"]) {
  if (sport === "walk") return { color: palette.cyan, Icon: Footprints };
  if (sport === "trail") return { color: palette.amber, Icon: Mountain };
  return { color: palette.emerald, Icon: Activity };
}

export function ActivityFeedList({
  initialFilter = "All",
  showPersonalSummary = true
}: {
  initialFilter?: PersonalFilter;
  showPersonalSummary?: boolean;
}): React.JSX.Element {
  const router = useRouter();
  const { mode, isDark, palette: theme, cardBg, gutterBg, hairline, chipBg } = useMobileTheme();
  const [activeFilter, setActiveFilter] = useState<PersonalFilter>(initialFilter);
  const [kudosGiven, setKudosGiven] = useState<Record<string, boolean>>({});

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

  const toggleKudos = (id: string) => {
    setKudosGiven((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const listHeader = (
    <View>
      {showPersonalSummary && (
        <Pressable
          onPress={() => router.push("/profile")}
          style={[
            styles.snapshotCard,
            { backgroundColor: cardBg, borderBottomColor: gutterBg }
          ]}
        >
          <View style={styles.snapshotHeader}>
            <Text style={[styles.snapshotTitle, { color: theme.textPrimary }]}>
              Your Weekly Snapshot
            </Text>
            <View style={styles.seeMoreRow}>
              <Text style={[styles.seeMoreText, { color: theme.emerald }]}>Progress</Text>
              <ChevronRight color={theme.emerald} size={14} />
            </View>
          </View>

          <View style={styles.snapshotMetrics}>
            <View style={styles.snapCol}>
              <Text style={[styles.snapLabel, { color: theme.textMuted }]}>Activities</Text>
              <Text style={[styles.snapValue, { color: theme.textPrimary }]}>6</Text>
            </View>
            <View style={styles.snapCol}>
              <Text style={[styles.snapLabel, { color: theme.textMuted }]}>Time</Text>
              <Text style={[styles.snapValue, { color: theme.textPrimary }]}>4h 13m</Text>
            </View>
            <View style={styles.snapCol}>
              <Text style={[styles.snapLabel, { color: theme.textMuted }]}>Distance</Text>
              <Text style={[styles.snapValue, { color: theme.textPrimary }]}>42.7 km</Text>
            </View>
          </View>

          <View style={[styles.goalBarTrack, { backgroundColor: hairline }]}>
            <View style={[styles.goalBarFill, { width: "85%", backgroundColor: theme.emerald }]} />
          </View>
          <Text style={[styles.goalCaption, { color: theme.textMuted }]}>
            42.7 / 50 km weekly goal · 43,450 steps
          </Text>
        </Pressable>
      )}

      {/* Strava Sport Filter Bar */}
      <View
        style={[
          styles.filterBar,
          { backgroundColor: cardBg, borderBottomColor: gutterBg }
        ]}
      >
        {FILTERS.map((filter) => {
          const active = filter === activeFilter;
          return (
            <Pressable
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={[
                styles.filterPill,
                {
                  backgroundColor: active ? theme.emerald : chipBg,
                  borderWidth: 1,
                  borderColor: active ? theme.emerald : hairline
                }
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: active ? (isDark ? "#0F172A" : "#FFFFFF") : theme.textSecondary },
                  active && { fontWeight: "700" }
                ]}
              >
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: gutterBg }]}>
      <FlashList
        data={filteredData}
        extraData={{ mode, kudosGiven }}
        estimatedItemSize={365}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={listHeader}
        renderItem={({ item }) => {
          const { color, Icon } = getSportMeta(item.sport);
          const liked = Boolean(kudosGiven[item.id]);
          const kudosTotal = item.kudosCount + (liked ? 1 : 0);

          return (
            <View style={[styles.stravaCard, { backgroundColor: cardBg }]}>
              {/* Clickable top section opens Activity Detail */}
              <Pressable
                onPress={() =>
                  router.push({ pathname: "/activity/[slug]", params: { slug: item.slug } })
                }
                style={styles.cardBody}
              >
                {/* Strava Author Header */}
                <View style={styles.authorRow}>
                  <View style={[styles.avatar, { backgroundColor: chipBg, borderColor: hairline }]}>
                    <Text style={[styles.avatarText, { color: theme.emerald }]}>
                      {item.athleteInitials}
                    </Text>
                  </View>
                  <View style={styles.authorMeta}>
                    <Text style={[styles.authorName, { color: theme.textPrimary }]}>
                      {item.athleteName}
                    </Text>
                    <View style={styles.subMetaRow}>
                      <Icon color={color} size={12} />
                      <Text style={[styles.timestamp, { color: theme.textMuted }]}>
                        {item.timestampLabel} · {item.city}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Bold Activity Title */}
                <Text style={[styles.activityTitle, { color: theme.textPrimary }]}>
                  {item.title}
                </Text>

                {/* Strava 3-Column Metrics */}
                <View style={styles.statsRow}>
                  <View style={styles.statCol}>
                    <Text style={[styles.statLabel, { color: theme.textMuted }]}>Distance</Text>
                    <Text style={[styles.statValue, { color: theme.textPrimary }]}>
                      {formatDistance(item.distanceM)}
                    </Text>
                  </View>
                  <View style={styles.statCol}>
                    <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                      {item.sport === "walk" ? "Steps" : "Pace"}
                    </Text>
                    <Text style={[styles.statValue, { color: theme.textPrimary }]}>
                      {item.sport === "walk"
                        ? item.steps.toLocaleString()
                        : formatPace(item.avgPaceSecKm)}
                    </Text>
                  </View>
                  <View style={styles.statCol}>
                    <Text style={[styles.statLabel, { color: theme.textMuted }]}>Time</Text>
                    <Text style={[styles.statValue, { color: theme.textPrimary }]}>
                      {formatDuration(item.durationSec)}
                    </Text>
                  </View>
                </View>

                {/* Strava Achievement Strip */}
                {item.achievementLabel && (
                  <View style={styles.achievementRow}>
                    <Award color={theme.amber} size={14} />
                    <Text style={[styles.achievementText, { color: theme.textSecondary }]}>
                      {item.achievementLabel}
                    </Text>
                  </View>
                )}
              </Pressable>

              {/* Edge-to-Edge Strava Route Map */}
              <Pressable
                onPress={() =>
                  router.push({ pathname: "/activity/[slug]", params: { slug: item.slug } })
                }
              >
                <RouteMiniMap
                  coordinates={item.coordinates}
                  strokeColor={color}
                  height={164}
                  fullBleed={true}
                  roadBadge={`${item.roads[0] ?? item.city} · ${formatElevation(item.elevationGainM)}`}
                />
              </Pressable>

              {/* Strava Kudos Summary */}
              <View style={styles.kudosSummaryRow}>
                <View style={styles.miniAvatars}>
                  <View
                    style={[
                      styles.miniDot,
                      { backgroundColor: theme.emerald, borderColor: cardBg }
                    ]}
                  />
                  <View
                    style={[
                      styles.miniDot,
                      { backgroundColor: theme.cyan, borderColor: cardBg, marginLeft: -6 }
                    ]}
                  />
                  <View
                    style={[
                      styles.miniDot,
                      { backgroundColor: theme.amber, borderColor: cardBg, marginLeft: -6 }
                    ]}
                  />
                </View>
                <Text style={[styles.kudosSummaryText, { color: theme.textMuted }]}>
                  {kudosTotal} kudos · {item.commentsCount} comments
                </Text>
              </View>

              {/* Strava 3-Action Footer Bar */}
              <View style={[styles.actionBar, { borderTopColor: hairline }]}>
                <Pressable onPress={() => toggleKudos(item.id)} style={styles.actionBtn}>
                  <ThumbsUp
                    color={liked ? theme.emerald : theme.textSecondary}
                    fill={liked ? theme.emerald : "transparent"}
                    size={17}
                  />
                  <Text
                    style={[
                      styles.actionLabel,
                      { color: liked ? theme.emerald : theme.textSecondary }
                    ]}
                  >
                    Kudos
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() =>
                    router.push({ pathname: "/activity/[slug]", params: { slug: item.slug } })
                  }
                  style={styles.actionBtn}
                >
                  <MessageSquare color={theme.textSecondary} size={17} />
                  <Text style={[styles.actionLabel, { color: theme.textSecondary }]}>Comment</Text>
                </Pressable>

                <Pressable
                  onPress={() =>
                    router.push({ pathname: "/(tabs)/share", params: { slug: item.slug } })
                  }
                  style={styles.actionBtn}
                >
                  <Share2 color={theme.textSecondary} size={17} />
                  <Text style={[styles.actionLabel, { color: theme.textSecondary }]}>Share</Text>
                </Pressable>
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
    backgroundColor: "#090E1A"
  },
  snapshotCard: {
    backgroundColor: palette.background,
    paddingHorizontal: ATECH_SPACING.lg,
    paddingTop: 16,
    paddingBottom: 14,
    borderBottomWidth: 8,
    borderBottomColor: "#090E1A"
  },
  snapshotHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12
  },
  snapshotTitle: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: "700"
  },
  seeMoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2
  },
  seeMoreText: {
    color: palette.emerald,
    fontSize: 12,
    fontWeight: "600"
  },
  snapshotMetrics: {
    flexDirection: "row",
    marginBottom: 12
  },
  snapCol: {
    flex: 1
  },
  snapLabel: {
    color: palette.textMuted,
    fontSize: 11
  },
  snapValue: {
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  goalBarTrack: {
    height: 4,
    borderRadius: 999,
    backgroundColor: "rgba(148, 163, 184, 0.14)",
    overflow: "hidden"
  },
  goalBarFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: palette.emerald
  },
  goalCaption: {
    color: palette.textMuted,
    fontSize: 11,
    marginTop: 6
  },
  filterBar: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: palette.background,
    paddingHorizontal: ATECH_SPACING.lg,
    paddingVertical: 10,
    borderBottomWidth: 8,
    borderBottomColor: "#090E1A"
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(30, 41, 59, 0.65)"
  },
  filterPillActive: {
    backgroundColor: palette.emerald
  },
  filterText: {
    color: palette.textSecondary,
    fontSize: 12,
    fontWeight: "600"
  },
  filterTextActive: {
    color: palette.background,
    fontWeight: "700"
  },
  stravaCard: {
    backgroundColor: palette.background,
    marginBottom: 8
  },
  cardBody: {
    paddingHorizontal: ATECH_SPACING.lg,
    paddingTop: 16,
    paddingBottom: 14
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.2)",
    alignItems: "center",
    justifyContent: "center"
  },
  avatarText: {
    color: palette.emerald,
    fontSize: 13,
    fontWeight: "700"
  },
  authorMeta: {
    flex: 1
  },
  authorName: {
    color: palette.textPrimary,
    fontSize: 14,
    fontWeight: "700"
  },
  subMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2
  },
  timestamp: {
    color: palette.textMuted,
    fontSize: 11
  },
  activityTitle: {
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
    marginTop: 12
  },
  statsRow: {
    flexDirection: "row",
    marginTop: 12
  },
  statCol: {
    flex: 1
  },
  statLabel: {
    color: palette.textMuted,
    fontSize: 11
  },
  statValue: {
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: "700",
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  achievementRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12
  },
  achievementText: {
    color: palette.textSecondary,
    fontSize: 12,
    fontWeight: "500"
  },
  kudosSummaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: ATECH_SPACING.lg,
    paddingVertical: 10
  },
  miniAvatars: {
    flexDirection: "row",
    alignItems: "center"
  },
  miniDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: palette.background
  },
  kudosSummaryText: {
    color: palette.textMuted,
    fontSize: 12
  },
  actionBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "rgba(148, 163, 184, 0.10)"
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12
  },
  actionLabel: {
    color: palette.textSecondary,
    fontSize: 12,
    fontWeight: "600"
  }
});
