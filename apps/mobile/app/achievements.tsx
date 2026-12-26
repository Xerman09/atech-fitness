import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ATECH_SPACING, ATECH_TYPOGRAPHY } from "@atech/shared";
import { Flame, Share2, Zap } from "lucide-react-native";
import { BadgeEmblem } from "../src/components/BadgeEmblem";
import type { BadgeCategory } from "../src/gamification/badges";
import { useLocalData } from "../src/store/LocalDataContext";
import { useMobileTheme } from "../src/theme/ThemeContext";

type FilterCat = "all" | BadgeCategory;

const CATEGORIES: { key: FilterCat; label: string }[] = [
  { key: "all", label: "All (35)" },
  { key: "milestones", label: "Milestones" },
  { key: "distance", label: "Distance" },
  { key: "streaks", label: "Streaks" },
  { key: "elevation", label: "Elevation" },
  { key: "explorer", label: "Explorer" },
  { key: "speed", label: "Speed" },
  { key: "share", label: "Share" }
];

export default function AchievementsModalScreen(): React.JSX.Element {
  const router = useRouter();
  const { isDark, palette, cardBg, chipBg, hairline } = useMobileTheme();
  const {
    goals,
    weeklyDistanceM,
    weeklyActivitiesCount,
    todaySteps,
    weeklyDistanceProgressPct,
    dailyStepsProgressPct,
    gamification,
    recordShareEvent,
    replayBadgeUnlock
  } = useLocalData();

  const [activeCat, setActiveCat] = useState<FilterCat>("all");
  const accent = isDark ? palette.emerald : "#059669";
  const amber = isDark ? palette.amber : "#D97706";

  const sessionsPct = Math.min(
    100,
    Math.round((weeklyActivitiesCount / Math.max(goals.weeklyActivities, 1)) * 100)
  );

  const filteredBadges = useMemo(() => {
    if (activeCat === "all") return gamification.badges;
    return gamification.badges.filter((b) => b.category === activeCat);
  }, [activeCat, gamification.badges]);

  const quests = [
    {
      id: "q-steps",
      title: "Daily Step Target",
      progressLabel: `${todaySteps.toLocaleString()} / ${goals.dailySteps.toLocaleString()} steps`,
      pct: dailyStepsProgressPct,
      xp: "+150 XP"
    },
    {
      id: "q-distance",
      title: "Weekly Distance Quest",
      progressLabel: `${(weeklyDistanceM / 1000).toFixed(1)} / ${goals.weeklyDistanceKm} km`,
      pct: weeklyDistanceProgressPct,
      xp: "+300 XP"
    },
    {
      id: "q-sessions",
      title: "Consistency Builder",
      progressLabel: `${weeklyActivitiesCount} / ${goals.weeklyActivities} sessions`,
      pct: sessionsPct,
      xp: "+200 XP"
    }
  ];

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: cardBg }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Level & XP Hero Card */}
      <View style={[styles.levelCard, { backgroundColor: chipBg, borderColor: hairline }]}>
        <View style={styles.levelTopRow}>
          <View>
            <Text style={[styles.kicker, { color: palette.textMuted }]}>ATHLETE RANK</Text>
            <Text style={[styles.rankTitle, { color: palette.textPrimary }]}>
              Level {gamification.level} · {gamification.rankTitle}
            </Text>
          </View>
          <View style={[styles.streakPill, { backgroundColor: cardBg, borderColor: hairline }]}>
            <Flame color={amber} size={14} strokeWidth={2} />
            <Text style={[styles.streakText, { color: palette.textPrimary }]}>
              {gamification.streakDays}d
            </Text>
          </View>
        </View>

        <View style={styles.xpRow}>
          <View style={styles.xpLabelRow}>
            <Zap color={accent} size={14} strokeWidth={2} />
            <Text style={[styles.xpValue, { color: palette.textPrimary }]}>
              {gamification.totalXp.toLocaleString()} XP
            </Text>
          </View>
          <Text style={[styles.xpNext, { color: palette.textMuted }]}>
            {gamification.xpIntoLevel} / {gamification.xpForNextLevel} to Level{" "}
            {gamification.level + 1}
          </Text>
        </View>

        <View style={[styles.barTrack, { backgroundColor: hairline }]}>
          <View
            style={[
              styles.barFill,
              {
                width: `${Math.max(gamification.levelProgressPct, 4)}%`,
                backgroundColor: accent
              }
            ]}
          />
        </View>
      </View>

      {/* Active Weekly Quests */}
      <View style={[styles.section, { borderBottomColor: hairline }]}>
        <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Active Quests</Text>
        <View style={styles.questList}>
          {quests.map((q) => (
            <View
              key={q.id}
              style={[styles.questCard, { backgroundColor: chipBg, borderColor: hairline }]}
            >
              <View style={styles.questTop}>
                <Text style={[styles.questTitle, { color: palette.textPrimary }]}>{q.title}</Text>
                <Text style={[styles.questXp, { color: accent }]}>{q.xp}</Text>
              </View>
              <Text style={[styles.questSub, { color: palette.textMuted }]}>
                {q.progressLabel}
              </Text>
              <View style={[styles.barTrack, { backgroundColor: hairline, marginTop: 8 }]}>
                <View
                  style={[
                    styles.barFill,
                    { width: `${Math.max(q.pct, 2)}%`, backgroundColor: accent }
                  ]}
                />
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* 35 Collectible Badges Vault */}
      <View style={[styles.section, { borderBottomWidth: 0 }]}>
        <View style={styles.badgeHeader}>
          <Text style={[styles.sectionTitle, { color: palette.textPrimary, marginBottom: 0 }]}>
            Badge Vault
          </Text>
          <Text style={[styles.badgeCount, { color: palette.textMuted }]}>
            {gamification.unlockedBadgesCount} / {gamification.badges.length} unlocked
          </Text>
        </View>

        {/* Horizontal Category Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catScroll}
          style={[styles.catWrap, { borderBottomColor: hairline }]}
        >
          {CATEGORIES.map((cat) => {
            const active = activeCat === cat.key;
            return (
              <Pressable
                key={cat.key}
                onPress={() => setActiveCat(cat.key)}
                style={[
                  styles.catTab,
                  active && { borderBottomColor: palette.textPrimary, borderBottomWidth: 2 }
                ]}
              >
                <Text
                  style={[
                    styles.catTabText,
                    { color: active ? palette.textPrimary : palette.textMuted },
                    active && { fontWeight: "600" }
                  ]}
                >
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.badgeGrid}>
          {filteredBadges.map((badge) => (
            <View
              key={badge.id}
              style={[
                styles.badgeTile,
                {
                  backgroundColor: chipBg,
                  borderColor: badge.unlocked ? accent : hairline
                }
              ]}
            >
              <View style={styles.badgeMetaTop}>
                <Text style={[styles.tierLabel, { color: palette.textMuted }]}>
                  {badge.tier.toUpperCase()}
                </Text>
                <Text
                  style={[
                    styles.badgeXp,
                    { color: badge.unlocked ? accent : palette.textMuted }
                  ]}
                >
                  +{badge.xpBonus} XP
                </Text>
              </View>

              <Pressable
                onPress={() => {
                  if (badge.unlocked) {
                    replayBadgeUnlock(badge);
                  }
                }}
                style={styles.emblemCenter}
                accessibilityLabel={
                  badge.unlocked ? `Replay ${badge.title} unlock animation` : badge.title
                }
              >
                <BadgeEmblem
                  tier={badge.tier}
                  motif={badge.motif}
                  unlocked={badge.unlocked}
                  size={84}
                />
              </Pressable>

              <Text style={[styles.badgeTitle, { color: palette.textPrimary }]} numberOfLines={1}>
                {badge.title}
              </Text>
              <Text style={[styles.badgeReq, { color: palette.textMuted }]} numberOfLines={1}>
                {badge.requirement}
              </Text>

              {badge.unlocked ? (
                <Pressable
                  onPress={() => {
                    recordShareEvent("badge");
                    router.push({ pathname: "/(tabs)/share", params: { badge: badge.title } });
                  }}
                  style={[styles.shareBadgeBtn, { borderColor: hairline, backgroundColor: cardBg }]}
                >
                  <Share2 color={accent} size={11} />
                  <Text style={[styles.shareBadgeText, { color: accent }]}>Share Badge</Text>
                </Pressable>
              ) : (
                <View style={styles.progressWrap}>
                  <View style={[styles.miniTrack, { backgroundColor: hairline }]}>
                    <View
                      style={[
                        styles.miniFill,
                        { width: `${Math.max(badge.progressPct, 3)}%`, backgroundColor: accent }
                      ]}
                    />
                  </View>
                  <Text style={[styles.progressLabel, { color: palette.textMuted }]}>
                    {badge.progressText}
                  </Text>
                </View>
              )}
            </View>
          ))}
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
    paddingVertical: 20,
    paddingBottom: 40
  },
  levelCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 8
  },
  levelTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10
  },
  kicker: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.7
  },
  rankTitle: {
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: -0.3,
    marginTop: 2
  },
  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1
  },
  streakText: {
    fontSize: 12,
    fontWeight: "600",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  xpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    marginBottom: 8
  },
  xpLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5
  },
  xpValue: {
    fontSize: 14,
    fontWeight: "600",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  xpNext: {
    fontSize: 11,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  barTrack: {
    height: 4,
    borderRadius: 999,
    overflow: "hidden"
  },
  barFill: {
    height: "100%",
    borderRadius: 999
  },
  section: {
    paddingVertical: 18,
    borderBottomWidth: 1
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12
  },
  questList: {
    gap: 10
  },
  questCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 13
  },
  questTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  questTitle: {
    fontSize: 13,
    fontWeight: "600"
  },
  questXp: {
    fontSize: 11,
    fontWeight: "600",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  questSub: {
    fontSize: 12,
    marginTop: 3,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  badgeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10
  },
  badgeCount: {
    fontSize: 12,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  catWrap: {
    borderBottomWidth: 1,
    marginBottom: 14
  },
  catScroll: {
    gap: 6
  },
  catTab: {
    paddingHorizontal: 8,
    paddingVertical: 9,
    borderBottomWidth: 2,
    borderBottomColor: "transparent"
  },
  catTabText: {
    fontSize: 12,
    fontWeight: "500"
  },
  badgeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  badgeTile: {
    width: "48%",
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    alignItems: "center"
  },
  badgeMetaTop: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  tierLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.6
  },
  badgeXp: {
    fontSize: 10,
    fontWeight: "600",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  emblemCenter: {
    marginVertical: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  badgeTitle: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center"
  },
  badgeReq: {
    fontSize: 11,
    marginTop: 2,
    textAlign: "center"
  },
  shareBadgeBtn: {
    marginTop: 10,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5
  },
  shareBadgeText: {
    fontSize: 11,
    fontWeight: "600"
  },
  progressWrap: {
    width: "100%",
    marginTop: 10,
    gap: 4
  },
  miniTrack: {
    height: 3,
    borderRadius: 999,
    overflow: "hidden"
  },
  miniFill: {
    height: "100%",
    borderRadius: 999
  },
  progressLabel: {
    fontSize: 10,
    textAlign: "center",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  }
});
