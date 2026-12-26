import React, { useEffect, useRef } from "react";
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ATECH_TYPOGRAPHY } from "@atech/shared";
import { Share2, Zap } from "lucide-react-native";
import { BadgeEmblem } from "./BadgeEmblem";
import { useLocalData } from "../store/LocalDataContext";
import { useMobileTheme } from "../theme/ThemeContext";

const SPARK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

interface ConfettiPiece {
  id: number;
  dx: number;
  peakY: number;
  endY: number;
  spinDeg: number;
  width: number;
  height: number;
  color: string;
  delayRatio: number;
}

const CONFETTI_COLORS = ["#10B981", "#F59E0B", "#06B6D4", "#F8FAFC", "#FCD34D", "#34D399"];

const CONFETTI_PIECES: ConfettiPiece[] = Array.from({ length: 28 }, (_, i) => {
  const spread = ((i % 14) - 6.5) * 26 + (i % 3 === 0 ? 11 : -9);
  const peakY = -95 - ((i * 37) % 135);
  const endY = 230 + ((i * 29) % 160);
  const spinDeg = (i % 2 === 0 ? 1 : -1) * (240 + ((i * 47) % 280));
  const isRibbon = i % 3 === 0;
  const isDiamond = i % 5 === 0;
  return {
    id: i,
    dx: spread,
    peakY,
    endY,
    spinDeg,
    width: isRibbon ? 5 : isDiamond ? 7 : 8,
    height: isRibbon ? 14 : isDiamond ? 7 : 5,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length]!,
    delayRatio: (i % 6) * 0.03
  };
});

const TIER_ACCENT: Record<string, string> = {
  bronze: "#E7A564",
  silver: "#CBD5E1",
  gold: "#F59E0B",
  platinum: "#10B981"
};

/**
 * Choreographed 60fps badge unlock celebration overlay.
 * Automatically triggers whenever an athlete unlocks a new achievement badge.
 */
