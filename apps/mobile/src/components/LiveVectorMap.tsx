import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import MapLibreGL from "@maplibre/maplibre-react-native";
import type { GpsPoint } from "@atech/shared";
import {
  ATECH_MAPLIBRE_STYLE_URL,
  ATECH_MAP_LAYER_COLORS,
  DEFAULT_BAGUIO_CENTER
} from "../map/atech-dark-style";
import { buildRouteGeoJson, buildRunnerPointGeoJson } from "../map/geojson";

MapLibreGL.setAccessToken(null);

export interface LiveVectorMapProps {
  points: GpsPoint[];
  followUser?: boolean;
  zoomLevel?: number;
}

export function LiveVectorMap({
  points,
  followUser = true,
  zoomLevel = 15.5
}: LiveVectorMapProps): React.JSX.Element {
  const latestPoint = points.length > 0 ? (points[points.length - 1] ?? null) : null;

  const routeShape = useMemo(() => buildRouteGeoJson(points), [points]);
  const runnerShape = useMemo(() => buildRunnerPointGeoJson(latestPoint), [latestPoint]);

  const centerCoordinate: [number, number] = latestPoint
    ? [latestPoint.lng, latestPoint.lat]
    : DEFAULT_BAGUIO_CENTER;

  return (
    <View style={styles.container}>
      <MapLibreGL.MapView
        style={styles.map}
        mapStyle={ATECH_MAPLIBRE_STYLE_URL}
        logoEnabled={false}
        attributionEnabled={false}
        compassEnabled={false}
      >
        <MapLibreGL.Camera
          zoomLevel={zoomLevel}
          centerCoordinate={centerCoordinate}
          animationMode="easeTo"
          animationDuration={followUser ? 400 : 0}
        />

        {points.length >= 2 && (
          <MapLibreGL.ShapeSource id="atech-live-route-source" shape={routeShape}>
            <MapLibreGL.LineLayer
              id="atech-live-route-glow"
              style={{
                lineColor: ATECH_MAP_LAYER_COLORS.trailGlow,
                lineWidth: 14,
                lineCap: "round",
                lineJoin: "round",
                lineBlur: 6
              }}
            />
            <MapLibreGL.LineLayer
              id="atech-live-route-core"
              style={{
                lineColor: ATECH_MAP_LAYER_COLORS.trailCore,
                lineWidth: 4.5,
                lineCap: "round",
                lineJoin: "round"
              }}
            />
          </MapLibreGL.ShapeSource>
        )}

        {runnerShape && (
          <MapLibreGL.ShapeSource id="atech-runner-marker-source" shape={runnerShape}>
            <MapLibreGL.CircleLayer
              id="atech-runner-pulse-outer"
              style={{
                circleRadius: 16,
                circleColor: ATECH_MAP_LAYER_COLORS.runnerPulseOuter
              }}
            />
            <MapLibreGL.CircleLayer
              id="atech-runner-pulse-core"
              style={{
                circleRadius: 7,
                circleColor: ATECH_MAP_LAYER_COLORS.runnerPulseInner,
                circleStrokeColor: ATECH_MAP_LAYER_COLORS.runnerBorder,
                circleStrokeWidth: 2.5
              }}
            />
          </MapLibreGL.ShapeSource>
        )}
      </MapLibreGL.MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ATECH_MAP_LAYER_COLORS.background
  },
  map: {
    flex: 1
  }
});
