import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Ellipse, Line, Path } from "react-native-svg";
import { useMobileTheme } from "../theme/ThemeContext";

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
  strokeColor,
  height = 176,
  fullBleed = false,
  roadBadge
}: RouteMiniMapProps): React.JSX.Element {
  const { isDark, palette, hairline } = useMobileTheme();
  const activeStroke = strokeColor ?? palette.emerald;
  const mapBg = isDark ? "#0B1324" : "#EDF2F7";
  const contourStroke = isDark ? "rgba(148,163,184,0.07)" : "rgba(15,23,42,0.08)";
  const badgeBg = isDark ? "rgba(15, 23, 42, 0.84)" : "rgba(255, 255, 255, 0.90)";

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
    <View
      style={[
        styles.container,
        { backgroundColor: mapBg, borderColor: hairline, height },
        fullBleed && styles.fullBleed
      ]}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
        <Line x1="0" y1={height * 0.25} x2={width} y2={height * 0.42} stroke={contourStroke} strokeWidth="1" />
        <Line x1="0" y1={height * 0.72} x2={width} y2={height * 0.56} stroke={contourStroke} strokeWidth="1" />
        <Line x1={width * 0.28} y1="0" x2={width * 0.36} y2={height} stroke={contourStroke} strokeWidth="1" />
        <Line x1={width * 0.72} y1="0" x2={width * 0.64} y2={height} stroke={contourStroke} strokeWidth="1" />

        <Ellipse cx={width * 0.68} cy={height * 0.52} rx={155} ry={72} fill="none" stroke={contourStroke} strokeWidth="1" />
        <Ellipse cx={width * 0.68} cy={height * 0.52} rx={102} ry={46} fill="none" stroke={contourStroke} strokeWidth="1" />

        <Path
          d={smoothD}
          fill="none"
          stroke={activeStroke}
          strokeOpacity={isDark ? "0.22" : "0.18"}
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d={smoothD}
          fill="none"
          stroke={activeStroke}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <Circle cx={startPt[0]} cy={startPt[1]} r="5" fill={palette.emerald} stroke="#FFFFFF" strokeWidth="2" />
        <Circle
          cx={endPt[0]}
          cy={endPt[1]}
          r="5.5"
          fill={isDark ? "#0F172A" : "#FFFFFF"}
          stroke={isDark ? "#F8FAFC" : "#0F172A"}
          strokeWidth="2.5"
        />
      </Svg>

      {roadBadge && (
        <View style={[styles.roadBadge, { backgroundColor: badgeBg, borderColor: hairline }]}>
          <Text style={[styles.roadBadgeText, { color: palette.textSecondary }]}>{roadBadge}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden"
  },
  fullBleed: {
    borderRadius: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderTopWidth: 1,
    borderBottomWidth: 1
  },
  roadBadge: {
    position: "absolute",
    left: 12,
    bottom: 10,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1
  },
  roadBadgeText: {
    fontSize: 10,
    fontWeight: "600"
  }
});
