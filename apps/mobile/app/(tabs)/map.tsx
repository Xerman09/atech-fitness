import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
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
import { useLocalData } from "../../src/store/LocalDataContext";

const palette = ATECH_COLORS.dark;

type TrackSport = "Walk" | "Run" | "Trail";

const BAGUIO_WAYPOINTS: [number, number, number][] = [
  [120.5964, 16.4136, 1470],
  [120.5973, 16.4126, 1478],
  [120.5983, 16.4114, 1488],
  [120.5994, 16.4102, 1495],
  [120.5968, 16.4096, 1492],
  [120.5949, 16.4106, 1498],
  [120.5934, 16.4119, 1506],
  [120.5923, 16.4131, 1515],
  [120.5942, 16.4141, 1524],
  [120.596, 16.4134, 1528],
  [120.5982, 16.4128, 1534],
  [120.6005, 16.4118, 1542]
];

export default function LiveTrackScreen(): React.JSX.Element {
  const router = useRouter();
  const { saveLocalActivity } = useLocalData();
  const [sport, setSport] = useState<TrackSport>("Walk");
  const [isRecording, setIsRecording] = useState(true);
  const [sosActive, setSosActive] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(480);
  const [waypointCount, setWaypointCount] = useState(8);
  const lastAnnouncedKmRef = useRef<number>(0);

  const points: GpsPoint[] = useMemo(() => {
    const slice = BAGUIO_WAYPOINTS.slice(0, waypointCount);
    const now = Date.now();
    return slice.map(([lng, lat, alt], idx) => ({
      lat,
      lng,
      altitudeM: alt,
      speedMps: sport === "Walk" ? 1.5 : 3.1,
      timestampMs: now - (slice.length - 1 - idx) * 60000
    }));
  }, [waypointCount, sport]);

  useEffect(() => {
    if (!isRecording) return;
    const timer = setInterval(() => {
      setElapsedSec((s) => s + 1);
      setWaypointCount((c) => (c < BAGUIO_WAYPOINTS.length ? c : c));
    }, 1000);
    return () => clearInterval(timer);
  }, [isRecording]);

  const stats = useMemo(() => computeRouteStats(points), [points]);
  const liveDistanceM = stats.distanceM + (elapsedSec - 480) * (sport === "Walk" ? 1.4 : 3.0);
  const livePaceSecKm = liveDistanceM > 10 ? elapsedSec / (liveDistanceM / 1000) : 0;
  const liveSteps = Math.round(liveDistanceM * (sport === "Walk" ? 1.32 : 1.06));

  useEffect(() => {
    const completedKm = Math.floor(liveDistanceM / 1000);
    if (completedKm > lastAnnouncedKmRef.current) {
      lastAnnouncedKmRef.current = completedKm;
      speakKilometerSplit(completedKm, livePaceSecKm);
    }
  }, [liveDistanceM, livePaceSecKm]);

  return (
    <View style={styles.container}>
      <LiveVectorMap points={points} followUser={isRecording} zoomLevel={15.1} />

      {/* Top Floating Road & Sport Switcher */}
      <View style={styles.topBar}>
        <View style={styles.roadPill}>
          <Radio color={palette.emerald} size={13} />
          <Text style={styles.roadPillText}>Session Rd, Baguio</Text>
          <View style={[styles.gpsDot, !isRecording && { backgroundColor: palette.amber }]} />
        </View>

        <View style={styles.sportRow}>
          {(["Walk", "Run", "Trail"] as const).map((item) => {
            const active = sport === item;
            return (
              <Pressable
                key={item}
                onPress={() => setSport(item)}
                style={[styles.sportChip, active && styles.sportChipActive]}
              >
                <Text style={[styles.sportChipText, active && styles.sportChipTextActive]}>
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Calm Frosted Telemetry Sheet */}
      <View style={styles.hudSheet}>
        <View style={styles.heroRow}>
          <View>
            <Text style={styles.heroLabel}>{sport.toUpperCase()} DISTANCE</Text>
            <View style={styles.heroValueRow}>
              <Text style={styles.heroValue}>{formatDistance(liveDistanceM, false)}</Text>
              <Text style={styles.heroUnit}>km</Text>
            </View>
          </View>
          <View style={styles.statusChip}>
            <Text style={[styles.statusChipText, !isRecording && { color: palette.amber }]}>
              {isRecording ? "Live 1Hz" : "Paused"}
            </Text>
          </View>
        </View>

        <View style={styles.subMetrics}>
          <View style={styles.subCell}>
            <Text style={styles.subLabel}>{sport === "Walk" ? "Steps" : "Pace"}</Text>
            <Text style={styles.subValue}>
              {sport === "Walk" ? liveSteps.toLocaleString() : formatPace(livePaceSecKm, false)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.subCell}>
            <Text style={styles.subLabel}>Elapsed</Text>
            <Text style={styles.subValue}>{formatDuration(elapsedSec)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.subCell}>
            <Text style={styles.subLabel}>Elevation</Text>
            <Text style={styles.subValue}>{formatElevation(stats.elevationGainM)}</Text>
          </View>
        </View>

        <View style={styles.controlsRow}>
          <Pressable
            onPress={() => setIsRecording((v) => !v)}
            style={[styles.btn, styles.secondaryBtn]}
            accessibilityLabel={isRecording ? "Pause Session" : "Resume Session"}
          >
            {isRecording ? (
              <Pause color={palette.textPrimary} size={17} />
            ) : (
              <Play color={palette.textPrimary} size={17} />
            )}
            <Text style={styles.secondaryBtnText}>{isRecording ? "Pause" : "Resume"}</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setIsRecording(false);
              saveLocalActivity({
                sport: sport.toLowerCase() as "walk" | "run" | "trail",
                distanceM: liveDistanceM,
                durationSec: elapsedSec,
                elevationGainM: stats.elevationGainM,
                steps: liveSteps,
                coordinates: points.map((pt) => [pt.lng, pt.lat]),
                roads: ["Session Rd", "Burnham Park Loop"]
              });
              setElapsedSec(480);
              router.replace("/(tabs)/feed");
            }}
            style={[styles.btn, styles.primaryBtn]}
            accessibilityLabel="Finish Session"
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
    alignItems: "center",
    gap: 8
  },
  roadPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(15, 23, 42, 0.90)",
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
  sportRow: {
    flexDirection: "row",
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.14)",
    padding: 3,
    gap: 2
  },
  sportChip: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999
  },
  sportChipActive: {
    backgroundColor: palette.surface
  },
  sportChipText: {
    color: palette.textMuted,
    fontSize: 11,
    fontWeight: "600"
  },
  sportChipTextActive: {
    color: palette.textPrimary
  },
  hudSheet: {
    position: "absolute",
    left: 14,
    right: 14,
    bottom: 14,
    backgroundColor: "rgba(15, 23, 42, 0.95)",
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
