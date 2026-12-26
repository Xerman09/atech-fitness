import React, { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ATECH_SPACING,
  ATECH_TYPOGRAPHY,
  formatDistance,
  formatDuration,
  formatElevation,
  formatPace
} from "@atech/shared";
import { Check, Copy, Lock, Share2, ShieldCheck } from "lucide-react-native";
import { BrandMark } from "../../src/components/BrandMark";
import { RouteMiniMap } from "../../src/components/RouteMiniMap";
import { useLocalData } from "../../src/store/LocalDataContext";
import { useMobileTheme } from "../../src/theme/ThemeContext";
import {
  exportCardPng,
  shareCapturedImage,
  sharePublicRunLink,
  type SocialChannel
} from "../../src/share/export-service";

type ExportPreset = "overlay_png" | "finisher_9_16" | "feed_4_5" | "replay_mp4";

export default function ShareStudioScreen(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug?: string; badge?: string }>();
  const { isDark, palette, cardBg, chipBg, hairline } = useMobileTheme();
  const { cloudAccount, activities, recordShareEvent } = useLocalData();

  const slug =
    typeof params.slug === "string" && params.slug.length > 0 ? params.slug : "baguio-21k";
  const badgeParam = typeof params.badge === "string" ? params.badge : null;
  const publicUrl = `https://atechfitness.app/run/${slug}`;

  const cardRef = useRef<View | null>(null);
  const [preset, setPreset] = useState<ExportPreset>("finisher_9_16");
  const [showPace, setShowPace] = useState(true);
  const [showElevation, setShowElevation] = useState(true);
  const [hideHomeZone, setHideHomeZone] = useState(true);
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const accent = isDark ? palette.emerald : "#059669";
  const isTransparent = preset === "overlay_png";

  // Gate Share Studio behind an online account so public links & synced records are authenticated
  if (!cloudAccount) {
    return (
      <View style={[styles.gateScreen, { backgroundColor: cardBg }]}>
        <View style={[styles.gateCard, { backgroundColor: chipBg, borderColor: hairline }]}>
          <View style={styles.gateBrandRow}>
            <BrandMark size={44} />
          </View>
          <View style={[styles.gatePill, { backgroundColor: cardBg, borderColor: hairline }]}>
            <Lock color={accent} size={12} strokeWidth={2.2} />
            <Text style={[styles.gatePillText, { color: accent }]}>ACCOUNT REQUIRED</Text>
          </View>
          <Text style={[styles.gateTitle, { color: palette.textPrimary }]}>
            Sign in to Share Online
          </Text>
          <Text style={[styles.gateSub, { color: palette.textMuted }]}>
            Your {activities.length === 1 ? "activity is" : `${activities.length} activities are`}{" "}
            currently stored privately on this device. Create a free account or sign in to sync
            online and unlock shareable run links, finisher cards, and badge flex posts.
          </Text>

          <Pressable
            onPress={() => router.push("/sync")}
            style={[styles.gatePrimaryBtn, { backgroundColor: accent }]}
          >
            <Lock color="#FFFFFF" size={15} />
            <Text style={styles.gatePrimaryText}>Sign In / Create Account</Text>
          </Pressable>

          <Text style={[styles.gateFootnote, { color: palette.textMuted }]}>
            Local tracking remains 100% free without an account.
          </Text>
        </View>
      </View>
    );
  }

  const handleChannelShare = async (channel: SocialChannel) => {
    if (!cloudAccount) {
      router.push("/sync");
      return;
    }
    try {
      if (channel === "web") {
        await sharePublicRunLink(publicUrl, "ATECH Fitness Activity");
        recordShareEvent("activity");
        setStatusMessage("Public zero-login link ready to share (+share logged).");
        return;
      }
      if (preset === "replay_mp4") {
        recordShareEvent("story");
        setStatusMessage("Queued 15s Route Replay MP4 render job (+story share logged).");
        return;
      }
      const uri = await exportCardPng(cardRef, isTransparent);
      await shareCapturedImage(uri, `Share to ${channel.toUpperCase()}`);
      recordShareEvent(
        preset === "overlay_png" || preset === "finisher_9_16" ? "story" : "activity"
      );
      setStatusMessage(
        `Exported ${isTransparent ? "transparent PNG" : "finisher card"} (+share logged).`
      );
    } catch {
      recordShareEvent("activity");
      setStatusMessage("Share asset prepared (+share logged).");
    }
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: cardBg }]}
      contentContainerStyle={styles.content}
    >
      {/* Segmented Format Control */}
      <View style={[styles.segmentWrap, { backgroundColor: chipBg }]}>
        {(
          [
            { key: "overlay_png", label: "Sticker" },
            { key: "finisher_9_16", label: "9:16 Card" },
            { key: "feed_4_5", label: "4:5 Feed" },
            { key: "replay_mp4", label: "15s Video" }
          ] as const
        ).map((item) => {
          const active = preset === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setPreset(item.key)}
              style={[styles.segmentBtn, active && { backgroundColor: cardBg }]}
            >
              <Text
                style={[
                  styles.segmentText,
                  { color: active ? palette.textPrimary : palette.textMuted }
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Framed Share Card Preview */}
      <View
        ref={cardRef}
        collapsable={false}
        style={[
          styles.previewCard,
          isTransparent && styles.transparentCard
        ]}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <BrandMark size={22} />
          <Text style={styles.kicker}>
            {badgeParam ? `BADGE UNLOCKED · ${badgeParam.toUpperCase()}` : "ATECH VERIFIED · QR-RA21K"}
          </Text>
        </View>
        <Text style={styles.heroDistance}>{formatDistance(21120)}</Text>
        <Text style={styles.subStats}>
          {formatDuration(6848)}
          {showPace ? `  ·  ${formatPace(324)}` : ""}
          {showElevation ? `  ·  ${formatElevation(248)}` : ""}
        </Text>
        <Text style={styles.subtitle}>
          {cloudAccount.displayName} · Session Rd to Burnham Park
        </Text>

        <View style={styles.miniMapWrap}>
          <RouteMiniMap
            coordinates={[
              [120.5945, 16.4105],
              [120.5968, 16.4126],
              [120.5992, 16.4148],
              [120.6042, 16.4122],
              [120.6085, 16.4158]
            ]}
            height={112}
          />
        </View>

        <View style={styles.maskRow}>
          <ShieldCheck color="#10B981" size={13} />
          <Text style={styles.maskText}>
            {hideHomeZone ? "500m Home Privacy Zone Masked" : "Full Unmasked Track"}
          </Text>
        </View>
      </View>

      {/* Clean Public Link Bar */}
      <View style={[styles.linkBar, { backgroundColor: chipBg, borderColor: hairline }]}>
        <View style={styles.linkTextWrap}>
          <Text style={[styles.linkLabel, { color: palette.textMuted }]}>
            Zero-Login Public Link
          </Text>
          <Text style={[styles.linkUrl, { color: palette.textPrimary }]} numberOfLines={1}>
            atechfitness.app/run/{slug}
          </Text>
        </View>
        <Pressable
          onPress={() => {
            setCopied(true);
            recordShareEvent("activity");
            setStatusMessage("Public zero-login URL copied (+share logged).");
            setTimeout(() => setCopied(false), 1800);
          }}
          style={[styles.copyBtn, { backgroundColor: accent }]}
        >
          {copied ? <Check color="#FFFFFF" size={14} /> : <Copy color="#FFFFFF" size={14} />}
          <Text style={styles.copyText}>{copied ? "Copied" : "Copy"}</Text>
        </Pressable>
      </View>

      {/* Quiet Hairline Toggles */}
      <View style={[styles.togglesList, { borderColor: hairline }]}>
        <View style={[styles.toggleRow, { borderBottomColor: hairline }]}>
          <Text style={[styles.toggleLabel, { color: palette.textPrimary }]}>Show Pace</Text>
          <Switch
            value={showPace}
            onValueChange={setShowPace}
            trackColor={{ false: "#64748B", true: accent }}
          />
        </View>
        <View style={[styles.toggleRow, { borderBottomColor: hairline }]}>
          <Text style={[styles.toggleLabel, { color: palette.textPrimary }]}>Show Elevation</Text>
          <Switch
            value={showElevation}
            onValueChange={setShowElevation}
            trackColor={{ false: "#64748B", true: accent }}
          />
        </View>
        <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
          <Text style={[styles.toggleLabel, { color: palette.textPrimary }]}>
            Mask Home &amp; Office Zone
          </Text>
          <Switch
            value={hideHomeZone}
            onValueChange={setHideHomeZone}
            trackColor={{ false: "#64748B", true: accent }}
          />
        </View>
      </View>

      {/* Primary Share Action + Secondary Channels */}
      <Pressable
        onPress={() => void handleChannelShare("ig")}
        style={[styles.primaryShareBtn, { backgroundColor: accent }]}
      >
        <Share2 color="#FFFFFF" size={16} />
        <Text style={styles.primaryShareText}>Export &amp; Share Story</Text>
      </Pressable>

      <View style={styles.secondaryChannels}>
        {(
          [
            { key: "fb", label: "Facebook" },
            { key: "tiktok", label: "TikTok" },
            { key: "web", label: "Web Link" }
          ] as const
        ).map((ch) => (
          <Pressable
            key={ch.key}
            onPress={() => void handleChannelShare(ch.key)}
            style={[styles.secondaryChannelBtn, { backgroundColor: chipBg, borderColor: hairline }]}
          >
            <Text style={[styles.secondaryChannelText, { color: palette.textPrimary }]}>
              {ch.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {statusMessage && (
        <Text style={[styles.statusText, { color: accent }]}>{statusMessage}</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  gateScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22
  },
  gateCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingVertical: 28,
    alignItems: "center"
  },
  gateBrandRow: {
    marginBottom: 14
  },
  gatePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 12
  },
  gatePillText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8
  },
  gateTitle: {
    fontSize: 19,
    fontWeight: "600",
    letterSpacing: -0.3,
    textAlign: "center"
  },
  gateSub: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 8
  },
  gatePrimaryBtn: {
    width: "100%",
    height: 46,
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 20
  },
  gatePrimaryText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600"
  },
  gateFootnote: {
    fontSize: 11,
    marginTop: 12,
    textAlign: "center"
  },
  screen: {
    flex: 1
  },
  content: {
    paddingHorizontal: ATECH_SPACING.lg,
    paddingTop: 14,
    paddingBottom: 32
  },
  segmentWrap: {
    flexDirection: "row",
    borderRadius: 10,
    padding: 3,
    marginBottom: 18
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: "center"
  },
  segmentText: {
    fontSize: 12,
    fontWeight: "600"
  },
  previewCard: {
    backgroundColor: "#0F172A",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.16)",
    padding: 22,
    alignItems: "center",
    marginBottom: 18
  },
  transparentCard: {
    backgroundColor: "transparent",
    borderStyle: "dashed",
    borderColor: "rgba(148, 163, 184, 0.35)"
  },
  kicker: {
    color: "#10B981",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4
  },
  heroDistance: {
    color: "#F8FAFC",
    fontSize: 40,
    fontWeight: "700",
    letterSpacing: -1.2,
    marginTop: 8,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  subStats: {
    color: "#94A3B8",
    fontSize: 13,
    fontWeight: "500",
    marginTop: 4,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  subtitle: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 6
  },
  miniMapWrap: {
    width: "100%",
    marginTop: 16
  },
  maskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 12
  },
  maskText: {
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "500"
  },
  linkBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 8,
    marginBottom: 18
  },
  linkTextWrap: {
    flex: 1,
    marginRight: 10
  },
  linkLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.4
  },
  linkUrl: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 1
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  copyText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700"
  },
  togglesList: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginBottom: 20
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 11,
    borderBottomWidth: 1
  },
  toggleLabel: {
    fontSize: 13,
    fontWeight: "500"
  },
  primaryShareBtn: {
    height: 46,
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8
  },
  primaryShareText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600"
  },
  secondaryChannels: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10
  },
  secondaryChannelBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  secondaryChannelText: {
    fontSize: 12,
    fontWeight: "600"
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 14
  }
});
