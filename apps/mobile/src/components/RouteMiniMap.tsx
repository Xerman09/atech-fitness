import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Line, Polyline } from "react-native-svg";
import { ATECH_COLORS, ATECH_RADII } from "@atech/shared";

const palette = ATECH_COLORS.dark;

export interface RouteMiniMapProps {
  coordinates: [number, number][];
  strokeColor?: string;
  height?: number;
}

export function RouteMiniMap({
  coordinates,
  strokeColor = palette.emerald,
  height = 112
}: RouteMiniMapProps): React.JSX.Element {
  const width = 320;
  const pad = 16;

  let pointsAttr = "24,84 96,42 184,64 268,26 296,52";
  let startPt: [number, number] = [24, 84];
  let endPt: [number, number] = [296, 52];

  if (coordinates.length >= 2) {
    const lngs = coordinates.map((c) => c[0]);
    const lats = coordinates.map((c) => c[1]);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const spanLng = Math.max(maxLng - minLng, 0.0001);
    const spanLat = Math.max(maxLat - minLat, 0.0001);

    const mapped = coordinates.map(([lng, lat]): [number, number] => {
      const x = pad + ((lng - minLng) / spanLng) * (width - pad * 2);
      const y = height - pad - ((lat - minLat) / spanLat) * (height - pad * 2);
      return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
    });
    pointsAttr = mapped.map(([x, y]) => `${x},${y}`).join(" ");
    startPt = mapped[0]!;
    endPt = mapped[mapped.length - 1]!;
  }

  return (
    <View style={[styles.container, { height }]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
        <Line x1="0" y1={height * 0.33} x2={width} y2={height * 0.33} stroke="#1E293B" strokeWidth="1" />
        <Line x1="0" y1={height * 0.66} x2={width} y2={height * 0.66} stroke="#1E293B" strokeWidth="1" />
        <Line x1={width * 0.33} y1="0" x2={width * 0.33} y2={height} stroke="#1E293B" strokeWidth="1" />
        <Line x1={width * 0.66} y1="0" x2={width * 0.66} y2={height} stroke="#1E293B" strokeWidth="1" />
        <Polyline
          points={pointsAttr}
          fill="none"
          stroke={strokeColor}
          strokeOpacity="0.28"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Polyline
          points={pointsAttr}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx={startPt[0]} cy={startPt[1]} r="4" fill={palette.cyan} />
        <Circle cx={endPt[0]} cy={endPt[1]} r="4.5" fill={strokeColor} stroke="#F8FAFC" strokeWidth="1.5" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: palette.background,
    borderRadius: ATECH_RADII.md,
    borderWidth: 1,
    borderColor: palette.border,
    overflow: "hidden"
  }
});
