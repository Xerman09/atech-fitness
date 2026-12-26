import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Stop } from "react-native-svg";
import { ATECH_COLORS } from "@atech/shared";

const palette = ATECH_COLORS.dark;

export interface RouteMiniMapProps {
  coordinates: [number, number][];
  strokeColor?: string;
  height?: number;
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
  height = 112
}: RouteMiniMapProps): React.JSX.Element {
  const width = 340;
  const padX = 28;
  const padY = 20;

  let mapped: [number, number][] = [
    [28, height - 24],
    [110, 32],
    [210, 62],
    [312, 28]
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
    <View style={[styles.container, { height }]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <LinearGradient id="mapBgGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#0C1426" />
            <Stop offset="100%" stopColor="#131E34" />
          </LinearGradient>
        </Defs>

        {/* Subtle topographic contour rings */}
        <Ellipse
          cx={width * 0.72}
          cy={height * 0.55}
          rx={135}
          ry={58}
          fill="none"
          stroke="rgba(148, 163, 184, 0.06)"
          strokeWidth="1"
        />
        <Ellipse
          cx={width * 0.72}
          cy={height * 0.55}
          rx={92}
          ry={38}
          fill="none"
          stroke="rgba(148, 163, 184, 0.06)"
          strokeWidth="1"
        />
        <Ellipse
          cx={width * 0.25}
          cy={height * 0.4}
          rx={84}
          ry={34}
          fill="none"
          stroke="rgba(148, 163, 184, 0.05)"
          strokeWidth="1"
        />

        {/* Soft luminous trail aura */}
        <Path
          d={smoothD}
          fill="none"
          stroke={strokeColor}
          strokeOpacity="0.20"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Crisp route line */}
        <Path
          d={smoothD}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Start and end precision markers */}
        <Circle cx={startPt[0]} cy={startPt[1]} r="7" fill={strokeColor} fillOpacity="0.18" />
        <Circle cx={startPt[0]} cy={startPt[1]} r="3.2" fill={palette.textPrimary} />

        <Circle cx={endPt[0]} cy={endPt[1]} r="8" fill={strokeColor} fillOpacity="0.22" />
        <Circle cx={endPt[0]} cy={endPt[1]} r="4" fill={strokeColor} stroke="#0B1120" strokeWidth="1.5" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: "#0B1324",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.10)",
    overflow: "hidden"
  }
});
