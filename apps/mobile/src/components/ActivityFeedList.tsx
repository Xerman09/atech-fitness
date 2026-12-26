import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import {
  ATECH_TYPOGRAPHY,
  formatDistance,
  formatDuration,
  formatPace
} from "@atech/shared";
import {
  Activity,
  Award,
  ChevronRight,
  Cloud,
  Flame,
  Footprints,
  HardDrive,
  MessageSquare,
  Mountain,
  Play,
  Share2,
  Target,
  ThumbsUp,
  Zap
} from "lucide-react-native";
import { RouteMiniMap } from "./RouteMiniMap";
import {
  calculateActivityXp,
  useLocalData,
  type LocalActivityItem
} from "../store/LocalDataContext";
import { useMobileTheme } from "../theme/ThemeContext";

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

function getSportIcon(sport: PersonalActivityItem["sport"]) {
  if (sport === "walk") return Footprints;
  if (sport === "trail") return Mountain;
  return Activity;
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
  const {
    profile,
    profileInitials,
    goals,
    activities,
    cloudAccount,
    unsyncedCount,
    weeklyDistanceM,
    weeklyDurationSec,
    weeklyActivitiesCount,
    todaySteps,
    weeklyDistanceProgressPct,
    weeklySpark,
    gamification
  } = useLocalData();
  const [activeFilter, setActiveFilter] = useState<PersonalFilter>(initialFilter);
  const [kudosGiven, setKudosGiven] = useState<Record<string, boolean>>({});

  const routeColor = isDark ? theme.emerald : "#059669";

  const filteredData: LocalActivityItem[] = useMemo(() => {
    switch (activeFilter) {
      case "Walks":
        return activities.filter((a) => a.sport === "walk");
      case "Runs":
        return activities.filter((a) => a.sport === "run");
      case "Trails":
        return activities.filter((a) => a.sport === "trail");
      case "Saved":
        return activities.filter((a) => a.isSaved);
      default:
        return activities;
    }
  }, [activeFilter, activities]);

  const toggleKudos = (id: string) => {
    setKudosGiven((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const listHeader = (
    <View>
      {showPersonalSummary && (
        <View style={[styles.profileHero, { backgroundColor: cardBg, borderBottomColor: hairline }]}>
          {/* Local Athlete Identity (No login required) */}
          <View style={styles.heroIdentityRow}>
            <Pressable
              onPress={() => router.push("/profile")}
              style={styles.heroIdentityPress}
            >
              <View style={[styles.heroAvatar, { backgroundColor: chipBg, borderColor: hairline }]}>
                <Text style={[styles.heroAvatarText, { color: theme.textPrimary }]}>
                  {profileInitials}
                </Text>
              </View>
              <View style={styles.heroIdentityMeta}>
                <View style={styles.heroNameRow}>
                  <Text style={[styles.heroName, { color: theme.textPrimary }]}>
                    {profile.displayName}
                  </Text>
                  <View style={[styles.levelBadge, { backgroundColor: chipBg, borderColor: hairline }]}>
                    <Text style={[styles.levelBadgeText, { color: routeColor }]}>
                      LVL {gamification.level}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.heroSub, { color: theme.textMuted }]}>
                  {gamification.rankTitle} ·{" "}
                  {cloudAccount ? cloudAccount.email : "Stored on this device"}
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => router.push("/sync")}
              style={[
                styles.syncChip,
                {
                  backgroundColor: chipBg,
                  borderColor: cloudAccount ? routeColor : hairline
                }
              ]}
              accessibilityLabel={cloudAccount ? "Cloud Sync Status" : "Back up and sync online"}
            >
              {cloudAccount ? (
                <Cloud color={routeColor} size={13} strokeWidth={2} />
              ) : (
                <HardDrive color={theme.textSecondary} size={13} strokeWidth={1.8} />
              )}
              <Text
                style={[
                  styles.syncChipText,
                  { color: cloudAccount ? routeColor : theme.textPrimary }
                ]}
              >
                {cloudAccount ? "Synced" : "Sync"}
              </Text>
            </Pressable>
          </View>

          {/* Personal 3-Column Metrics */}
          <View
            style={[
              styles.heroStatsRow,
              { borderTopColor: hairline, borderBottomColor: hairline }
            ]}
          >
            <View style={styles.statCol}>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>THIS WEEK</Text>
              <Text style={[styles.heroStatValue, { color: theme.textPrimary }]}>
                {formatDistance(weeklyDistanceM)}
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: hairline }]} />
            <View style={styles.statCol}>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>STEPS TODAY</Text>
              <Text style={[styles.heroStatValue, { color: theme.textPrimary }]}>
                {todaySteps.toLocaleString()}
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: hairline }]} />
            <View style={styles.statCol}>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>ACTIVITIES</Text>
              <Text style={[styles.heroStatValue, { color: theme.textPrimary }]}>
                {weeklyActivitiesCount} / {goals.weeklyActivities}
              </Text>
            </View>
          </View>

          {/* Gamification Strip: Streak, XP & Badges */}
          <Pressable
            onPress={() => router.push("/achievements")}
            style={[styles.gamifyStrip, { borderBottomColor: hairline }]}
            accessibilityLabel="View achievements, XP, and quests"
          >
            <View style={styles.gamifyPillGroup}>
              <View style={styles.gamifyStat}>
                <Flame color={isDark ? theme.amber : "#D97706"} size={13} strokeWidth={2} />
                <Text style={[styles.gamifyStatText, { color: theme.textPrimary }]}>
                  {gamification.streakDays}d
                </Text>
              </View>
              <View style={[styles.gamifyDot, { backgroundColor: hairline }]} />
              <View style={styles.gamifyStat}>
                <Zap color={routeColor} size={13} strokeWidth={2} />
                <Text style={[styles.gamifyStatText, { color: theme.textPrimary }]}>
                  {gamification.totalXp.toLocaleString()} XP
                </Text>
              </View>
              <View style={[styles.gamifyDot, { backgroundColor: hairline }]} />
              <View style={styles.gamifyStat}>
                <Award color={theme.textSecondary} size={13} strokeWidth={1.9} />
                <Text style={[styles.gamifyStatText, { color: theme.textSecondary }]}>
                  {gamification.unlockedBadgesCount}/{gamification.badges.length}
                </Text>
              </View>
            </View>
            <View style={styles.gamifyRight}>
              <Text style={[styles.gamifyLink, { color: routeColor }]}>Quests</Text>
              <ChevronRight color={routeColor} size={13} />
            </View>
          </Pressable>

          {/* Compact User Goal Strip */}
          <Pressable
            onPress={() => router.push("/goals")}
            style={[styles.goalStrip, { borderBottomColor: hairline }]}
            accessibilityLabel="Set personal goals"
          >
            <View style={styles.goalStripTop}>
              <View style={styles.goalTitleRow}>
                <Target color={routeColor} size={13} strokeWidth={2} />
                <Text style={[styles.goalSummaryText, { color: theme.textSecondary }]}>
                  Goal{" "}
                  <Text style={{ color: theme.textPrimary, fontWeight: "600" }}>
                    {(weeklyDistanceM / 1000).toFixed(1)} / {goals.weeklyDistanceKm} km
                  </Text>
                  {" · "}
                  {goals.dailySteps.toLocaleString()} steps/day
                </Text>
              </View>
              <Text style={[styles.goalEditLink, { color: routeColor }]}>Set Goal</Text>
            </View>
            <View style={[styles.goalBarTrack, { backgroundColor: hairline }]}>
              <View
                style={[
                  styles.goalBarFill,
                  { width: `${Math.max(weeklyDistanceProgressPct, 2)}%`, backgroundColor: routeColor }
                ]}
              />
            </View>
          </Pressable>

          {/* Weekly Rhythm Sparkline */}
          <Pressable onPress={() => router.push("/profile")} style={styles.heroSparkRow}>
            <View>
              <Text style={[styles.weekKicker, { color: theme.textMuted }]}>WEEKLY RHYTHM</Text>
              <Text style={[styles.weekSubMeta, { color: theme.textSecondary }]}>
                {weeklyDurationSec > 0 ? `${formatDuration(weeklyDurationSec)} active` : "Ready to move"}{" "}
                ·{" "}
                {cloudAccount
                  ? "Cloud backup on"
                  : unsyncedCount > 0
                    ? `${unsyncedCount} local`
                    : "Local storage"}
              </Text>
            </View>
            <View style={styles.sparkRightRow}>
              <View style={styles.sparkBars}>
                {weeklySpark.map((d, i) => (
                  <View key={`${d.day}-${i}`} style={styles.sparkCol}>
                    <View style={styles.sparkTrack}>
                      <View
                        style={[
                          styles.sparkFill,
                          {
                            height: d.pct > 0 ? Math.max(4, Math.round((d.pct / 100) * 24)) : 3,
                            backgroundColor: d.pct > 0 ? routeColor : hairline
                          }
                        ]}
                      />
                    </View>
                    <Text style={[styles.sparkDay, { color: theme.textMuted }]}>{d.day}</Text>
                  </View>
                ))}
              </View>
              <ChevronRight color={theme.textMuted} size={14} />
            </View>
          </Pressable>
        </View>
      )}

      {/* Feed Filter Header */}
      <View style={[styles.headerContainer, { backgroundColor: cardBg, borderBottomColor: hairline }]}>
        {showPersonalSummary && (
          <Text style={[styles.feedSectionLabel, { color: theme.textMuted }]}>
            RECENT ACTIVITIES
          </Text>
        )}
        <View style={styles.filterTabs}>
          {FILTERS.map((filter) => {
            const active = filter === activeFilter;
            return (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[
                  styles.filterTab,
                  active && { borderBottomColor: theme.textPrimary, borderBottomWidth: 2 }
                ]}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    { color: active ? theme.textPrimary : theme.textMuted },
                    active && { fontWeight: "600" }
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );

  const emptyState = (
    <View style={[styles.emptyCard, { backgroundColor: cardBg, borderColor: hairline }]}>
      <View style={[styles.emptyIconWrap, { backgroundColor: chipBg }]}>
        <Footprints color={routeColor} size={22} strokeWidth={1.8} />
      </View>
      <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
        {activities.length === 0
          ? "No activities recorded yet"
          : `No ${activeFilter.toLowerCase()} yet`}
      </Text>
      <Text style={[styles.emptySub, { color: theme.textMuted }]}>
        {activities.length === 0
          ? "Your walks, runs, and trails are saved privately on this device. No account needed until you choose to sync online."
          : "Record a new session to see it logged here automatically."}
      </Text>
      <Pressable
        onPress={() => router.push("/(tabs)/map")}
        style={[styles.emptyPrimaryBtn, { backgroundColor: routeColor }]}
      >
        <Play color="#FFFFFF" size={14} fill="#FFFFFF" />
        <Text style={styles.emptyPrimaryText}>Record First Activity</Text>
      </Pressable>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: gutterBg }]}>
      <FlashList
        data={filteredData}
        extraData={{ mode, kudosGiven, activitiesLength: activities.length }}
        estimatedItemSize={368}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={emptyState}
        renderItem={({ item }) => {
          const Icon = getSportIcon(item.sport);
          const liked = Boolean(kudosGiven[item.id]);
          const kudosTotal = item.kudosCount + (liked ? 1 : 0);

          return (
            <View style={[styles.card, { backgroundColor: cardBg }]}>
              <Pressable
                onPress={() =>
                  router.push({ pathname: "/activity/[slug]", params: { slug: item.slug } })
                }
                style={styles.cardBody}
              >
                {/* Author Header */}
                <View style={styles.authorRow}>
                  <View
                    style={[
                      styles.avatar,
                      { backgroundColor: chipBg, borderColor: hairline }
                    ]}
                  >
                    <Text style={[styles.avatarText, { color: theme.textPrimary }]}>
                      {item.athleteInitials}
                    </Text>
                  </View>
                  <View style={styles.authorMeta}>
                    <Text style={[styles.authorName, { color: theme.textPrimary }]}>
                      {item.athleteName}
                    </Text>
                    <View style={styles.subMetaRow}>
                      <Icon color={theme.textMuted} size={12} strokeWidth={1.8} />
                      <Text style={[styles.timestamp, { color: theme.textMuted }]}>
                        {item.timestampLabel} · {item.city}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.cardTagGroup}>
                    <View style={[styles.statusTag, { backgroundColor: chipBg }]}>
                      <Text style={[styles.statusTagText, { color: routeColor }]}>
                        +{calculateActivityXp(item)} XP
                      </Text>
                    </View>
                    <View style={[styles.statusTag, { backgroundColor: chipBg }]}>
                      <Text
                        style={[
                          styles.statusTagText,
                          { color: item.syncStatus === "synced" ? routeColor : theme.textMuted }
                        ]}
                      >
                        {item.syncStatus === "synced" ? "Synced" : "Local"}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Editorial Activity Title */}
                <Text style={[styles.activityTitle, { color: theme.textPrimary }]}>
                  {item.title}
                </Text>

                {/* 3-Column Metrics with Hairline Dividers */}
                <View style={styles.statsRow}>
                  <View style={styles.statCol}>
                    <Text style={[styles.statLabel, { color: theme.textMuted }]}>DISTANCE</Text>
                    <Text style={[styles.statValue, { color: theme.textPrimary }]}>
                      {formatDistance(item.distanceM)}
                    </Text>
                  </View>
                  <View style={[styles.statDivider, { backgroundColor: hairline }]} />
                  <View style={styles.statCol}>
                    <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                      {item.sport === "walk" ? "STEPS" : "PACE"}
                    </Text>
                    <Text style={[styles.statValue, { color: theme.textPrimary }]}>
                      {item.sport === "walk"
                        ? item.steps.toLocaleString()
                        : formatPace(item.avgPaceSecKm)}
                    </Text>
                  </View>
                  <View style={[styles.statDivider, { backgroundColor: hairline }]} />
                  <View style={styles.statCol}>
                    <Text style={[styles.statLabel, { color: theme.textMuted }]}>TIME</Text>
                    <Text style={[styles.statValue, { color: theme.textPrimary }]}>
                      {formatDuration(item.durationSec)}
                    </Text>
                  </View>
                </View>
              </Pressable>

              {/* Real Cartographic Route Map */}
              <Pressable
                onPress={() =>
                  router.push({ pathname: "/activity/[slug]", params: { slug: item.slug } })
                }
              >
                <RouteMiniMap
                  coordinates={item.coordinates}
                  strokeColor={routeColor}
                  height={178}
                  fullBleed={true}
                />
              </Pressable>

              {/* Minimal Action Footer */}
              <View style={[styles.actionBar, { borderTopColor: hairline }]}>
                <Pressable onPress={() => toggleKudos(item.id)} style={styles.actionBtn}>
                  <ThumbsUp
                    color={liked ? routeColor : theme.textMuted}
                    fill={liked ? routeColor : "transparent"}
                    size={16}
                    strokeWidth={1.7}
                  />
                  <Text
                    style={[
                      styles.actionLabel,
                      { color: liked ? routeColor : theme.textMuted }
                    ]}
                  >
                    {kudosTotal}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() =>
                    router.push({ pathname: "/activity/[slug]", params: { slug: item.slug } })
                  }
                  style={styles.actionBtn}
                >
                  <MessageSquare color={theme.textMuted} size={16} strokeWidth={1.7} />
                  <Text style={[styles.actionLabel, { color: theme.textMuted }]}>
                    {item.commentsCount}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    if (!cloudAccount) {
                      router.push("/sync");
                      return;
                    }
                    router.push({ pathname: "/(tabs)/share", params: { slug: item.slug } });
                  }}
                  style={styles.actionBtn}
                >
                  <Share2 color={theme.textMuted} size={16} strokeWidth={1.7} />
                  <Text style={[styles.actionLabel, { color: theme.textMuted }]}>Share</Text>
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
    flex: 1
  },
  profileHero: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
    marginBottom: 8,
    borderBottomWidth: 1
  },
  heroIdentityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 16
  },
  heroIdentityPress: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  syncChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1
  },
  syncChipText: {
    fontSize: 11,
    fontWeight: "600"
  },
  sparkRightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  emptyCard: {
    marginHorizontal: 14,
    marginTop: 6,
    marginBottom: 20,
    paddingHorizontal: 22,
    paddingVertical: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center"
  },
  emptyIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: -0.2
  },
  emptySub: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 6,
    maxWidth: 280
  },
  emptyPrimaryBtn: {
    marginTop: 18,
    height: 42,
    paddingHorizontal: 18,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8
  },
  emptyPrimaryText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600"
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6
  },
  statusTagText: {
    fontSize: 10,
    fontWeight: "600"
  },
  heroAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  heroAvatarText: {
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 0.3
  },
  heroIdentityMeta: {
    flex: 1
  },
  heroNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7
  },
  levelBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1
  },
  levelBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.4,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  gamifyStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 11,
    borderBottomWidth: 1
  },
  gamifyPillGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  gamifyStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4
  },
  gamifyStatText: {
    fontSize: 12,
    fontWeight: "600",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  gamifyDot: {
    width: 1,
    height: 12
  },
  gamifyRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2
  },
  gamifyLink: {
    fontSize: 12,
    fontWeight: "600"
  },
  cardTagGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5
  },
  heroName: {
    fontSize: 19,
    fontWeight: "600",
    letterSpacing: -0.4
  },
  heroSub: {
    fontSize: 12,
    marginTop: 2
  },
  heroStatsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1
  },
  heroStatValue: {
    fontSize: 19,
    fontWeight: "600",
    letterSpacing: -0.4,
    marginTop: 3,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  heroSparkRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 14
  },
  goalStrip: {
    paddingVertical: 12,
    borderBottomWidth: 1
  },
  goalStripTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8
  },
  goalTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1
  },
  goalSummaryText: {
    fontSize: 12,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  goalEditLink: {
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 8
  },
  goalBarTrack: {
    height: 3,
    borderRadius: 999,
    overflow: "hidden"
  },
  goalBarFill: {
    height: "100%",
    borderRadius: 999
  },
  headerContainer: {
    marginBottom: 8,
    borderBottomWidth: 1
  },
  feedSectionLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.7,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 2
  },
  weekKicker: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.7
  },
  weekSubMeta: {
    fontSize: 12,
    marginTop: 3,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  sparkBars: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6
  },
  sparkCol: {
    alignItems: "center",
    gap: 3
  },
  sparkTrack: {
    height: 24,
    justifyContent: "flex-end"
  },
  sparkFill: {
    width: 4,
    borderRadius: 2
  },
  sparkDay: {
    fontSize: 9,
    fontWeight: "500"
  },
  filterTabs: {
    flexDirection: "row",
    paddingHorizontal: 14
  },
  filterTab: {
    paddingHorizontal: 10,
    paddingVertical: 11,
    borderBottomWidth: 2,
    borderBottomColor: "transparent"
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: "500"
  },
  card: {
    marginBottom: 8
  },
  cardBody: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarText: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.3
  },
  authorMeta: {
    flex: 1
  },
  authorName: {
    fontSize: 14,
    fontWeight: "600"
  },
  subMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2
  },
  timestamp: {
    fontSize: 12
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: -0.35,
    lineHeight: 23,
    marginTop: 13
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14
  },
  statCol: {
    flex: 1
  },
  statDivider: {
    width: 1,
    height: 26,
    marginRight: 14
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "500",
    letterSpacing: 0.5
  },
  statValue: {
    fontSize: 19,
    fontWeight: "600",
    letterSpacing: -0.4,
    marginTop: 3,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  actionBar: {
    flexDirection: "row",
    borderTopWidth: 1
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
    fontSize: 12,
    fontWeight: "500",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  }
});
