import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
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
import { AlertTriangle, Check, Pause, Play, Radio } from "lucide-react-native";
import { LiveVectorMap } from "../../src/components/LiveVectorMap";
import { computeRouteStats } from "../../src/gps/tracker";
import { speakKilometerSplit } from "../../src/audio/speech-cues";

const palette = ATECH_COLORS.dark;

// Authentic Baguio City Session Rd -> Burnham Park -> Leonard Wood curve
const BAGUIO_LIVE_TRACK: GpsPoint[] = [
  { lat: 16.4136, lng: 120.5964, altitudeM: 1470, speedMps: 3.0, timestampMs: Date.now() - 480000 },
  { lat: 16.4126, lng: 120.5973, altitudeM: 1478, speedMps: 3.1, timestampMs: Date.now() - 420000 },
  { lat: 16.4114, lng: 120.5983, altitudeM: 1488, speedMps: 3.1, timestampMs: Date.now() - 360000 },
  { lat: 16.4102, lng: 120.5994, altitudeM: 1495, speedMps: 3.2, timestampMs: Date.now() - 300000 },
  { lat: 16.4096, lng: 120.5968, altitudeM: 1492, speedMps: 3.2, timestampMs: Date.now() - 240000 },
  { lat: 16.4106, lng: 120.5949, altitudeM: 1498, speedMps: 3.1, timestampMs: Date.now() - 180000 },
  { lat: 16.4119, lng: 120.5934, altitudeM: 1506, speedMps: 3.0, timestampMs: Date.now() - 120000 },
  { lat: 16.4131, lng: 120.5923, altitudeM: 1515, speedMps: 3.1, timestampMs: Date.now() - 60000 },
  { lat: 16.4141, lng: 120.5942, altitudeM: 1524, speedMps: 3.2, timestampMs: Date.now() }
];

export default function LiveTrackScreen(): React.JSX.Element {
  const [points] = useState<GpsPoint[]>(BAGUIO_LIVE_TRACK);
  const [isPaused, setIsPaused] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const lastAnnouncedKmRef = useRef<number>(0);

  const stats = useMemo(() => computeRouteStats(points), [points]);

  useEffect(() => {
    const completedKm = Math.floor(stats.distanceM / 1000);
    if (completedKm > lastAnnouncedKmRef.current) {
      lastAnnouncedKmRef.current = completedKm;
      speakKilometerSplit(completedKm, stats.avgPaceSecKm);
    }
  }, [stats.distanceM, stats.avgPaceSecKm]);

  return (
    <View style={styles.container}>
      <LiveVectorMap points={points} followUser={!isPaused} zoomLevel={15.1} />

      {/* Minimal Floating Top Road Pill */}
      <View style={styles.topBar}>
        <View style={styles.roadPill}>
          <Radio color={palette.emerald} size={13} />
          <Text style={styles.roadPillText}>Session Rd, Baguio</Text>
          <View style={styles.gpsDot} />
        </View>
      </View>

      {/* Calm Frosted Telemetry Sheet */}
      <View style={styles.hudSheet}>
        <View style={styles.heroRow}>
          <View>
            <Text style={styles.heroLabel}>DISTANCE</Text>
            <View style={styles.heroValueRow}>
              <Text style={styles.heroValue}>{formatDistance(stats.distanceM, false)}</Text>
              <Text style={styles.heroUnit}>km</Text>
            </View>
          </View>
          <View style={styles.statusChip}>
            <Text style={[styles.statusChipText, isPaused && { color: palette.amber }]}>
              {isPaused ? "Paused" : "GPS Locked"}
            </Text>
          </View>
        </View>

        <View style={styles.subMetrics}>
          <View style={styles.subCell}>
            <Text style={styles.subLabel}>Pace</Text>
            <Text style={styles.subValue}>{formatPace(stats.avgPaceSecKm, false)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.subCell}>
            <Text style={styles.subLabel}>Elapsed</Text>
            <Text style={styles.subValue}>{formatDuration(stats.durationSec)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.subCell}>
            <Text style={styles.subLabel}>Elevation</Text>
            <Text style={styles.subValue}>{formatElevation(stats.elevationGainM)}</Text>
          </View>
        </View>

        <View style={styles.controlsRow}>
          <Pressable
            onPress={() => setIsPaused((v) => !v)}
            style={[styles.btn, styles.secondaryBtn]}
            accessibilityLabel={isPaused ? "Resume Run" : "Pause Run"}
          >
            {isPaused ? (
              <Play color={palette.textPrimary} size={17} />
            ) : (
              <Pause color={palette.textPrimary} size={17} />
            )}
            <Text style={styles.secondaryBtnText}>{isPaused ? "Resume" : "Pause"}</Text>
          </Pressable>

          <Pressable
            onPress={() => setIsPaused(true)}
            style={[styles.btn, styles.primaryBtn]}
            accessibilityLabel="Finish Run"
          >
            <Check color={palette.background} size={17} strokeWidth={2.5} />
            <Text style={styles.primaryBtnText}>Finish</Text>
          </Pressable>

          <Pressable
            onPress={() => setSosActive((v) => !v)}
            style={[styles.sosBtn, sosActive && styles.sosBtnActive]}
            accessibilityLabel="Emergency SOS Beacon"
          >
            <AlertTriangle color={sosActive ? "#FFFFFF" : palette.sos} size={17} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background
  },
  topBar: {
    position: "absolute",
    top: 16,
    left: 16,
    right: 16,
    alignItems: "center"
  },
  roadPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(15, 23, 42, 0.88)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.18)",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  roadPillText: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: "600"
  },
  gpsDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: palette.emerald
  },
  hudSheet: {
    position: "absolute",
    left: 14,
    right: 14,
    bottom: 14,
    backgroundColor: "rgba(15, 23, 42, 0.94)",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.14)",
    padding: 20
  },
  heroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start"
  },
  heroLabel: {
    color: palette.textMuted,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1
  },
  heroValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
    marginTop: 2
  },
  heroValue: {
    color: palette.textPrimary,
    fontSize: 40,
    fontWeight: "700",
    letterSpacing: -1,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  heroUnit: {
    color: palette.textSecondary,
    fontSize: 16,
    fontWeight: "500"
  },
  statusChip: {
    backgroundColor: "rgba(30, 41, 59, 0.9)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5
  },
  statusChipText: {
    color: palette.emerald,
    fontSize: 11,
    fontWeight: "600"
  },
  subMetrics: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(148, 163, 184, 0.12)"
  },
  subCell: {
    flex: 1
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: "rgba(148, 163, 184, 0.12)",
    marginHorizontal: 10
  },
  subLabel: {
    color: palette.textMuted,
    fontSize: 11
  },
  subValue: {
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: "700",
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  controlsRow: {
    flexDirection: "row",
    gap: ATECH_SPACING.xs
  },
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    height: 46,
    borderRadius: 999
  },
  secondaryBtn: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.16)"
  },
  secondaryBtnText: {
    color: palette.textPrimary,
    fontSize: 14,
    fontWeight: "600"
  },
  primaryBtn: {
    backgroundColor: palette.emerald
  },
  primaryBtnText: {
    color: palette.background,
    fontSize: 14,
    fontWeight: "700"
  },
  sosBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "rgba(244, 63, 94, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(244, 63, 94, 0.35)",
    alignItems: "center",
    justifyContent: "center"
  },
  sosBtnActive: {
    backgroundColor: palette.sos,
    borderColor: palette.sos
  }
});
