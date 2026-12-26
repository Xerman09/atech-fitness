import React, { useEffect, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ATECH_COLORS, ATECH_RADII, ATECH_SPACING } from "@atech/shared";
import { DEFAULT_BAGUIO_CENTER } from "../map/atech-dark-style";
import type { HeatmapSegment } from "./PersonalHeatmapView";
import { useMobileTheme } from "../theme/ThemeContext";

const palette = ATECH_COLORS.dark;

export interface PersonalHeatmapViewProps {
  cityLabel: string;
  totalKm: number;
  segments: HeatmapSegment[];
}

export function PersonalHeatmapView({
  cityLabel,
  totalKm,
  segments
}: PersonalHeatmapViewProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { mapStyleUrl, palette: theme, hairline } = useMobileTheme();

  useEffect(() => {
    let active = true;
    let mapInstance: { remove: () => void } | null = null;

    async function initMap() {
      if (!containerRef.current) return;
      const maplibregl = (await import("maplibre-gl")).default;
      if (!active || !containerRef.current) return;

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: mapStyleUrl,
        center: DEFAULT_BAGUIO_CENTER,
        zoom: 13.5,
        attributionControl: false
      });

      map.on("load", () => {
        const colors: Record<HeatmapSegment["intensity"], string> = {
          high: palette.amber,
          medium: palette.cyan,
          low: palette.emerald
        };

        (["low", "medium", "high"] as const).forEach((level) => {
          const features = segments
            .filter((s) => s.intensity === level)
            .map((s) => ({
              type: "Feature" as const,
              properties: { roadName: s.roadName },
              geometry: { type: "LineString" as const, coordinates: s.coordinates }
            }));

          map.addSource(`heatmap-${level}`, {
            type: "geojson",
            data: { type: "FeatureCollection", features }
          });

          map.addLayer({
            id: `heatmap-${level}-line`,
            type: "line",
            source: `heatmap-${level}`,
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": colors[level],
              "line-width": level === "high" ? 5 : 4,
              "line-opacity": 0.92
            }
          });
        });
      });

      mapInstance = map;
    }

    void initMap();
    return () => {
      active = false;
      mapInstance?.remove();
    };
  }, [segments, mapStyleUrl]);

  return (
    <View style={[styles.wrapper, { borderColor: hairline, backgroundColor: theme.background }]}>
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
      <View style={[styles.badge, { backgroundColor: theme.surface, borderColor: hairline }]}>
        <Text style={[styles.badgeText, { color: theme.textPrimary }]}>
          {cityLabel.toUpperCase()} HEATMAP · {totalKm.toFixed(1)} KM
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    height: 210,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.14)",
    marginBottom: 16,
    backgroundColor: palette.background
  },
  badge: {
    position: "absolute",
    top: ATECH_SPACING.sm,
    left: ATECH_SPACING.sm,
    backgroundColor: "rgba(15, 23, 42, 0.88)",
    borderColor: "rgba(148, 163, 184, 0.18)",
    borderWidth: 1,
    borderRadius: ATECH_RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 5
  },
  badgeText: {
    color: palette.textPrimary,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.3
  }
});
