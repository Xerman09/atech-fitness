import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import {
  ATECH_COLORS,
  ATECH_RADII,
  ATECH_SPACING,
  ATECH_TYPOGRAPHY,
  formatDistance,
  formatDuration,
  formatPace
} from "@atech/shared";
import { Globe, Heart, MessageSquare, Route } from "lucide-react-native";
import { RouteMiniMap } from "./RouteMiniMap";

const palette = ATECH_COLORS.dark;

export type FeedFilter = "All" | "21K" | "By Road" | "Saved";

export interface ActivityFeedItem {
  id: string;
  slug: string;
  runnerInitials: string;
  runnerName: string;
  timestampLabel: string;
  city: string;
  title: string;
  distanceM: number;
  avgPaceSecKm: number;
  durationSec: number;
  roads: string[];
  kudosCount: number;
  commentsCount: number;
  isSaved: boolean;
  coordinates: [number, number][];
}

export const SAMPLE_FEED_ACTIVITIES: ActivityFeedItem[] = [
  {
    id: "act-1",
    slug: "baguio-21k",
    runnerInitials: "AR",
    runnerName: "Alex Reyes",
    timestampLabel: "Today 6:12 AM",
    city: "Baguio City",
    title: "Baguio Virtual 21K — Session Rd Loop",
    distanceM: 21120,
    avgPaceSecKm: 324,
    durationSec: 6848,
    roads: ["Session Rd", "Burnham Loop", "Leonard Wood Rd", "South Drive", "Outlook Dr"],
    kudosCount: 42,
    commentsCount: 8,
    isSaved: true,
    coordinates: [
      [120.594, 16.41],
      [120.596, 16.4125],
      [120.599, 16.4148],
      [120.604, 16.4132],
      [120.609, 16.4158]
    ]
  },
  {
    id: "act-2",
    slug: "tempo-10k-cjj",
    runnerInitials: "AR",
    runnerName: "Alex Reyes",
    timestampLabel: "Dec 23 • 5:45 AM",
    city: "Baguio City",
    title: "Tempo 10K — Camp John Hay Trail",
    distanceM: 10040,
    avgPaceSecKm: 308,
    durationSec: 3092,
    roads: ["Loakan Rd", "Ordonio Dr", "Pine Trail"],
    kudosCount: 27,
    commentsCount: 4,
    isSaved: false,
    coordinates: [
      [120.606, 16.396],
      [120.609, 16.398],
      [120.613, 16.4],
      [120.616, 16.403]
    ]
  }
];

const FILTERS: FeedFilter[] = ["All", "21K", "By Road", "Saved"];