export function BadgeUnlockModal(): React.JSX.Element | null {
  const router = useRouter();
  const { isDark, palette, cardBg, chipBg, hairline } = useMobileTheme();
  const { cloudAccount, activeUnlockedBadge, dismissUnlockedBadge, recordShareEvent } =
    useLocalData();

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const medalScale = useRef(new Animated.Value(0.2)).current;
  const medalRotate = useRef(new Animated.Value(0)).current;
  const medalFloat = useRef(new Animated.Value(0)).current;
  const burstProgress = useRef(new Animated.Value(0)).current;
  const confettiProgress = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(18)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  const useNative = Platform.OS !== "web";

  useEffect(() => {
    if (!activeUnlockedBadge) return;

    backdropOpacity.setValue(0);
    medalScale.setValue(0.2);
    medalRotate.setValue(0);
    medalFloat.setValue(0);
    burstProgress.setValue(0);
    confettiProgress.setValue(0);
    contentSlide.setValue(18);
    contentOpacity.setValue(0);

    const entrance = Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative
      }),
      Animated.spring(medalScale, {
        toValue: 1,
        friction: 5,
        tension: 90,
        useNativeDriver: useNative
      }),
      Animated.timing(medalRotate, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.back(1.6)),
        useNativeDriver: useNative
      }),
      Animated.timing(burstProgress, {
        toValue: 1,
        duration: 720,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative
      }),
      Animated.timing(confettiProgress, {
        toValue: 1,
        duration: 1850,
        easing: Easing.out(Easing.quad),
        useNativeDriver: useNative
      }),
      Animated.sequence([
        Animated.delay(140),
        Animated.parallel([
          Animated.timing(contentOpacity, {
            toValue: 1,
            duration: 280,
            useNativeDriver: useNative
          }),
          Animated.timing(contentSlide, {
            toValue: 0,
            duration: 300,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: useNative
          })
        ])
      ])
    ]);

    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(medalFloat, {
          toValue: -5,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative
        }),
        Animated.timing(medalFloat, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: useNative
        })
      ])
    );

    entrance.start(() => floatLoop.start());

    return () => {
      entrance.stop();
      floatLoop.stop();
    };
  }, [
    activeUnlockedBadge,
    backdropOpacity,
    burstProgress,
    confettiProgress,
    contentOpacity,
    contentSlide,
    medalFloat,
    medalRotate,
    medalScale,
    useNative
  ]);

  if (!activeUnlockedBadge) return null;

  const accent = isDark ? palette.emerald : "#059669";
  const tierColor = TIER_ACCENT[activeUnlockedBadge.tier] ?? accent;

  const spin = medalRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["-14deg", "0deg"]
  });

  const ringScale = burstProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 1.75]
  });
  const ringOpacity = burstProgress.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 0.75, 0]
  });

  return (
    <Animated.View
      style={[
        styles.backdrop,
        {
          backgroundColor: isDark ? "rgba(5, 8, 17, 0.84)" : "rgba(15, 23, 42, 0.62)",
          opacity: backdropOpacity
        }
      ]}
    >
      <View style={[styles.modalCard, { backgroundColor: cardBg, borderColor: hairline }]}>
        {/* Ballistic Confetti Cannon Layer */}
        <View style={styles.confettiLayer} pointerEvents="none">
          {CONFETTI_PIECES.map((piece) => {
            const start = Math.max(piece.delayRatio, 0.01);
            const apex = Math.min(start + 0.28, 0.55);
            const tx = confettiProgress.interpolate({
              inputRange: [0, start, apex, 1],
              outputRange: [0, 0, piece.dx * 0.72, piece.dx * 1.15]
            });
            const ty = confettiProgress.interpolate({
              inputRange: [0, start, apex, 1],
              outputRange: [0, 0, piece.peakY, piece.endY]
            });
            const rot = confettiProgress.interpolate({
              inputRange: [0, start, 1],
              outputRange: ["0deg", "0deg", `${piece.spinDeg}deg`]
            });
            const op = confettiProgress.interpolate({
              inputRange: [0, start, Math.min(start + 0.08, 0.4), 0.78, 1],
              outputRange: [0, 0, 1, 0.95, 0]
            });

            return (
              <Animated.View
                key={piece.id}
                style={[
                  styles.confettiPiece,
                  {
                    width: piece.width,
                    height: piece.height,
                    backgroundColor: piece.id % 4 === 0 ? tierColor : piece.color,
                    opacity: op,
                    transform: [{ translateX: tx }, { translateY: ty }, { rotate: rot }]
                  }
                ]}
              />
            );
          })}
        </View>

        {/* Animated Medal Stage with Radial Burst & Spark Particles */}
        <View style={styles.medalStage}>
          <Animated.View
            style={[
              styles.burstRing,
              {
                borderColor: tierColor,
                opacity: ringOpacity,
                transform: [{ scale: ringScale }]
              }
            ]}
          />

          {SPARK_ANGLES.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const dist = idx % 2 === 0 ? 78 : 62;
            const tx = burstProgress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, Math.cos(rad) * dist]
            });
            const ty = burstProgress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, Math.sin(rad) * dist]
            });
            const sparkOpacity = burstProgress.interpolate({
              inputRange: [0, 0.2, 0.85, 1],
              outputRange: [0, 1, 0.8, 0]
            });
            const sparkScale = burstProgress.interpolate({
              inputRange: [0, 0.4, 1],
              outputRange: [0.3, 1.1, 0.4]
            });

            return (
              <Animated.View
                key={deg}
                style={[
                  styles.sparkDot,
                  {
                    backgroundColor: idx % 2 === 0 ? tierColor : accent,
                    opacity: sparkOpacity,
                    transform: [{ translateX: tx }, { translateY: ty }, { scale: sparkScale }]
                  }
                ]}
              />
            );
          })}

          <Animated.View
            style={{
              transform: [
                { scale: medalScale },
                { rotate: spin },
                { translateY: medalFloat }
              ]
            }}
          >
            <BadgeEmblem
              tier={activeUnlockedBadge.tier}
              motif={activeUnlockedBadge.motif}
              unlocked={true}
              size={132}
            />
          </Animated.View>
        </View>

        {/* Celebration Copy */}
        <Animated.View
          style={[
            styles.copyBlock,
            {
              opacity: contentOpacity,
              transform: [{ translateY: contentSlide }]
            }
          ]}
        >
          <Text style={[styles.kicker, { color: tierColor }]}>
            {activeUnlockedBadge.tier.toUpperCase()} BADGE UNLOCKED
          </Text>
          <Text style={[styles.title, { color: palette.textPrimary }]}>
            {activeUnlockedBadge.title}
          </Text>
          <Text style={[styles.subtitle, { color: palette.textMuted }]}>
            {activeUnlockedBadge.requirement}
          </Text>

          <View style={[styles.xpPill, { backgroundColor: chipBg, borderColor: hairline }]}>
            <Zap color={accent} size={13} strokeWidth={2.2} />
            <Text style={[styles.xpPillText, { color: accent }]}>
              +{activeUnlockedBadge.xpBonus} XP Earned
            </Text>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={() => {
                const badgeTitle = activeUnlockedBadge.title;
                dismissUnlockedBadge();
                if (!cloudAccount) {
                  router.push("/sync");
                  return;
                }
                recordShareEvent("badge");
                router.push({ pathname: "/(tabs)/share", params: { badge: badgeTitle } });
              }}
              style={[styles.primaryBtn, { backgroundColor: accent }]}
            >
              <Share2 color="#FFFFFF" size={15} />
              <Text style={styles.primaryBtnText}>
                {cloudAccount ? "Share Badge" : "Sign In to Share"}
              </Text>
            </Pressable>

            <Pressable
              onPress={dismissUnlockedBadge}
              style={[styles.secondaryBtn, { borderColor: hairline }]}
            >
              <Text style={[styles.secondaryBtnText, { color: palette.textPrimary }]}>
                Continue
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 950,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22
  },
  modalCard: {
    width: "100%",
    maxWidth: 348,
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 22,
    alignItems: "center",
    overflow: "visible"
  },
  confettiLayer: {
    position: "absolute",
    top: 108,
    left: "50%",
    width: 1,
    height: 1,
    zIndex: 20,
    overflow: "visible"
  },
  confettiPiece: {
    position: "absolute",
    borderRadius: 2
  },
  medalStage: {
    width: 160,
    height: 160,
    alignItems: "center",
    justifyContent: "center",
    position: "relative"
  },
  burstRing: {
    position: "absolute",
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2.5
  },
  sparkDot: {
    position: "absolute",
    width: 7,
    height: 7,
    borderRadius: 3.5
  },
  copyBlock: {
    width: "100%",
    alignItems: "center",
    marginTop: 8
  },
  kicker: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.4,
    marginTop: 5,
    textAlign: "center"
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
    textAlign: "center"
  },
  xpPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1
  },
  xpPillText: {
    fontSize: 12,
    fontWeight: "700",
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  actions: {
    width: "100%",
    gap: 8,
    marginTop: 20
  },
  primaryBtn: {
    height: 44,
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600"
  },
  secondaryBtn: {
    height: 42,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: "500"
  }
});
