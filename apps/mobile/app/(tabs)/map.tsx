import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  ATECH_COLORS,
  ATECH_RADII,
  ATECH_SPACING,
  ATECH_TYPOGRAPHY,
  formatDistance,
  formatDuration,
  formatElevation,
  formatPace,
  type GpsPoint
} from "@atech/shared";
import { AlertTriangle, CheckCircle2, Pause, Play, Radio, Volume2 } from "lucide-react-native";
import { LiveVectorMap } from "../../src/components/LiveVectorMap";
import { computeRouteStats } from "../../src/gps/tracker";
import { speakKilometerSplit } from "../../src/audio/speech-cues";

const palette = ATECH_COLORS.dark;

const SAMPLE_BAGUIO_TRACK: GpsPoint[] = [
  { lat: 16.412, lng: 120.596, altitudeM: 1470, speedMps: 3.1, timestampMs: Date.now() - 180000 },
  { lat: 16.4132, lng: 120.5971, altitudeM: 1482, speedMps: 3.2, timestampMs: Date.now() - 120000 },
  { lat: 16.4145, lng: 120.5984, altitudeM: 1495, speedMps: 3.0, timestampMs: Date.now() - 60000 },
  { lat: 16.4158, lng: 120.5992, altitudeM: 1510, speedMps: 3.1, timestampMs: Date.now() }
];

