import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Svg, { Line, Path, Rect } from "react-native-svg";
import {
  ATECH_SPACING,
  ATECH_TYPOGRAPHY,
  formatDistance,
  formatDuration,
  formatPace,
  type GpsPoint
} from "@atech/shared";
import { ArrowUpRight, ChevronRight, MapPin, ShieldCheck } from "lucide-react-native";
import { LiveVectorMap } from "../../src/components/LiveVectorMap";
import { PERSONAL_ACTIVITIES } from "../../src/components/ActivityFeedList";
import { useLocalData } from "../../src/store/LocalDataContext";
import { useMobileTheme } from "../../src/theme/ThemeContext";

const CHART_BLUE = "#1D4ED8";
const CHART_BLUE_LIGHT = "#3B82F6";

export default function ActivityDetailScreen(): React.JSX.Element {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const router = useRouter();
  const { isDark, palette, cardBg, gutterBg, hairline } = useMobileTheme();
  const { activities } = useLocalData();
  const [showFullWorkout, setShowFullWorkout] = useState(false);

  const activity =
    activities.find((a) => a.slug === slug) ??
    PERSONAL_ACTIVITIES.find((a) => a.slug === slug) ??
    PERSONAL_ACTIVITIES[0]!;

  const mapPoints: GpsPoint[] = activity.coordinates.map(([lng, lat], i) => ({
    lat,
    lng,
    timestampMs: Date.now() - (activity.coordinates.length - i) * 60000
  }));

  const splits = [
    { km: 1, pace: activity.avgPaceSecKm + 10, elev: 7, hr: 152 },
    { km: 2, pace: activity.avgPaceSecKm - 14, elev: -18, hr: 165 },
    { km: 3, pace: activity.avgPaceSecKm + 4, elev: 5, hr: 165 },
    { km: 4, pace: activity.avgPaceSecKm + 12, elev: 12, hr: 166 },
    { km: 5, pace: activity.avgPaceSecKm - 6, elev: -10, hr: 164 }
  ];

  const fastestPace = Math.min(...splits.map((s) => s.pace));
  const slowestPace = Math.max(...splits.map((s) => s.pace));
  const paceRange = Math.max(slowestPace - fastestPace, 1);

  const intervalBars = [
    { x: 10, w: 36, h: 48, fast: false },
    { x: 50, w: 22, h: 86, fast: true },
    { x: 76, w: 24, h: 92, fast: true },
    { x: 104, w: 22, h: 84, fast: true },
    { x: 130, w: 24, h: 80, fast: true },
    { x: 158, w: 22, h: 40, fast: false },
    { x: 184, w: 46, h: 42, fast: false }
  ];

  const elevSilhouette =
    "M 10 100 L 28 32 L 52 54 L 78 24 L 110 46 L 142 36 L 176 28 L 204 58 L 230 50 L 230 100 Z";

  const gapAreaPath =
    "M 10 100 L 10 48 L 24 44 L 38 40 L 52 52 L 66 26 L 80 28 L 94 22 L 108 66 L 122 24 L 136 28 L 150 20 L 164 60 L 178 26 L 192 38 L 206 44 L 220 42 L 230 46 L 230 100 Z";

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: gutterBg }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Interactive MapLibre Hero */}
      <View style={styles.mapWrap}>
        <LiveVectorMap points={mapPoints} followUser={false} zoomLevel={14.6} />
        <View
          style={[
            styles.privacyPill,
            {
              backgroundColor: isDark ? "rgba(15, 23, 42, 0.88)" : "rgba(255, 255, 255, 0.92)",
              borderColor: hairline
            }
          ]}
        >
          <ShieldCheck color={palette.emerald} size={13} />
          <Text style={[styles.privacyText, { color: palette.textPrimary }]}>
            500m Privacy Zone Masked
          </Text>
        </View>
      </View>

      {/* Section 1: Title & Strava Timing Ledger */}
      <View style={[styles.sectionCard, { backgroundColor: cardBg, borderBottomColor: gutterBg }]}>
        <Text style={[styles.metaText, { color: palette.textMuted }]}>
          {activity.sport.toUpperCase()} · {activity.timestampLabel} · {activity.city}
        </Text>
        <Text style={[styles.title, { color: palette.textPrimary }]}>{activity.title}</Text>

        <View style={[styles.ledgerWrap, { borderTopColor: hairline }]}>
          {[
            { label: "Distance", value: formatDistance(activity.distanceM) },
            { label: "Avg Pace", value: formatPace(activity.avgPaceSecKm) },
            { label: "Moving Time", value: formatDuration(activity.durationSec) },
            { label: "Avg Elapsed Pace", value: formatPace(activity.avgPaceSecKm + 7) },
            { label: "Elapsed Time", value: formatDuration(activity.durationSec + 84) },
            { label: "Fastest Split", value: formatPace(fastestPace) }
          ].map((row) => (
            <View key={row.label} style={styles.ledgerRow}>
              <Text style={[styles.ledgerLabel, { color: palette.textSecondary }]}>
                {row.label}
              </Text>
              <Text style={[styles.ledgerValue, { color: palette.textPrimary }]}>{row.value}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Section 2: Strava Workout Analysis Interval Chart */}
      <View style={[styles.sectionCard, { backgroundColor: cardBg, borderBottomColor: gutterBg }]}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.chevronBadge}>
            <ChevronRight color="#FFFFFF" size={13} strokeWidth={3} />
          </View>
          <Text style={[styles.sectionHeading, { color: palette.textPrimary }]}>
            Workout Analysis
          </Text>
        </View>

        <View style={styles.chartRow}>
          <View style={styles.yAxis}>
            <Text style={[styles.axisText, { color: palette.textMuted }]}>4:30</Text>
            <Text style={[styles.axisText, { color: palette.textMuted }]}>5:00</Text>
            <Text style={[styles.axisText, { color: palette.textMuted }]}>5:30</Text>
            <Text style={[styles.axisText, { color: palette.textMuted }]}>6:00</Text>
            <Text style={[styles.axisText, { color: palette.textMuted }]}>/km</Text>
          </View>

          <View style={styles.svgFlex}>
            <Svg width="100%" height={116} viewBox="0 0 240 105">
              <Path
                d={elevSilhouette}
                fill={isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(148, 163, 184, 0.28)"}
              />
              {intervalBars.map((b, i) => (
                <Rect
                  key={i}
                  x={b.x}
                  y={100 - b.h}
                  width={b.w}
                  height={b.h}
                  fill={b.fast ? CHART_BLUE : CHART_BLUE_LIGHT}
                  opacity={b.fast ? 0.95 : 0.78}
                />
              ))}
              <Line
                x1="10"
                y1="52"
                x2="230"
                y2="52"
                stroke={isDark ? "#94A3B8" : "#475569"}
                strokeWidth="1"
                strokeDasharray="3,3"
              />
            </Svg>
          </View>
        </View>

        <Pressable
          onPress={() => setShowFullWorkout((v) => !v)}
          style={styles.viewWorkoutBtn}
        >
          <Text style={[styles.viewWorkoutText, { color: palette.emerald }]}>
            {showFullWorkout ? "Hide Intervals" : "View Workout"}
          </Text>
        </Pressable>
      </View>

      {/* Section 3: Strava Splits Table (Km | Pace | Bar | Elev | HR) */}
      <View style={[styles.sectionCard, { backgroundColor: cardBg, borderBottomColor: gutterBg }]}>
        <Text style={[styles.sectionHeading, { color: palette.textPrimary, marginBottom: 14 }]}>
          Splits
        </Text>

        <View style={styles.splitsHeader}>
          <Text style={[styles.splitColKm, styles.splitTh, { color: palette.textMuted }]}>Km</Text>
          <Text style={[styles.splitColPace, styles.splitTh, { color: palette.textMuted }]}>
            Pace
          </Text>
          <View style={styles.splitColBar} />
          <Text style={[styles.splitColNum, styles.splitTh, { color: palette.textMuted }]}>
            Elev
          </Text>
          <Text style={[styles.splitColNum, styles.splitTh, { color: palette.textMuted }]}>HR</Text>
        </View>

        {splits.map((s) => {
          const speedRatio = 1 - (s.pace - fastestPace) / paceRange;
          const barPct = Math.round(35 + speedRatio * 65);
          return (
            <View key={s.km} style={styles.splitRow}>
              <Text style={[styles.splitColKm, styles.splitVal, { color: palette.textPrimary }]}>
                {s.km}
              </Text>
              <Text style={[styles.splitColPace, styles.splitVal, { color: palette.textPrimary }]}>
                {formatPace(s.pace, false)}
              </Text>
              <View style={styles.splitColBar}>
                <View style={[styles.splitBarFill, { width: `${barPct}%` }]} />
              </View>
              <Text style={[styles.splitColNum, styles.splitMuted, { color: palette.textMuted }]}>
                {s.elev}
              </Text>
              <Text style={[styles.splitColNum, styles.splitMuted, { color: palette.textMuted }]}>
                {s.hr}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Section 4: Grade Adjusted Pace (GAP) Area Chart */}
      <View style={[styles.sectionCard, { backgroundColor: cardBg, borderBottomColor: gutterBg }]}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.chevronBadge}>
            <ChevronRight color="#FFFFFF" size={13} strokeWidth={3} />
          </View>
          <Text style={[styles.sectionHeading, { color: palette.textPrimary }]}>
            Grade Adjusted Pace
          </Text>
        </View>

        <View style={styles.chartRow}>
          <View style={styles.yAxis}>
            <Text style={[styles.axisText, { color: palette.textMuted }]}>4:30</Text>
            <Text style={[styles.axisText, { color: palette.textMuted }]}>5:00</Text>
            <Text style={[styles.axisText, { color: palette.textMuted }]}>5:30</Text>
            <Text style={[styles.axisText, { color: palette.textMuted }]}>6:00</Text>
            <Text style={[styles.axisText, { color: palette.textMuted }]}>/km</Text>
          </View>

          <View style={styles.svgFlex}>
            <Svg width="100%" height={116} viewBox="0 0 240 105">
              <Path
                d={elevSilhouette}
                fill={isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(148, 163, 184, 0.24)"}
              />
              <Path d={gapAreaPath} fill={CHART_BLUE_LIGHT} opacity={0.48} />
              <Line
                x1="10"
                y1="44"
                x2="230"
                y2="44"
                stroke={isDark ? "#94A3B8" : "#475569"}
                strokeWidth="1"
                strokeDasharray="3,3"
              />
            </Svg>
            <View style={styles.xAxisRow}>
              <Text style={[styles.axisText, { color: palette.textMuted }]}>km</Text>
              <Text style={[styles.axisText, { color: palette.textMuted }]}>1.0</Text>
              <Text style={[styles.axisText, { color: palette.textMuted }]}>2.0</Text>
              <Text style={[styles.axisText, { color: palette.textMuted }]}>3.0</Text>
              <Text style={[styles.axisText, { color: palette.textMuted }]}>4.0</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Section 5: Stored Roads Traversed + Share Studio CTA */}
      <View style={[styles.sectionCard, { backgroundColor: cardBg, borderBottomWidth: 0 }]}>
        <Text style={[styles.sectionHeading, { color: palette.textPrimary, marginBottom: 10 }]}>
          Roads Traversed
        </Text>
        {activity.roads.map((road, idx) => (
          <View key={road} style={[styles.roadRow, { borderBottomColor: hairline }]}>
            <MapPin color={palette.emerald} size={14} />
            <Text style={[styles.roadText, { color: palette.textSecondary }]}>
              0{idx + 1} · {road}
            </Text>
          </View>
        ))}

        <Pressable
          onPress={() =>
            router.push({ pathname: "/(tabs)/share", params: { slug: activity.slug } })
          }
          style={[styles.shareBtn, { backgroundColor: palette.emerald }]}
        >
          <Text style={[styles.shareBtnText, { color: isDark ? "#0F172A" : "#FFFFFF" }]}>
            Open in Share Studio
          </Text>
          <ArrowUpRight color={isDark ? "#0F172A" : "#FFFFFF"} size={16} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1
  },
  content: {
    paddingBottom: 28
  },
  mapWrap: {
    height: 230,
    width: "100%"
  },
  privacyPill: {
    position: "absolute",
    left: 14,
    bottom: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5
  },
  privacyText: {
    fontSize: 11,
    fontWeight: "600"
  },
  sectionCard: {
    paddingHorizontal: ATECH_SPACING.lg,
    paddingVertical: 18,
    borderBottomWidth: 8
  },
  metaText: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.4
  },
  title: {
    fontSize: 21,
    fontWeight: "700",
    letterSpacing: -0.4,
    marginTop: 4,
    marginBottom: 14
  },
  ledgerWrap: {
    borderTopWidth: 1,
    paddingTop: 10,
    gap: 10
  },
  ledgerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  ledgerLabel: {
    fontSize: 14,
    fontWeight: "400"
  },
  ledgerValue: {
    fontSize: 15,
    fontWeight: "700",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14
  },
  chevronBadge: {
    width: 18,
    height: 18,
    borderRadius: 4,
    backgroundColor: "#10B981",
    alignItems: "center",
    justifyContent: "center"
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: -0.2
  },
  chartRow: {
    flexDirection: "row",
    alignItems: "flex-start"
  },
  yAxis: {
    width: 34,
    height: 110,
    justifyContent: "space-between",
    paddingVertical: 4
  },
  axisText: {
    fontSize: 10,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  svgFlex: {
    flex: 1
  },
  xAxisRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    marginTop: 2
  },
  viewWorkoutBtn: {
    alignSelf: "flex-end",
    marginTop: 8
  },
  viewWorkoutText: {
    fontSize: 13,
    fontWeight: "600"
  },
  splitsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8
  },
  splitTh: {
    fontSize: 11,
    fontWeight: "500"
  },
  splitRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6
  },
  splitColKm: {
    width: 26
  },
  splitColPace: {
    width: 48
  },
  splitColBar: {
    flex: 1,
    marginHorizontal: 8
  },
  splitColNum: {
    width: 34,
    textAlign: "right"
  },
  splitVal: {
    fontSize: 13,
    fontWeight: "600",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  splitMuted: {
    fontSize: 12,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  splitBarFill: {
    height: 14,
    borderRadius: 2,
    backgroundColor: CHART_BLUE
  },
  roadRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 9,
    borderBottomWidth: 1
  },
  roadText: {
    fontSize: 13,
    fontWeight: "500"
  },
  shareBtn: {
    marginTop: 18,
    height: 44,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6
  },
  shareBtnText: {
    fontSize: 14,
    fontWeight: "700"
  }
});
