import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, Ellipse, Line, LinearGradient, Path, Stop } from "react-native-svg";
import { ATECH_COLORS } from "@atech/shared";

const palette = ATECH_COLORS.dark;

export interface RouteMiniMapProps {
  coordinates: [number, number][];
  strokeColor?: string;
  height?: number;
  fullBleed?: boolean;
  roadBadge?: string;
}

function buildSmoothPath(pts: [number, number][]): string {
  if (pts.length < 2) return "";
  let d = `M ${pts[0]![0]} ${pts[0]![1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[Math.min(pts.length - 1, i + 2)]!;

    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

export function RouteMiniMap({
  coordinates,
  strokeColor = palette.emerald,
  height = 176,
  fullBleed = false,
  roadBadge
}: RouteMiniMapProps): React.JSX.Element {
  const width = 400;
  const padX = 44;
  const padY = 28;

  let mapped: [number, number][] = [
    [44, height - 30],
    [140, 42],
    [250, 86],
    [356, 36]
  ];

  if (coordinates.length >= 2) {
    const lngs = coordinates.map((c) => c[0]);
    const lats = coordinates.map((c) => c[1]);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const spanLng = Math.max(maxLng - minLng, 0.0001);
    const spanLat = Math.max(maxLat - minLat, 0.0001);

    mapped = coordinates.map(([lng, lat]): [number, number] => {
      const x = padX + ((lng - minLng) / spanLng) * (width - padX * 2);
      const y = height - padY - ((lat - minLat) / spanLat) * (height - padY * 2);
      return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
    });
  }

  const smoothD = buildSmoothPath(mapped);
  const startPt = mapped[0]!;
  const endPt = mapped[mapped.length - 1]!;

  return (
    <View style={[styles.container, fullBleed && styles.fullBleed, { height }]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <LinearGradient id="stravaMapGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#0C1426" />
            <Stop offset="100%" stopColor="#121E36" />
          </LinearGradient>
        </Defs>

        {/* Subtle topographic terrain lines + secondary streets */}
        <Line x1="0" y1={height * 0.25} x2={width} y2={height * 0.42} stroke="rgba(148,163,184,0.06)" strokeWidth="1" />
        <Line x1="0" y1={height * 0.72} x2={width} y2={height * 0.56} stroke="rgba(148,163,184,0.06)" strokeWidth="1" />
        <Line x1={width * 0.28} y1="0" x2={width * 0.36} y2={height} stroke="rgba(148,163,184,0.06)" strokeWidth="1" />
        <Line x1={width * 0.72} y1="0" x2={width * 0.64} y2={height} stroke="rgba(148,163,184,0.06)" strokeWidth="1" />

        <Ellipse
          cx={width * 0.68}
          cy={height * 0.52}
          rx={155}
          ry={72}
          fill="none"
          stroke="rgba(148, 163, 184, 0.07)"
          strokeWidth="1"
        />
        <Ellipse
          cx={width * 0.68}
          cy={height * 0.52}
          rx={102}
          ry={46}
          fill="none"
          stroke="rgba(148, 163, 184, 0.06)"
          strokeWidth="1"
        />

        {/* Luminous route aura */}
        <Path
          d={smoothD}
          fill="none"
          stroke={strokeColor}
          strokeOpacity="0.22"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Strava-crisp GPS polyline */}
        <Path
          d={smoothD}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Start dot (emerald/white) & Finish dot */}
        <Circle cx={startPt[0]} cy={startPt[1]} r="5" fill="#10B981" stroke="#F8FAFC" strokeWidth="2" />
        <Circle cx={endPt[0]} cy={endPt[1]} r="5.5" fill="#0F172A" stroke="#F8FAFC" strokeWidth="2.5" />
      </Svg>

      {roadBadge && (
        <View style={styles.roadBadge}>
          <Text style={styles.roadBadgeText}>{roadBadge}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: "#0B1324",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.10)",
    overflow: "hidden"
  },
  fullBleed: {
    borderRadius: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.08)"
  },
  roadBadge: {
    position: "absolute",
    left: 12,
    bottom: 10,
    backgroundColor: "rgba(15, 23, 42, 0.84)",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.14)"
  },
  roadBadgeText: {
    color: palette.textSecondary,
    fontSize: 10,
    fontWeight: "600"
  }
});
