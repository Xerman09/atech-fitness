import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { ATECH_SPACING, ATECH_TYPOGRAPHY } from "@atech/shared";
import {
  Award,
  Flame,
  Footprints,
  Lock,
  Mountain,
  Target,
  Trophy,
  Zap
} from "lucide-react-native";
import { useLocalData, type AthleteBadge } from "../src/store/LocalDataContext";
import { useMobileTheme } from "../src/theme/ThemeContext";

function BadgeIcon({
  icon,
  color
}: {
  icon: AthleteBadge["icon"];
  color: string;
}): React.JSX.Element {
  switch (icon) {
    case "flame":
      return <Flame color={color} size={18} strokeWidth={1.8} />;
    case "award":
      return <Award color={color} size={18} strokeWidth={1.8} />;
    case "mountain":
      return <Mountain color={color} size={18} strokeWidth={1.8} />;
    case "target":
      return <Target color={color} size={18} strokeWidth={1.8} />;
    case "trophy":
      return <Trophy color={color} size={18} strokeWidth={1.8} />;
    default:
      return <Footprints color={color} size={18} strokeWidth={1.8} />;
  }
}

export default function AchievementsModalScreen(): React.JSX.Element {
  const { isDark, palette, cardBg, chipBg, hairline } = useMobileTheme();
  const {
    goals,
    weeklyDistanceM,
    weeklyActivitiesCount,
    todaySteps,
    weeklyDistanceProgressPct,
    dailyStepsProgressPct,
    gamification
  } = useLocalData();

  const accent = isDark ? palette.emerald : "#059669";
  const amber = isDark ? palette.amber : "#D97706";
  const sessionsPct = Math.min(
    100,
    Math.round((weeklyActivitiesCount / Math.max(goals.weeklyActivities, 1)) * 100)
  );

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
              {gamification.streakDays}d streak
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

      {/* Milestone Badges Grid */}
      <View style={[styles.section, { borderBottomWidth: 0 }]}>
        <View style={styles.badgeHeader}>
          <Text style={[styles.sectionTitle, { color: palette.textPrimary, marginBottom: 0 }]}>
            Milestone Badges
          </Text>
          <Text style={[styles.badgeCount, { color: palette.textMuted }]}>
            {gamification.unlockedBadgesCount} / {gamification.badges.length} unlocked
          </Text>
        </View>

        <View style={styles.badgeGrid}>
          {gamification.badges.map((badge) => (
            <View
              key={badge.id}
              style={[
                styles.badgeTile,
                {
                  backgroundColor: chipBg,
                  borderColor: badge.unlocked ? accent : hairline,
                  opacity: badge.unlocked ? 1 : 0.62
                }
              ]}
            >
              <View style={styles.badgeTopRow}>
                <View
                  style={[
                    styles.badgeIconCircle,
                    { backgroundColor: cardBg, borderColor: hairline }
                  ]}
                >
                  {badge.unlocked ? (
                    <BadgeIcon icon={badge.icon} color={accent} />
                  ) : (
                    <Lock color={palette.textMuted} size={15} />
                  )}
                </View>
                <Text style={[styles.badgeXp, { color: badge.unlocked ? accent : palette.textMuted }]}>
                  +{badge.xpBonus} XP
                </Text>
              </View>
              <Text style={[styles.badgeTitle, { color: palette.textPrimary }]}>{badge.title}</Text>
              <Text style={[styles.badgeReq, { color: palette.textMuted }]}>
                {badge.unlocked ? "Unlocked" : badge.requirement}
              </Text>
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
    paddingBottom: 36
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
    marginBottom: 12
  },
  badgeCount: {
    fontSize: 12,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  badgeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  badgeTile: {
    width: "48%",
    borderRadius: 12,
    borderWidth: 1,
    padding: 13
  },
  badgeTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10
  },
  badgeIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  badgeXp: {
    fontSize: 10,
    fontWeight: "600",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  badgeTitle: {
    fontSize: 13,
    fontWeight: "600"
  },
  badgeReq: {
    fontSize: 11,
    marginTop: 2
  }
});
