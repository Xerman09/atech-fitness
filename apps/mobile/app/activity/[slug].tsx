import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ATECH_COLORS,
  ATECH_SPACING,
  ATECH_TYPOGRAPHY,
  formatDistance,
  formatDuration,
  formatElevation,
  formatPace,
  type GpsPoint
} from "@atech/shared";
import { ArrowUpRight, MapPin, ShieldCheck } from "lucide-react-native";
import { LiveVectorMap } from "../../src/components/LiveVectorMap";
import { PERSONAL_ACTIVITIES } from "../../src/components/ActivityFeedList";

const palette = ATECH_COLORS.dark;

export default function ActivityDetailScreen(): React.JSX.Element {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const router = useRouter();

  const activity =
    PERSONAL_ACTIVITIES.find((a) => a.slug === slug) ?? PERSONAL_ACTIVITIES[0]!;

  const mapPoints: GpsPoint[] = activity.coordinates.map(([lng, lat], i) => ({
    lat,
    lng,
    timestampMs: Date.now() - (activity.coordinates.length - i) * 60000
  }));

  const splits = [
    { km: 1, pace: activity.avgPaceSecKm + 8, elev: 14 },
    { km: 2, pace: activity.avgPaceSecKm + 2, elev: 12 },
    { km: 3, pace: activity.avgPaceSecKm - 6, elev: -4 },
    { km: 4, pace: activity.avgPaceSecKm - 2, elev: 18 }
  ];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Interactive MapLibre Hero */}
      <View style={styles.mapWrap}>
        <LiveVectorMap points={mapPoints} followUser={false} zoomLevel={14.6} />
        <View style={styles.privacyPill}>
          <ShieldCheck color={palette.emerald} size={13} />
          <Text style={styles.privacyText}>500m Privacy Zone Masked</Text>
        </View>
      </View>

      {/* Title & Metadata */}
      <View style={styles.headerBlock}>
        <Text style={styles.metaText}>
          {activity.sport.toUpperCase()} · {activity.timestampLabel} · {activity.city}
        </Text>
        <Text style={styles.title}>{activity.title}</Text>
      </View>

      {/* Hairline Telemetry Grid */}
      <View style={styles.metricsStrip}>
        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Distance</Text>
          <Text style={[styles.metricValue, { color: palette.emerald }]}>
            {formatDistance(activity.distanceM)}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>
            {activity.sport === "walk" ? "Steps" : "Avg Pace"}
          </Text>
          <Text style={styles.metricValue}>
            {activity.sport === "walk"
              ? activity.steps.toLocaleString()
              : formatPace(activity.avgPaceSecKm, false)}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Duration</Text>
          <Text style={styles.metricValue}>{formatDuration(activity.durationSec)}</Text>
        </View>
      </View>

      <View style={styles.secondaryStrip}>
        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Elevation Gain</Text>
          <Text style={styles.metricValue}>{formatElevation(activity.elevationGainM)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.metricCell}>
          <Text style={styles.metricLabel}>Total Steps</Text>
          <Text style={styles.metricValue}>{activity.steps.toLocaleString()}</Text>
        </View>
      </View>

      {/* Stored Roads Traversed */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Roads Traversed</Text>
        {activity.roads.map((road, idx) => (
          <View key={road} style={styles.roadRow}>
            <MapPin color={palette.emerald} size={14} />
            <Text style={styles.roadText}>
              0{idx + 1} · {road}
            </Text>
          </View>
        ))}
      </View>

      {/* Kilometer Splits */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kilometer Splits</Text>
        {splits.map((s) => (
          <View key={s.km} style={styles.splitRow}>
            <Text style={styles.splitKm}>KM 0{s.km}</Text>
            <View style={styles.splitBarTrack}>
              <View style={[styles.splitBarFill, { width: `${70 + (4 - s.km) * 6}%` }]} />
            </View>
            <Text style={styles.splitPace}>{formatPace(s.pace, false)}</Text>
            <Text style={styles.splitElev}>{formatElevation(s.elev)}</Text>
          </View>
        ))}
      </View>

      {/* Share CTA */}
      <Pressable
        onPress={() =>
          router.push({ pathname: "/(tabs)/share", params: { slug: activity.slug } })
        }
        style={styles.shareBtn}
      >
        <Text style={styles.shareBtnText}>Open in Share Studio</Text>
        <ArrowUpRight color={palette.background} size={16} />
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background
  },
  content: {
    paddingBottom: 36
  },
  mapWrap: {
    height: 240,
    width: "100%",
    backgroundColor: "#0B1120"
  },
  privacyPill: {
    position: "absolute",
    left: 14,
    bottom: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(15, 23, 42, 0.88)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.16)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5
  },
  privacyText: {
    color: palette.textSecondary,
    fontSize: 11,
    fontWeight: "600"
  },
  headerBlock: {
    paddingHorizontal: ATECH_SPACING.lg,
    paddingTop: 18,
    paddingBottom: 14
  },
  metaText: {
    color: palette.textMuted,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.6
  },
  title: {
    color: palette.textPrimary,
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.4,
    marginTop: 4
  },
  metricsStrip: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: ATECH_SPACING.lg,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.10)"
  },
  secondaryStrip: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: ATECH_SPACING.lg,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.10)"
  },
  metricCell: {
    flex: 1
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: "rgba(148, 163, 184, 0.10)",
    marginHorizontal: 10
  },
  metricLabel: {
    color: palette.textMuted,
    fontSize: 11
  },
  metricValue: {
    color: palette.textPrimary,
    fontSize: 17,
    fontWeight: "700",
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  section: {
    paddingHorizontal: ATECH_SPACING.lg,
    paddingTop: 18
  },
  sectionTitle: {
    color: palette.textPrimary,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10
  },
  roadRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(148, 163, 184, 0.08)"
  },
  roadText: {
    color: palette.textSecondary,
    fontSize: 13,
    fontWeight: "500"
  },
  splitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 7
  },
  splitKm: {
    color: palette.textMuted,
    fontSize: 11,
    fontWeight: "600",
    width: 42,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  splitBarTrack: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    overflow: "hidden"
  },
  splitBarFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: palette.emerald
  },
  splitPace: {
    color: palette.textPrimary,
    fontSize: 12,
    fontWeight: "600",
    width: 40,
    textAlign: "right",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  splitElev: {
    color: palette.textMuted,
    fontSize: 11,
    width: 44,
    textAlign: "right",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  shareBtn: {
    marginHorizontal: ATECH_SPACING.lg,
    marginTop: 22,
    height: 46,
    borderRadius: 999,
    backgroundColor: palette.emerald,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6
  },
  shareBtnText: {
    color: palette.background,
    fontSize: 14,
    fontWeight: "700"
  }
});
