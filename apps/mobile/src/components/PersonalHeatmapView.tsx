import React from "react";
import { StyleSheet, Text, View } from "react-native";
import MapLibreGL from "@maplibre/maplibre-react-native";
import { ATECH_COLORS, ATECH_RADII, ATECH_SPACING } from "@atech/shared";
import { ATECH_MAPLIBRE_STYLE_URL, DEFAULT_BAGUIO_CENTER } from "../map/atech-dark-style";

const palette = ATECH_COLORS.dark;

export interface HeatmapSegment {
  id: string;
  roadName: string;
  intensity: "high" | "medium" | "low";
  coordinates: [number, number][];
}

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
  const highShape = {
    type: "FeatureCollection" as const,
    features: segments
      .filter((s) => s.intensity === "high")
      .map((s) => ({
        type: "Feature" as const,
        properties: { roadName: s.roadName },
        geometry: { type: "LineString" as const, coordinates: s.coordinates }
      }))
  };

  const mediumShape = {
    type: "FeatureCollection" as const,
    features: segments
      .filter((s) => s.intensity === "medium")
      .map((s) => ({
        type: "Feature" as const,
        properties: { roadName: s.roadName },
        geometry: { type: "LineString" as const, coordinates: s.coordinates }
      }))
  };

  const lowShape = {
    type: "FeatureCollection" as const,
    features: segments
      .filter((s) => s.intensity === "low")
      .map((s) => ({
        type: "Feature" as const,
        properties: { roadName: s.roadName },
        geometry: { type: "LineString" as const, coordinates: s.coordinates }
      }))
  };

  return (
    <View style={styles.wrapper}>
      <MapLibreGL.MapView
        style={styles.map}
        mapStyle={ATECH_MAPLIBRE_STYLE_URL}
        logoEnabled={false}
        attributionEnabled={false}
        compassEnabled={false}
      >
        <MapLibreGL.Camera zoomLevel={13.8} centerCoordinate={DEFAULT_BAGUIO_CENTER} />

        <MapLibreGL.ShapeSource id="heatmap-low" shape={lowShape}>
          <MapLibreGL.LineLayer
            id="heatmap-low-line"
            style={{ lineColor: palette.emerald, lineWidth: 4, lineOpacity: 0.85, lineCap: "round" }}
          />
        </MapLibreGL.ShapeSource>

        <MapLibreGL.ShapeSource id="heatmap-medium" shape={mediumShape}>
          <MapLibreGL.LineLayer
            id="heatmap-medium-line"
            style={{ lineColor: palette.cyan, lineWidth: 5, lineOpacity: 0.9, lineCap: "round" }}
          />
        </MapLibreGL.ShapeSource>

        <MapLibreGL.ShapeSource id="heatmap-high" shape={highShape}>
          <MapLibreGL.LineLayer
            id="heatmap-high-line"
            style={{ lineColor: palette.amber, lineWidth: 6, lineOpacity: 0.95, lineCap: "round" }}
          />
        </MapLibreGL.ShapeSource>
      </MapLibreGL.MapView>

      <View style={styles.badge}>
        <Text style={styles.badgeText}>
          {cityLabel.toUpperCase()} HEATMAP • {totalKm.toFixed(1)} KM
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    height: 220,
    borderRadius: ATECH_RADII.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: palette.border,
    marginBottom: ATECH_SPACING.md
  },
  map: {
    flex: 1
  },
  badge: {
    position: "absolute",
    top: ATECH_SPACING.sm,
    left: ATECH_SPACING.sm,
    backgroundColor: "rgba(15, 23, 42, 0.88)",
    borderColor: palette.amber,
    borderWidth: 1,
    borderRadius: ATECH_RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 5
  },
  badgeText: {
    color: palette.amber,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8
  }
});