export default function LiveTrackScreen(): React.JSX.Element {
  const [points, setPoints] = useState<GpsPoint[]>(SAMPLE_BAGUIO_TRACK);
  const [isPaused, setIsPaused] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const [currentRoad] = useState("ON: SESSION RD, BAGUIO");
  const [liveCheer] = useState("CHEER: \"Push last 5K!\" — M.S.");
  const lastAnnouncedKmRef = useRef<number>(0);

  const stats = useMemo(() => computeRouteStats(points), [points]);

  useEffect(() => {
    const completedKm = Math.floor(stats.distanceM / 1000);
    if (completedKm > lastAnnouncedKmRef.current) {
      lastAnnouncedKmRef.current = completedKm;
      speakKilometerSplit(completedKm, stats.avgPaceSecKm);
    }
  }, [stats.distanceM, stats.avgPaceSecKm]);

  const handleFinishRun = () => {
    setIsPaused(true);
    setPoints((prev) => prev);
  };

  return (
    <View style={styles.container}>
      <LiveVectorMap points={points} followUser={!isPaused} />

      <View style={styles.topOverlay}>
        <View style={styles.roadPill}>
          <Radio color={palette.emerald} size={14} />
          <Text style={styles.roadPillText}>{currentRoad}</Text>
        </View>

        <View style={styles.cheerBanner}>
          <Volume2 color={palette.cyan} size={14} />
          <Text style={styles.cheerText}>{liveCheer}</Text>
        </View>
      </View>

      <View style={styles.hudSheet}>
        <View style={styles.raceStrip}>
          <Text style={styles.raceStripText}>BAGUIO VIRTUAL 21K • RANK #14</Text>
          <Text style={[styles.gpsStatus, { color: isPaused ? palette.amber : palette.emerald }]}>
            {isPaused ? "PAUSED" : "GPS LOCK"}
          </Text>
        </View>

        <View style={styles.metricsGrid}>
          <View style={styles.metricCell}>
            <Text style={styles.metricLabel}>DIST</Text>
            <Text style={styles.metricValue}>{formatDistance(stats.distanceM, false)}</Text>
            <Text style={styles.metricUnit}>km</Text>
          </View>
          <View style={styles.metricCell}>
            <Text style={styles.metricLabel}>PACE</Text>
            <Text style={styles.metricValue}>{formatPace(stats.avgPaceSecKm, false)}</Text>
            <Text style={styles.metricUnit}>/km</Text>
          </View>
          <View style={styles.metricCell}>
            <Text style={styles.metricLabel}>TIME</Text>
            <Text style={styles.metricValue}>{formatDuration(stats.durationSec)}</Text>
            <Text style={styles.metricUnit}>elap</Text>
          </View>
          <View style={styles.metricCell}>
            <Text style={styles.metricLabel}>ELEV</Text>
            <Text style={styles.metricValue}>{formatElevation(stats.elevationGainM).replace(" m", "")}</Text>
            <Text style={styles.metricUnit}>m</Text>
          </View>
        </View>

        <View style={styles.controlsRow}>
          <Pressable
            onPress={() => setIsPaused((v) => !v)}
            style={[styles.controlBtn, styles.pauseBtn]}
            accessibilityLabel={isPaused ? "Resume Run" : "Pause Run"}
          >
            {isPaused ? (
              <Play color={palette.textPrimary} size={18} />
            ) : (
              <Pause color={palette.textPrimary} size={18} />
            )}
            <Text style={styles.controlText}>{isPaused ? "RESUME" : "PAUSE"}</Text>
          </Pressable>

          <Pressable
            onPress={handleFinishRun}
            style={[styles.controlBtn, styles.finishBtn]}
            accessibilityLabel="Finish Run"
          >
            <CheckCircle2 color={palette.background} size={18} />
            <Text style={[styles.controlText, { color: palette.background }]}>FINISH</Text>
          </Pressable>

          <Pressable
            onPress={() => setSosActive((v) => !v)}
            style={[styles.controlBtn, styles.sosBtn]}
            accessibilityLabel="Emergency SOS Beacon"
          >
            <AlertTriangle color="#FFFFFF" size={18} />
            <Text style={styles.controlText}>{sosActive ? "SOS ON" : "SOS"}</Text>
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
  topOverlay: {
    position: "absolute",
    top: ATECH_SPACING.md,
    left: ATECH_SPACING.md,
    right: ATECH_SPACING.md,
    gap: ATECH_SPACING.xs
  },
  roadPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 6,
    backgroundColor: "rgba(15, 23, 42, 0.90)",
    borderColor: palette.emerald,
    borderWidth: 1,
    borderRadius: ATECH_RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  roadPillText: {
    color: palette.textPrimary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8
  },
  cheerBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(30, 41, 59, 0.92)",
    borderColor: palette.cyan,
    borderWidth: 1,
    borderRadius: ATECH_RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  cheerText: {
    color: palette.cyan,
    fontSize: 12,
    fontWeight: "600"
  },
  hudSheet: {
    position: "absolute",
    left: ATECH_SPACING.sm,
    right: ATECH_SPACING.sm,
    bottom: ATECH_SPACING.sm,
    backgroundColor: "rgba(15, 23, 42, 0.95)",
    borderRadius: ATECH_RADII.xl,
    borderWidth: 1,
    borderColor: palette.border,
    padding: ATECH_SPACING.md
  },
  raceStrip: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: ATECH_SPACING.sm
  },
  raceStripText: {
    color: palette.amber,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8
  },
  gpsStatus: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8
  },
  metricsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: ATECH_SPACING.md
  },
  metricCell: {
    alignItems: "center",
    flex: 1
  },
  metricLabel: {
    color: palette.textMuted,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8
  },
  metricValue: {
    color: palette.textPrimary,
    fontSize: 20,
    fontWeight: "800",
    marginTop: 2,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  metricUnit: {
    color: palette.textSecondary,
    fontSize: 11
  },
  controlsRow: {
    flexDirection: "row",
    gap: ATECH_SPACING.xs
  },
  controlBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: ATECH_RADII.pill
  },
  pauseBtn: {
    backgroundColor: palette.surfaceElevated,
    borderWidth: 1,
    borderColor: palette.border
  },
  finishBtn: {
    backgroundColor: palette.emerald
  },
  sosBtn: {
    backgroundColor: palette.sos
  },
  controlText: {
    color: palette.textPrimary,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.6
  }
});
