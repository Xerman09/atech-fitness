import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ATECH_TYPOGRAPHY } from "@atech/shared";
import { Flame, Share2, X, Zap } from "lucide-react-native";
import { BadgeEmblem } from "../src/components/BadgeEmblem";
import type { AthleteBadge, BadgeCategory } from "../src/gamification/badges";
import { useLocalData } from "../src/store/LocalDataContext";
import { useMobileTheme } from "../src/theme/ThemeContext";

type FilterCat = "all" | "earned" | BadgeCategory;

const CATEGORIES: { key: FilterCat; label: string }[] = [
  { key: "all", label: "All" },
  { key: "earned", label: "Earned" },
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
    cloudAccount,
    goals,
    weeklyDistanceM,
    weeklyActivitiesCount,
    todaySteps,
    weeklyDistanceProgressPct,
    dailyStepsProgressPct,
    gamification,
    replayBadgeUnlock
  } = useLocalData();

  const [activeCat, setActiveCat] = useState<FilterCat>("all");
  const [inspectedLockedBadge, setInspectedLockedBadge] = useState<AthleteBadge | null>(null);

  const accent = isDark ? palette.emerald : "#059669";
  const amber = isDark ? palette.amber : "#D97706";

  const sessionsPct = Math.min(
    100,
    Math.round((weeklyActivitiesCount / Math.max(goals.weeklyActivities, 1)) * 100)
  );

  // Sort unlocked badges first so earned trophies shine at the top of the shelf
  const filteredBadges = useMemo(() => {
    const base =
      activeCat === "all"
        ? gamification.badges
        : activeCat === "earned"
          ? gamification.badges.filter((b) => b.unlocked)
          : gamification.badges.filter((b) => b.category === activeCat);

    return [...base].sort((a, b) => {
      if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
      return b.progressPct - a.progressPct;
    });
  }, [activeCat, gamification.badges]);

  const quests = [
    {
      id: "q-steps",
      title: "Daily Steps",
      progressLabel: `${todaySteps.toLocaleString()} / ${goals.dailySteps.toLocaleString()}`,
      pct: dailyStepsProgressPct,
      xp: "+150 XP"
    },
    {
      id: "q-distance",
      title: "Weekly Distance",
      progressLabel: `${(weeklyDistanceM / 1000).toFixed(1)} / ${goals.weeklyDistanceKm} km`,
      pct: weeklyDistanceProgressPct,
      xp: "+300 XP"
    },
    {
      id: "q-sessions",
      title: "Weekly Sessions",
      progressLabel: `${weeklyActivitiesCount} / ${goals.weeklyActivities} runs`,
      pct: sessionsPct,
      xp: "+200 XP"
    }
  ];

  return (
    <View style={[styles.screen, { backgroundColor: cardBg }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Compact Editorial Rank Header */}
        <View style={[styles.rankHeader, { borderBottomColor: hairline }]}>
          <View style={styles.rankTopRow}>
            <View>
              <Text style={[styles.kicker, { color: palette.textMuted }]}>
                LEVEL {gamification.level} · {gamification.rankTitle.toUpperCase()}
              </Text>
              <View style={styles.xpHeadlineRow}>
                <Text style={[styles.xpHeadline, { color: palette.textPrimary }]}>
                  {gamification.totalXp.toLocaleString()} XP
                </Text>
                <Text style={[styles.xpNextText, { color: palette.textMuted }]}>
                  {gamification.xpIntoLevel}/{gamification.xpForNextLevel} to Lv.
                  {gamification.level + 1}
                </Text>
              </View>
            </View>

            <View style={styles.rankPills}>
              <View style={[styles.miniPill, { backgroundColor: chipBg, borderColor: hairline }]}>
                <Flame color={amber} size={13} strokeWidth={2} />
                <Text style={[styles.miniPillText, { color: palette.textPrimary }]}>
                  {gamification.streakDays}d
                </Text>
              </View>
              <View style={[styles.miniPill, { backgroundColor: chipBg, borderColor: hairline }]}>
                <Zap color={accent} size={13} strokeWidth={2} />
                <Text style={[styles.miniPillText, { color: palette.textPrimary }]}>
                  {gamification.unlockedBadgesCount}/{gamification.badges.length}
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.rankBarTrack, { backgroundColor: hairline }]}>
            <View
              style={[
                styles.rankBarFill,
                {
                  width: `${Math.max(gamification.levelProgressPct, 4)}%`,
                  backgroundColor: accent
                }
              ]}
            />
          </View>
        </View>

        {/* Compact Horizontal Active Quests Strip */}
        <View style={[styles.questSection, { borderBottomColor: hairline }]}>
          <Text style={[styles.sectionKicker, { color: palette.textMuted }]}>ACTIVE QUESTS</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.questRow}
          >
            {quests.map((q) => (
              <View
                key={q.id}
                style={[styles.questChipCard, { backgroundColor: chipBg, borderColor: hairline }]}
              >
                <View style={styles.questChipTop}>
                  <Text style={[styles.questChipTitle, { color: palette.textPrimary }]}>
                    {q.title}
                  </Text>
                  <Text style={[styles.questChipXp, { color: accent }]}>{q.xp}</Text>
                </View>
                <Text style={[styles.questChipSub, { color: palette.textMuted }]}>
                  {q.progressLabel}
                </Text>
                <View style={[styles.miniTrack, { backgroundColor: hairline, marginTop: 7 }]}>
                  <View
                    style={[
                      styles.miniFill,
                      { width: `${Math.max(q.pct, 3)}%`, backgroundColor: accent }
                    ]}
                  />
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Trophy Case Category Tabs */}
        <View style={[styles.catWrap, { borderBottomColor: hairline }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catScroll}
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
        </View>

        {/* Open 3-Column Apple Fitness / Strava Trophy Shelf */}
        {filteredBadges.length === 0 ? (
          <View style={styles.emptyShelf}>
            <Text style={[styles.emptyShelfTitle, { color: palette.textPrimary }]}>
              No earned badges yet
            </Text>
            <Text style={[styles.emptyShelfSub, { color: palette.textMuted }]}>
              Record your first walk or run to unlock First Stride and start filling your trophy
              shelf.
            </Text>
          </View>
        ) : (
          <View style={styles.shelfGrid}>
            {filteredBadges.map((badge) => (
              <Pressable
                key={badge.id}
                onPress={() => {
                  if (badge.unlocked) {
                    replayBadgeUnlock(badge);
                  } else {
                    setInspectedLockedBadge(badge);
                  }
                }}
                style={styles.shelfCell}
                accessibilityLabel={badge.title}
              >
                <View style={styles.emblemWrap}>
                  <BadgeEmblem
                    tier={badge.tier}
                    motif={badge.motif}
                    unlocked={badge.unlocked}
                    size={84}
                  />
                </View>

                <Text
                  style={[
                    styles.shelfTitle,
                    { color: badge.unlocked ? palette.textPrimary : palette.textMuted }
                  ]}
                  numberOfLines={1}
                >
                  {badge.title}
                </Text>

                {badge.unlocked ? (
                  <Text style={[styles.shelfXp, { color: accent }]}>+{badge.xpBonus} XP</Text>
                ) : (
                  <View style={styles.shelfProgressWrap}>
                    <View style={[styles.shelfTrack, { backgroundColor: hairline }]}>
                      <View
                        style={[
                          styles.shelfFill,
                          { width: `${Math.max(badge.progressPct, 4)}%`, backgroundColor: accent }
                        ]}
                      />
                    </View>
                    <Text style={[styles.shelfProgressText, { color: palette.textMuted }]}>
                      {badge.progressText}
                    </Text>
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Clean Bottom Detail Sheet when tapping a Locked Badge */}
      {inspectedLockedBadge && (
        <View
          style={[
            styles.detailBackdrop,
            { backgroundColor: isDark ? "rgba(5, 8, 17, 0.72)" : "rgba(15, 23, 42, 0.45)" }
          ]}
        >
          <View style={[styles.detailSheet, { backgroundColor: cardBg, borderColor: hairline }]}>
            <Pressable
              onPress={() => setInspectedLockedBadge(null)}
              style={[styles.closeBtn, { backgroundColor: chipBg }]}
              accessibilityLabel="Close badge details"
            >
              <X color={palette.textSecondary} size={16} />
            </Pressable>

            <BadgeEmblem
              tier={inspectedLockedBadge.tier}
              motif={inspectedLockedBadge.motif}
              unlocked={false}
              size={104}
            />

            <Text style={[styles.detailTier, { color: palette.textMuted }]}>
              {inspectedLockedBadge.tier.toUpperCase()} · +{inspectedLockedBadge.xpBonus} XP
            </Text>
            <Text style={[styles.detailTitle, { color: palette.textPrimary }]}>
              {inspectedLockedBadge.title}
            </Text>
            <Text style={[styles.detailReq, { color: palette.textSecondary }]}>
              {inspectedLockedBadge.requirement}
            </Text>

            <View style={styles.detailProgressBlock}>
              <View style={[styles.rankBarTrack, { backgroundColor: hairline }]}>
                <View
                  style={[
                    styles.rankBarFill,
                    {
                      width: `${Math.max(inspectedLockedBadge.progressPct, 3)}%`,
                      backgroundColor: accent
                    }
                  ]}
                />
              </View>
              <Text style={[styles.detailProgressLabel, { color: palette.textMuted }]}>
                Progress: {inspectedLockedBadge.progressText} ({inspectedLockedBadge.progressPct}%)
              </Text>
            </View>

            {inspectedLockedBadge.category === "share" ? (
              <Pressable
                onPress={() => {
                  setInspectedLockedBadge(null);
                  if (!cloudAccount) {
                    router.push("/sync");
                    return;
                  }
                  router.push("/(tabs)/share");
                }}
                style={[styles.detailCta, { backgroundColor: accent }]}
              >
                <Share2 color="#FFFFFF" size={14} />
                <Text style={styles.detailCtaText}>
                  {cloudAccount ? "Open Share Studio" : "Sign In to Unlock Sharing"}
                </Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => setInspectedLockedBadge(null)}
                style={[styles.detailCta, { backgroundColor: chipBg }]}
              >
                <Text style={[styles.detailCtaText, { color: palette.textPrimary }]}>Got it</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  content: {
    paddingBottom: 40
  },
  rankHeader: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 14,
    borderBottomWidth: 1
  },
  rankTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10
  },
  kicker: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.7
  },
  xpHeadlineRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    marginTop: 2
  },
  xpHeadline: {
    fontSize: 21,
    fontWeight: "600",
    letterSpacing: -0.4,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  xpNextText: {
    fontSize: 11,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  rankPills: {
    flexDirection: "row",
    gap: 6
  },
  miniPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1
  },
  miniPillText: {
    fontSize: 12,
    fontWeight: "600",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  rankBarTrack: {
    height: 4,
    borderRadius: 999,
    overflow: "hidden"
  },
  rankBarFill: {
    height: "100%",
    borderRadius: 999
  },
  questSection: {
    paddingTop: 14,
    paddingBottom: 14,
    borderBottomWidth: 1
  },
  sectionKicker: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.7,
    paddingHorizontal: 18,
    marginBottom: 10
  },
  questRow: {
    paddingHorizontal: 18,
    gap: 10
  },
  questChipCard: {
    width: 172,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  questChipTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  questChipTitle: {
    fontSize: 12,
    fontWeight: "600"
  },
  questChipXp: {
    fontSize: 10,
    fontWeight: "600",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  questChipSub: {
    fontSize: 11,
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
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
  catWrap: {
    borderBottomWidth: 1
  },
  catScroll: {
    paddingHorizontal: 14,
    gap: 4
  },
  catTab: {
    paddingHorizontal: 10,
    paddingVertical: 11,
    borderBottomWidth: 2,
    borderBottomColor: "transparent"
  },
  catTabText: {
    fontSize: 12,
    fontWeight: "500"
  },
  shelfGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 10,
    paddingTop: 18
  },
  shelfCell: {
    width: "33.333%",
    alignItems: "center",
    paddingHorizontal: 6,
    marginBottom: 22
  },
  emblemWrap: {
    marginBottom: 6
  },
  shelfTitle: {
    fontSize: 11.5,
    fontWeight: "600",
    textAlign: "center",
    letterSpacing: -0.1
  },
  shelfXp: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  shelfProgressWrap: {
    width: "82%",
    marginTop: 5,
    alignItems: "center",
    gap: 3
  },
  shelfTrack: {
    width: "100%",
    height: 2.5,
    borderRadius: 999,
    overflow: "hidden"
  },
  shelfFill: {
    height: "100%",
    borderRadius: 999
  },
  shelfProgressText: {
    fontSize: 9.5,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  emptyShelf: {
    paddingHorizontal: 28,
    paddingVertical: 42,
    alignItems: "center"
  },
  emptyShelfTitle: {
    fontSize: 15,
    fontWeight: "600"
  },
  emptyShelfSub: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 6
  },
  detailBackdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 80,
    justifyContent: "flex-end"
  },
  detailSheet: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 28,
    alignItems: "center"
  },
  closeBtn: {
    position: "absolute",
    right: 16,
    top: 16,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center"
  },
  detailTier: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 12
  },
  detailTitle: {
    fontSize: 19,
    fontWeight: "700",
    letterSpacing: -0.3,
    marginTop: 4
  },
  detailReq: {
    fontSize: 13,
    marginTop: 4
  },
  detailProgressBlock: {
    width: "100%",
    marginTop: 18,
    gap: 6
  },
  detailProgressLabel: {
    fontSize: 11,
    textAlign: "center",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  detailCta: {
    width: "100%",
    height: 44,
    borderRadius: 11,
    marginTop: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7
  },
  detailCtaText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600"
  }
});