export function ActivityFeedList({
  initialFilter = "All"
}: {
  initialFilter?: FeedFilter;
}): React.JSX.Element {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<FeedFilter>(initialFilter);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  const filteredData = useMemo(() => {
    switch (activeFilter) {
      case "21K":
        return SAMPLE_FEED_ACTIVITIES.filter((a) => a.distanceM >= 20000);
      case "Saved":
        return SAMPLE_FEED_ACTIVITIES.filter((a) => a.isSaved);
      case "By Road":
        return [...SAMPLE_FEED_ACTIVITIES].sort((a, b) => b.roads.length - a.roads.length);
      default:
        return SAMPLE_FEED_ACTIVITIES;
    }
  }, [activeFilter]);

  const toggleKudos = (id: string) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {FILTERS.map((filter) => {
          const isActive = filter === activeFilter;
          return (
            <Pressable
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={[styles.filterPill, isActive && styles.filterPillActive]}
            >
              <Text style={[styles.filterText, isActive && styles.filterTextActive]}>{filter}</Text>
            </Pressable>
          );
        })}
      </View>

      <FlashList
        data={filteredData}
        estimatedItemSize={330}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const liked = Boolean(likedIds[item.id]);
          const kudosTotal = item.kudosCount + (liked ? 1 : 0);
          const visibleRoads = item.roads.slice(0, 2);
          const extraCount = Math.max(0, item.roads.length - visibleRoads.length);

          return (
            <View style={styles.card}>
              <View style={styles.headerRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{item.runnerInitials}</Text>
                </View>
                <View style={styles.headerMeta}>
                  <Text style={styles.runnerName}>{item.runnerName}</Text>
                  <Text style={styles.timestamp}>
                    {item.timestampLabel} • {item.city}
                  </Text>
                </View>
              </View>

              <Text style={styles.title}>{item.title}</Text>

              <View style={styles.statsBar}>
                <View>
                  <Text style={styles.statLabel}>Distance</Text>
                  <Text style={styles.statValue}>{formatDistance(item.distanceM)}</Text>
                </View>
                <View>
                  <Text style={styles.statLabel}>Pace</Text>
                  <Text style={styles.statValue}>{formatPace(item.avgPaceSecKm)}</Text>
                </View>
                <View>
                  <Text style={styles.statLabel}>Time</Text>
                  <Text style={styles.statValue}>{formatDuration(item.durationSec)}</Text>
                </View>
              </View>

              <RouteMiniMap coordinates={item.coordinates} />

              <View style={styles.roadTagsRow}>
                {visibleRoads.map((road) => (
                  <Pressable
                    key={road}
                    onPress={() => router.push("/(tabs)/roads")}
                    style={styles.roadTag}
                  >
                    <Route color={palette.cyan} size={12} />
                    <Text style={styles.roadTagText}>{road}</Text>
                  </Pressable>
                ))}
                {extraCount > 0 && (
                  <Pressable onPress={() => router.push("/(tabs)/roads")} style={styles.roadTag}>
                    <Text style={styles.roadTagText}>+{extraCount}</Text>
                  </Pressable>
                )}
              </View>

              <View style={styles.footerRow}>
                <View style={styles.socialCounts}>
                  <Pressable onPress={() => toggleKudos(item.id)} style={styles.socialBtn}>
                    <Heart
                      color={liked ? palette.rose : palette.textSecondary}
                      fill={liked ? palette.rose : "transparent"}
                      size={16}
                    />
                    <Text style={styles.socialText}>{kudosTotal} Kudos</Text>
                  </Pressable>
                  <View style={styles.socialBtn}>
                    <MessageSquare color={palette.textSecondary} size={16} />
                    <Text style={styles.socialText}>{item.commentsCount} Comments</Text>
                  </View>
                </View>

                <Pressable
                  onPress={() =>
                    router.push({ pathname: "/(tabs)/share", params: { slug: item.slug } })
                  }
                  style={styles.shareWebBtn}
                >
                  <Globe color={palette.background} size={14} />
                  <Text style={styles.shareWebText}>SHARE WEB</Text>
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
    backgroundColor: palette.background
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: ATECH_SPACING.md,
    paddingTop: ATECH_SPACING.sm,
    paddingBottom: ATECH_SPACING.xs
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: ATECH_RADII.pill,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border
  },
  filterPillActive: {
    backgroundColor: palette.emerald,
    borderColor: palette.emerald
  },
  filterText: {
    color: palette.textSecondary,
    fontSize: 12,
    fontWeight: "700"
  },
  filterTextActive: {
    color: palette.background
  },
  listContent: {
    paddingHorizontal: ATECH_SPACING.md,
    paddingVertical: ATECH_SPACING.sm
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: ATECH_RADII.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: ATECH_SPACING.md,
    marginBottom: ATECH_SPACING.md
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.emeraldDark,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 13
  },
  headerMeta: {
    flex: 1
  },
  runnerName: {
    color: palette.textPrimary,
    fontWeight: "700",
    fontSize: 14
  },
  timestamp: {
    color: palette.textMuted,
    fontSize: 11,
    marginTop: 2
  },
  title: {
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: "700",
    marginTop: 12
  },
  statsBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    marginBottom: 12
  },
  statLabel: {
    color: palette.textMuted,
    fontSize: 11
  },
  statValue: {
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  roadTagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10
  },
  roadTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: ATECH_RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4
  },
  roadTagText: {
    color: palette.cyan,
    fontSize: 11,
    fontWeight: "600"
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: palette.border
  },
  socialCounts: {
    flexDirection: "row",
    gap: 14
  },
  socialBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5
  },
  socialText: {
    color: palette.textSecondary,
    fontSize: 12,
    fontWeight: "600"
  },
  shareWebBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: palette.emerald,
    borderRadius: ATECH_RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  shareWebText: {
    color: palette.background,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.6
  }
});
