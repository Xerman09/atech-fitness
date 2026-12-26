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
  formatPace
} from "@atech/shared";
import { ArrowUpRight, Heart, MessageSquare } from "lucide-react-native";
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
    timestampLabel: "Today, 6:12 AM",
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
      [120.609, 16.4158],
      [120.611, 16.412],
      [120.602, 16.409]
    ]
  },
  {
    id: "act-2",
    slug: "tempo-10k-cjj",
    runnerInitials: "AR",
    runnerName: "Alex Reyes",
    timestampLabel: "Dec 23, 5:45 AM",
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
      [120.616, 16.403],
      [120.612, 16.405]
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

      <FlashList
        data={filteredData}
        estimatedItemSize={320}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const liked = Boolean(likedIds[item.id]);
          const kudosTotal = item.kudosCount + (liked ? 1 : 0);
          const visibleRoads = item.roads.slice(0, 2);
          const extraCount = Math.max(0, item.roads.length - visibleRoads.length);

          return (
            <View style={styles.entry}>
              <View style={styles.metaRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{item.runnerInitials}</Text>
                </View>
                <View style={styles.metaTextWrap}>
                  <Text style={styles.runnerName}>{item.runnerName}</Text>
                  <Text style={styles.timestamp}>
                    {item.timestampLabel} · {item.city}
                  </Text>
                </View>
                <Pressable
                  onPress={() =>
                    router.push({ pathname: "/(tabs)/share", params: { slug: item.slug } })
                  }
                  style={styles.shareLink}
                >
                  <Text style={styles.shareLinkText}>Share</Text>
                  <ArrowUpRight color={palette.emerald} size={14} />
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
                  <Text style={styles.metricLabel}>Pace</Text>
                  <Text style={styles.metricValue}>{formatPace(item.avgPaceSecKm)}</Text>
                </View>
                <View style={styles.metricDivider} />
                <View style={styles.metricBlock}>
                  <Text style={styles.metricLabel}>Time</Text>
                  <Text style={styles.metricValue}>{formatDuration(item.durationSec)}</Text>
                </View>
              </View>

              <RouteMiniMap coordinates={item.coordinates} height={116} />

              <View style={styles.bottomRow}>
                <View style={styles.roadsInline}>
                  {visibleRoads.map((road) => (
                    <Pressable key={road} onPress={() => router.push("/(tabs)/roads")}>
                      <Text style={styles.roadChipText}>{road}</Text>
                    </Pressable>
                  ))}
                  {extraCount > 0 && (
                    <Pressable onPress={() => router.push("/(tabs)/roads")}>
                      <Text style={styles.roadExtraText}>+{extraCount} roads</Text>
                    </Pressable>
                  )}
                </View>

                <View style={styles.socialRow}>
                  <Pressable onPress={() => toggleKudos(item.id)} style={styles.socialBtn}>
                    <Heart
                      color={liked ? palette.rose : palette.textMuted}
                      fill={liked ? palette.rose : "transparent"}
                      size={15}
                    />
                    <Text style={styles.socialCount}>{kudosTotal}</Text>
                  </Pressable>
                  <View style={styles.socialBtn}>
                    <MessageSquare color={palette.textMuted} size={15} />
                    <Text style={styles.socialCount}>{item.commentsCount}</Text>
                  </View>
                </View>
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
  filterBar: {
    flexDirection: "row",
    gap: 20,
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
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(148, 163, 184, 0.10)"
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
    alignItems: "center",
    justifyContent: "center"
  },
  avatarText: {
    color: palette.emerald,
    fontWeight: "700",
    fontSize: 11
  },
  metaTextWrap: {
    flex: 1
  },
  runnerName: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: "600"
  },
  timestamp: {
    color: palette.textMuted,
    fontSize: 11,
    marginTop: 1
  },
  shareLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: "rgba(16, 185, 129, 0.10)"
  },
  shareLinkText: {
    color: palette.emerald,
    fontSize: 11,
    fontWeight: "600"
  },
  title: {
    color: palette.textPrimary,
    fontSize: 17,
    fontWeight: "600",
    letterSpacing: -0.2,
    marginTop: 12
  },
  metricsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    marginBottom: 14
  },
  metricBlock: {
    flex: 1
  },
  metricDivider: {
    width: 1,
    height: 24,
    backgroundColor: "rgba(148, 163, 184, 0.14)",
    marginHorizontal: 12
  },
  metricLabel: {
    color: palette.textMuted,
    fontSize: 11
  },
  metricValue: {
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: "700",
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12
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
  socialRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14
  },
  socialBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  },
  socialCount: {
    color: palette.textSecondary,
    fontSize: 12,
    fontWeight: "500",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  }
});
