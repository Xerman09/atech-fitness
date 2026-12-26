import React, { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { useMobileTheme } from "../theme/ThemeContext";
import type { RouteMiniMapProps } from "./RouteMiniMap";

export type { RouteMiniMapProps };

export function RouteMiniMap({
  coordinates,
  strokeColor,
  height = 176,
  fullBleed = false
}: RouteMiniMapProps): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { isDark, palette, mapStyleUrl, hairline } = useMobileTheme();
  const activeStroke = strokeColor ?? (isDark ? palette.emerald : "#059669");
  const casingColor = isDark ? "#0F172A" : "#FFFFFF";
  const mapBg = isDark ? "#131B2E" : "#EEF2F6";

  useEffect(() => {
    let active = true;
    let mapInstance: { remove: () => void } | null = null;

    async function initMap() {
      if (!containerRef.current || coordinates.length < 2) return;
      const maplibregl = (await import("maplibre-gl")).default;
      if (!active || !containerRef.current) return;

      const lngs = coordinates.map((c) => c[0]);
      const lats = coordinates.map((c) => c[1]);
      const minLng = Math.min(...lngs);
      const maxLng = Math.max(...lngs);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const center: [number, number] = [(minLng + maxLng) / 2, (minLat + maxLat) / 2];

      const map = new maplibregl.Map({
        container: containerRef.current,
        style: mapStyleUrl,
        center,
        zoom: 14.2,
        interactive: false,
        attributionControl: false,
        fadeDuration: 0
      });

      map.on("load", () => {
        if (!active) return;

        map.fitBounds(
          [
            [minLng, minLat],
            [maxLng, maxLat]
          ],
          { padding: 34, duration: 0, maxZoom: 15.8 }
        );

        map.addSource("mini-route", {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates
            }
          }
        });

        map.addLayer({
          id: "mini-route-casing",
          type: "line",
          source: "mini-route",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": casingColor,
            "line-width": 5.5,
            "line-opacity": 0.9
          }
        });

        map.addLayer({
          id: "mini-route-core",
          type: "line",
          source: "mini-route",
          layout: { "line-cap": "round", "line-join": "round" },
          paint: {
            "line-color": activeStroke,
            "line-width": 3.2
          }
        });

        const startPt = coordinates[0]!;
        const endPt = coordinates[coordinates.length - 1]!;

        map.addSource("mini-endpoints", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              {
                type: "Feature",
                properties: { kind: "start" },
                geometry: { type: "Point", coordinates: startPt }
              },
              {
                type: "Feature",
                properties: { kind: "end" },
                geometry: { type: "Point", coordinates: endPt }
              }
            ]
          }
        });

        map.addLayer({
          id: "mini-start-dot",
          type: "circle",
          source: "mini-endpoints",
          filter: ["==", ["get", "kind"], "start"],
          paint: {
            "circle-radius": 4.5,
            "circle-color": activeStroke,
            "circle-stroke-color": "#FFFFFF",
            "circle-stroke-width": 2
          }
        });

        map.addLayer({
          id: "mini-end-dot",
          type: "circle",
          source: "mini-endpoints",
          filter: ["==", ["get", "kind"], "end"],
          paint: {
            "circle-radius": 4.5,
            "circle-color": isDark ? "#0F172A" : "#FFFFFF",
            "circle-stroke-color": isDark ? "#F8FAFC" : "#111827",
            "circle-stroke-width": 2.2
          }
        });
      });

      mapInstance = map;
    }

    void initMap();

    return () => {
      active = false;
      mapInstance?.remove();
    };
  }, [coordinates, activeStroke, casingColor, isDark, mapStyleUrl]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: mapBg, borderColor: hairline, height },
        fullBleed && styles.fullBleed
      ]}
    >
      <div
        ref={containerRef}
        style={{
          width: "100%",
          height: "100%",
          pointerEvents: "none"
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    borderRadius: 10,
    borderWidth: 1,
    overflow: "hidden"
  },
  fullBleed: {
    borderRadius: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    borderTopWidth: 1,
    borderBottomWidth: 1
  }
});
