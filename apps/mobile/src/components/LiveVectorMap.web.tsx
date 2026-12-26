import React, { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import type { GpsPoint } from "@atech/shared";
import { ATECH_MAP_LAYER_COLORS, DEFAULT_BAGUIO_CENTER } from "../map/atech-dark-style";
import { buildRouteGeoJson, buildRunnerPointGeoJson } from "../map/geojson";
import { useMobileTheme } from "../theme/ThemeContext";

export interface LiveVectorMapProps {
  points: GpsPoint[];
  followUser?: boolean;
  zoomLevel?: number;
}

export function LiveVectorMap({
  points,
  zoomLevel = 15
}: LiveVectorMapProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { mapStyleUrl, palette } = useMobileTheme();

  useEffect(() => {
    let active = true;
    let mapInstance: { remove: () => void } | null = null;

    async function initMap() {
      if (!containerRef.current) return;
      const maplibregl = (await import("maplibre-gl")).default;
      if (!active || !containerRef.current) return;

      const latest = points[points.length - 1] ?? null;
      const center: [number, number] = latest ? [latest.lng, latest.lat] : DEFAULT_BAGUIO_CENTER;

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: mapStyleUrl,
        center,
        zoom: zoomLevel,
        attributionControl: false
      });

      map.on("load", () => {
        if (points.length >= 2) {
          map.addSource("atech-live-route", {
            type: "geojson",
            data: buildRouteGeoJson(points)
          });
          map.addLayer({
            id: "atech-live-route-glow",
            type: "line",
            source: "atech-live-route",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": ATECH_MAP_LAYER_COLORS.trailCore,
              "line-width": 14,
              "line-opacity": 0.28,
              "line-blur": 4
            }
          });
          map.addLayer({
            id: "atech-live-route-core",
            type: "line",
            source: "atech-live-route",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": ATECH_MAP_LAYER_COLORS.trailCore,
              "line-width": 4.5
            }
          });
        }

        const runnerFeature = buildRunnerPointGeoJson(latest);
        if (runnerFeature) {
          map.addSource("atech-runner", {
            type: "geojson",
            data: runnerFeature
          });
          map.addLayer({
            id: "atech-runner-pulse",
            type: "circle",
            source: "atech-runner",
            paint: {
              "circle-radius": 16,
              "circle-color": ATECH_MAP_LAYER_COLORS.trailCore,
              "circle-opacity": 0.25
            }
          });
          map.addLayer({
            id: "atech-runner-dot",
            type: "circle",
            source: "atech-runner",
            paint: {
              "circle-radius": 7,
              "circle-color": ATECH_MAP_LAYER_COLORS.trailCore,
              "circle-stroke-color": "#F8FAFC",
              "circle-stroke-width": 2.5
            }
          });
        }
      });

      mapInstance = map;
    }

    void initMap();
    return () => {
      active = false;
      mapInstance?.remove();
    };
  }, [points, zoomLevel, mapStyleUrl]);

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ATECH_MAP_LAYER_COLORS.background
  }
});
