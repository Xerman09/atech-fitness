import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { useMobileTheme } from "../theme/ThemeContext";

export interface LaunchSplashProps {
  /** Total display time before fade-out begins (ms). */
  durationMs?: number;
  onComplete?: () => void;
}

/**
 * Flagship animated launch loading screen using the Marathon Stride logo.
 * Animates the modular torso, arms, trailing push-off leg, and emerald high-drive knee
 * in a synchronized 60fps running stride over gliding track pace marks.
 */
export function LaunchSplash({
  durationMs = 1550,
  onComplete
}: LaunchSplashProps): React.JSX.Element | null {
  const { isDark, palette, hairline } = useMobileTheme();
  const [visible, setVisible] = useState(true);

  const stride = useRef(new Animated.Value(0)).current;
  const track = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const containerScale = useRef(new Animated.Value(1)).current;
  const dismissingRef = useRef(false);

  const useNative = Platform.OS !== "web";

  const dismiss = () => {
    if (dismissingRef.current) return;
    dismissingRef.current = true;
    Animated.parallel([
      Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative
      }),
      Animated.timing(containerScale, {
        toValue: 1.04,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative
      })
    ]).start(() => {
      setVisible(false);
      onComplete?.();
    });
  };

  useEffect(() => {
    // 1. Continuous 60fps running stride cycle (540ms per stride beat)
    const strideLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(stride, {
          toValue: 1,
          duration: 270,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative
        }),
        Animated.timing(stride, {
          toValue: 0,
          duration: 270,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative
        })
      ])
    );

    // 2. Continuous passing track lines beneath feet
    const trackLoop = Animated.loop(
      Animated.timing(track, {
        toValue: 1,
        duration: 620,
        easing: Easing.linear,
        useNativeDriver: useNative
      })
    );

    // 3. Minimal hairline progress sweep
    const progressAnim = Animated.timing(progress, {
      toValue: 1,
      duration: durationMs,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: false
    });

    strideLoop.start();
    trackLoop.start();
    progressAnim.start();

    const timer = setTimeout(dismiss, durationMs);

    return () => {
      clearTimeout(timer);
      strideLoop.stop();
      trackLoop.stop();
      progressAnim.stop();
    };
  }, [durationMs]);

  if (!visible) return null;

  const bg = isDark ? "#0F172A" : "#FFFFFF";
  const bodyColor = isDark ? "#FFFFFF" : "#0F172A";
  const driveColor = isDark ? palette.emerald : "#059669";
  const shadowColor = isDark ? "rgba(0, 0, 0, 0.42)" : "rgba(15, 23, 42, 0.12)";
  const trackColor = isDark ? "rgba(148, 163, 184, 0.28)" : "rgba(15, 23, 42, 0.14)";

  // Synchronized biomechanical interpolations
  const bodyBounceY = stride.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [2, -7, 2]
  });
  const bodyLean = stride.interpolate({
    inputRange: [0, 1],
    outputRange: ["-3deg", "4deg"]
  });

  // Trailing white push-off leg kicks back and extends
  const rearLegRotate = stride.interpolate({
    inputRange: [0, 1],
    outputRange: ["-14deg", "12deg"]
  });
  const rearLegX = stride.interpolate({
    inputRange: [0, 1],
    outputRange: [-3, 4]
  });

  // Forward emerald knee pumps upward and forward in counter-phase
  const frontLegRotate = stride.interpolate({
    inputRange: [0, 1],
    outputRange: ["12deg", "-15deg"]
  });
  const frontLegY = stride.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [3, -5, 1]
  });

  // Ground shadow compresses on airborne mid-stride
  const shadowScaleX = stride.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1.06, 0.72, 1.04]
  });
  const shadowOpacity = stride.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.9, 0.42, 0.88]
  });

  // Continuous horizontal track speed marks
  const laneShiftA = track.interpolate({
    inputRange: [0, 1],
    outputRange: [64, -84]
  });
  const laneShiftB = track.interpolate({
    inputRange: [0, 1],
    outputRange: [120, -48]
  });
  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["8%", "100%"]
  });

  return (
    <Animated.View
      style={[
        styles.overlay,
        {
          backgroundColor: bg,
          opacity: containerOpacity,
          transform: [{ scale: containerScale }]
        }
      ]}
      pointerEvents="auto"
    >
      <Pressable
        onPress={dismiss}
        style={styles.centerStage}
        accessibilityLabel="Loading ATECH Fitness"
      >
        {/* Kinetic Running Logo Stage */}
        <View style={styles.runnerStage}>
          {/* Layer 1: Head + Upper Torso & Sweeping Arms */}
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                transform: [{ translateY: bodyBounceY }, { rotate: bodyLean }]
              }
            ]}
          >
            <Svg width="100%" height="100%" viewBox="0 0 512 512">
              <Circle cx="324" cy="130" r="29" fill={bodyColor} />
              <Path
                d="M124 226 C164 174, 224 162, 276 184 C314 198, 348 190, 386 164 C366 208, 326 228, 280 222 L248 278 L208 268 L234 212 C198 202, 162 212, 124 226 Z"
                fill={bodyColor}
              />
            </Svg>
          </Animated.View>

          {/* Layer 2: Trailing Push-Off Leg */}
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                transform: [
                  { translateY: bodyBounceY },
                  { translateX: rearLegX },
                  { rotate: rearLegRotate }
                ]
              }
            ]}
          >
            <Svg width="100%" height="100%" viewBox="0 0 512 512">
              <Path
                d="M198 286 L234 298 C208 342, 168 370, 114 384 C154 352, 180 324, 198 286 Z"
                fill={bodyColor}
              />
            </Svg>
          </Animated.View>

          {/* Layer 3: Emerald Forward High-Drive Stride Leg */}
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                transform: [
                  { translateY: frontLegY },
                  { rotate: frontLegRotate }
                ]
              }
            ]}
          >
            <Svg width="100%" height="100%" viewBox="0 0 512 512">
              <Path
                d="M258 270 L334 278 C348 280, 354 294, 346 308 L282 396 L298 312 L242 304 Z"
                fill={driveColor}
              />
            </Svg>
          </Animated.View>
        </View>

        {/* Ground Contact Shadow */}
        <Animated.View
          style={[
            styles.shadowOval,
            {
              backgroundColor: shadowColor,
              opacity: shadowOpacity,
              transform: [{ scaleX: shadowScaleX }]
            }
          ]}
        />

        {/* Passing Track Pace Lines */}
        <View style={styles.trackMask}>
          <Animated.View
            style={[
              styles.trackDash,
              {
                width: 34,
                backgroundColor: driveColor,
                opacity: 0.75,
                transform: [{ translateX: laneShiftA }]
              }
            ]}
          />
          <Animated.View
            style={[
              styles.trackDash,
              {
                width: 22,
                top: 6,
                backgroundColor: trackColor,
                transform: [{ translateX: laneShiftB }]
              }
            ]}
          />
        </View>

        {/* Subtle Hairline Loading Progress */}
        <View style={[styles.progressTrack, { backgroundColor: hairline }]}>
          <Animated.View
            style={[
              styles.progressFill,
              { backgroundColor: driveColor, width: progressWidth }
            ]}
          />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    alignItems: "center",
    justifyContent: "center"
  },
  centerStage: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center"
  },
  runnerStage: {
    width: 112,
    height: 112
  },
  shadowOval: {
    width: 62,
    height: 7,
    borderRadius: 999,
    marginTop: -6
  },
  trackMask: {
    width: 132,
    height: 14,
    marginTop: 10,
    overflow: "hidden",
    position: "relative",
    alignItems: "center"
  },
  trackDash: {
    position: "absolute",
    top: 1,
    height: 2,
    borderRadius: 999
  },
  progressTrack: {
    width: 96,
    height: 2,
    borderRadius: 999,
    marginTop: 28,
    overflow: "hidden"
  },
  progressFill: {
    height: "100%",
    borderRadius: 999
  }
});
