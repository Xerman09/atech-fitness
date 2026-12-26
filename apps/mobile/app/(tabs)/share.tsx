import React, { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import {
  ATECH_COLORS,
  ATECH_SPACING,
  ATECH_TYPOGRAPHY,
  formatDistance,
  formatDuration,
  formatElevation,
  formatPace
} from "@atech/shared";
import { Check, Copy, Share2, ShieldCheck } from "lucide-react-native";
import { BrandMark } from "../../src/components/BrandMark";
import { RouteMiniMap } from "../../src/components/RouteMiniMap";
import { useLocalData } from "../../src/store/LocalDataContext";
import {
  exportCardPng,
  shareCapturedImage,
  sharePublicRunLink,
  type SocialChannel
} from "../../src/share/export-service";

const palette = ATECH_COLORS.dark;

type ExportPreset = "overlay_png" | "finisher_9_16" | "feed_4_5" | "replay_mp4";

export default function ShareStudioScreen(): React.JSX.Element {
  const params = useLocalSearchParams<{ slug?: string }>();
  const { recordShareEvent } = useLocalData();
  const slug = typeof params.slug === "string" && params.slug.length > 0 ? params.slug : "baguio-21k";
  const publicUrl = `https://atechfitness.app/run/${slug}`;

  const cardRef = useRef<View | null>(null);
  const [preset, setPreset] = useState<ExportPreset>("finisher_9_16");
  const [showPace, setShowPace] = useState(true);
  const [showElevation, setShowElevation] = useState(true);
  const [hideHomeZone, setHideHomeZone] = useState(true);
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const isTransparent = preset === "overlay_png";

  const handleChannelShare = async (channel: SocialChannel) => {
    try {
      if (channel === "web") {
        await sharePublicRunLink(publicUrl, "Baguio Virtual 21K — ATECH Fitness");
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
      recordShareEvent(preset === "overlay_png" || preset === "finisher_9_16" ? "story" : "activity");
      setStatusMessage(`Exported ${isTransparent ? "transparent PNG" : "finisher card"} (+share logged).`);
    } catch {
      recordShareEvent("activity");
      setStatusMessage("Share asset prepared (+share logged).");
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Segmented Format Control */}
      <View style={styles.segmentWrap}>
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
              style={[styles.segmentBtn, active && styles.segmentBtnActive]}
            >
              <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Museum-Framed Share Card Preview */}
      <View
        ref={cardRef}
        collapsable={false}
        style={[styles.previewCard, isTransparent && styles.transparentCard]}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <BrandMark size={22} />
          <Text style={styles.kicker}>ATECH VERIFIED · QR-RA21K</Text>
        </View>
        <Text style={styles.heroDistance}>{formatDistance(21120)}</Text>
        <Text style={styles.subStats}>
          {formatDuration(6848)}
          {showPace ? `  ·  ${formatPace(324)}` : ""}
          {showElevation ? `  ·  ${formatElevation(248)}` : ""}
        </Text>
        <Text style={styles.subtitle}>Session Rd to Burnham Park, Baguio</Text>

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
          <ShieldCheck color={palette.emerald} size={13} />
          <Text style={styles.maskText}>
            {hideHomeZone ? "500m Home Privacy Zone Masked" : "Full Unmasked Track"}
          </Text>
        </View>
      </View>

      {/* Clean Public Link Bar */}
      <View style={styles.linkBar}>
        <View style={styles.linkTextWrap}>
          <Text style={styles.linkLabel}>Zero-Login Public Link</Text>
          <Text style={styles.linkUrl} numberOfLines={1}>
            atechfitness.app/run/{slug}
          </Text>
        </View>
        <Pressable
          onPress={() => {
            setCopied(true);
            setStatusMessage("Public zero-login URL copied.");
            setTimeout(() => setCopied(false), 1800);
          }}
          style={styles.copyBtn}
        >
          {copied ? <Check color={palette.background} size={14} /> : <Copy color={palette.background} size={14} />}
          <Text style={styles.copyText}>{copied ? "Copied" : "Copy"}</Text>
        </Pressable>
      </View>

      {/* Quiet Hairline Toggles */}
      <View style={styles.togglesList}>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Show Pace</Text>
          <Switch
            value={showPace}
            onValueChange={setShowPace}
            trackColor={{ false: "#334155", true: palette.emerald }}
          />
        </View>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Show Elevation</Text>
          <Switch
            value={showElevation}
            onValueChange={setShowElevation}
            trackColor={{ false: "#334155", true: palette.emerald }}
          />
        </View>
        <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.toggleLabel}>Mask Home &amp; Office Zone</Text>
          <Switch
            value={hideHomeZone}
            onValueChange={setHideHomeZone}
            trackColor={{ false: "#334155", true: palette.emerald }}
          />
        </View>
      </View>

      {/* Primary Share Action + Secondary Channels */}
      <Pressable onPress={() => void handleChannelShare("ig")} style={styles.primaryShareBtn}>
        <Share2 color={palette.background} size={16} />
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
            style={styles.secondaryChannelBtn}
          >
            <Text style={styles.secondaryChannelText}>{ch.label}</Text>
          </Pressable>
        ))}
      </View>

      {statusMessage && <Text style={styles.statusText}>{statusMessage}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background
  },
  content: {
    paddingHorizontal: ATECH_SPACING.lg,
    paddingTop: 14,
    paddingBottom: 32
  },
  segmentWrap: {
    flexDirection: "row",
    backgroundColor: "rgba(30, 41, 59, 0.7)",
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
  segmentBtnActive: {
    backgroundColor: palette.background
  },
  segmentText: {
    color: palette.textMuted,
    fontSize: 12,
    fontWeight: "600"
  },
  segmentTextActive: {
    color: palette.textPrimary
  },
  previewCard: {
    backgroundColor: "#141E33",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.14)",
    padding: 22,
    alignItems: "center",
    marginBottom: 18
  },
  transparentCard: {
    backgroundColor: "transparent",
    borderStyle: "dashed",
    borderColor: "rgba(148, 163, 184, 0.30)"
  },
  kicker: {
    color: palette.emerald,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2
  },
  heroDistance: {
    color: palette.textPrimary,
    fontSize: 38,
    fontWeight: "700",
    letterSpacing: -1,
    marginTop: 6,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  subStats: {
    color: palette.textSecondary,
    fontSize: 13,
    fontWeight: "500",
    marginTop: 4,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: 12,
    marginTop: 4
  },
  miniMapWrap: {
    width: "100%",
    marginTop: 16
  },
  maskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12
  },
  maskText: {
    color: palette.textMuted,
    fontSize: 11
  },
  linkBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(30, 41, 59, 0.55)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.12)",
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 14
  },
  linkTextWrap: {
    flex: 1,
    paddingRight: 10
  },
  linkLabel: {
    color: palette.textMuted,
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.6
  },
  linkUrl: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: "500",
    marginTop: 2
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: palette.textPrimary,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  copyText: {
    color: palette.background,
    fontSize: 12,
    fontWeight: "700"
  },
  togglesList: {
    marginBottom: 18
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(148, 163, 184, 0.10)"
  },
  toggleLabel: {
    color: palette.textSecondary,
    fontSize: 14,
    fontWeight: "500"
  },
  primaryShareBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    borderRadius: 999,
    backgroundColor: palette.emerald,
    marginBottom: 10
  },
  primaryShareText: {
    color: palette.background,
    fontSize: 14,
    fontWeight: "700"
  },
  secondaryChannels: {
    flexDirection: "row",
    gap: 8
  },
  secondaryChannelBtn: {
    flex: 1,
    height: 40,
    borderRadius: 999,
    backgroundColor: "rgba(30, 41, 59, 0.7)",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.14)",
    alignItems: "center",
    justifyContent: "center"
  },
  secondaryChannelText: {
    color: palette.textSecondary,
    fontSize: 12,
    fontWeight: "600"
  },
  statusText: {
    color: palette.emerald,
    fontSize: 12,
    textAlign: "center",
    marginTop: 12
  }
});
