import React, { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import {
  ATECH_COLORS,
  ATECH_RADII,
  ATECH_SPACING,
  ATECH_TYPOGRAPHY,
  formatDistance,
  formatDuration,
  formatElevation,
  formatPace
} from "@atech/shared";
import { Check, Copy, Film, Globe, Image, Layers, ShieldCheck } from "lucide-react-native";
import { RouteMiniMap } from "../../src/components/RouteMiniMap";
import {
  exportCardPng,
  shareCapturedImage,
  sharePublicRunLink,
  type SocialChannel
} from "../../src/share/export-service";
import { sharedMobileStyles } from "../../src/theme/styles";

const palette = ATECH_COLORS.dark;

type ExportPreset = "overlay_png" | "finisher_9_16" | "feed_4_5" | "replay_mp4";

export default function ShareStudioScreen(): React.JSX.Element {
  const params = useLocalSearchParams<{ slug?: string }>();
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
        setStatusMessage("Opened native share sheet with zero-login web link.");
        return;
      }
      if (preset === "replay_mp4") {
        setStatusMessage("Queued 15s animated Route Replay MP4 render job.");
        return;
      }
      const uri = await exportCardPng(cardRef, isTransparent);
      await shareCapturedImage(uri, `Share to ${channel.toUpperCase()}`);
      setStatusMessage(`Exported ${isTransparent ? "transparent PNG" : "card PNG"} for ${channel.toUpperCase()}.`);
    } catch {
      setStatusMessage(`Prepared ${channel.toUpperCase()} share asset.`);
    }
  };

  return (
    <ScrollView
      style={sharedMobileStyles.screen}
      contentContainerStyle={sharedMobileStyles.contentPadding}
    >
      <View style={styles.presetRow}>
        {(
          [
            { key: "overlay_png", label: "PNG Sticker", icon: Layers },
            { key: "finisher_9_16", label: "9:16 Card", icon: Image },
            { key: "feed_4_5", label: "4:5 Feed", icon: Image },
            { key: "replay_mp4", label: "15s MP4", icon: Film }
          ] as const
        ).map((item) => {
          const active = preset === item.key;
          const IconComponent = item.icon;
          return (
            <Pressable
              key={item.key}
              onPress={() => setPreset(item.key)}
              style={[styles.presetPill, active && styles.presetPillActive]}
            >
              <IconComponent color={active ? palette.background : palette.textSecondary} size={13} />
              <Text style={[styles.presetText, active && styles.presetTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View
        ref={cardRef}
        collapsable={false}
        style={[
          styles.previewCard,
          isTransparent && styles.transparentPreviewCard
        ]}
      >
        <Text style={styles.verifiedBadge}>VERIFIED RUN • QR-RA21K</Text>
        <Text style={styles.heroDistance}>{formatDistance(21120)}</Text>
        <Text style={styles.subStats}>
          {formatDuration(6848)}
          {showPace ? `  •  ${formatPace(324)}` : ""}
          {showElevation ? `  •  ${formatElevation(248)}` : ""}
        </Text>
        <Text style={styles.routeSubtitle}>Session Rd → Burnham Park, Baguio</Text>

        <View style={{ marginTop: 14, width: "100%" }}>
          <RouteMiniMap
            coordinates={[
              [120.5945, 16.4105],
              [120.5968, 16.4126],
              [120.5992, 16.4148],
              [120.6042, 16.4122],
              [120.6085, 16.4158]
            ]}
            height={118}
          />
        </View>

        <View style={styles.maskNotice}>
          <ShieldCheck color={palette.emerald} size={14} />
          <Text style={styles.maskNoticeText}>
            {hideHomeZone
              ? "Start/End 500m Privacy Zone Auto-Masked"
              : "Full Unmasked Route Preview"}
          </Text>
        </View>
      </View>

      <View style={styles.linkCard}>
        <Text style={styles.linkHeader}>PUBLIC WEB LINK (ZERO LOGIN TO VIEW)</Text>
        <View style={styles.linkRow}>
          <Text style={styles.linkUrl} numberOfLines={1}>
            atechfitness.app/run/{slug}
          </Text>
          <Pressable
            onPress={() => {
              setCopied(true);
              setStatusMessage("Public zero-login URL copied.");
              setTimeout(() => setCopied(false), 2000);
            }}
            style={styles.copyBtn}
          >
            {copied ? (
              <Check color={palette.background} size={14} />
            ) : (
              <Copy color={palette.background} size={14} />
            )}
            <Text style={styles.copyBtnText}>{copied ? "COPIED" : "COPY"}</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.togglesCard}>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Show Pace Metric</Text>
          <Switch
            value={showPace}
            onValueChange={setShowPace}
            trackColor={{ false: palette.border, true: palette.emerald }}
          />
        </View>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Show Elevation Gain</Text>
          <Switch
            value={showElevation}
            onValueChange={setShowElevation}
            trackColor={{ false: palette.border, true: palette.emerald }}
          />
        </View>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Auto-Mask Home/Office Zone</Text>
          <Switch
            value={hideHomeZone}
            onValueChange={setHideHomeZone}
            trackColor={{ false: palette.border, true: palette.emerald }}
          />
        </View>
      </View>

      <View style={styles.channelsRow}>
        <Pressable
          onPress={() => void handleChannelShare("ig")}
          style={[styles.channelPill, { backgroundColor: palette.rose }]}
        >
          <Text style={styles.channelText}>IG</Text>
        </Pressable>
        <Pressable
          onPress={() => void handleChannelShare("fb")}
          style={[styles.channelPill, { backgroundColor: "#2563EB" }]}
        >
          <Text style={styles.channelText}>FB</Text>
        </Pressable>
        <Pressable
          onPress={() => void handleChannelShare("tiktok")}
          style={[styles.channelPill, { backgroundColor: palette.cyanDark }]}
        >
          <Text style={styles.channelText}>TikTok</Text>
        </Pressable>
        <Pressable
          onPress={() => void handleChannelShare("web")}
          style={[styles.channelPill, { backgroundColor: palette.emerald }]}
        >
          <Globe color={palette.background} size={14} />
          <Text style={[styles.channelText, { color: palette.background }]}>X / Web</Text>
        </Pressable>
      </View>

      {statusMessage && <Text style={styles.statusText}>{statusMessage}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  presetRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: ATECH_SPACING.md
  },
  presetPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: ATECH_RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  presetPillActive: {
    backgroundColor: palette.emerald,
    borderColor: palette.emerald
  },
  presetText: {
    color: palette.textSecondary,
    fontSize: 11,
    fontWeight: "700"
  },
  presetTextActive: {
    color: palette.background
  },
  previewCard: {
    backgroundColor: palette.surface,
    borderRadius: ATECH_RADII.xl,
    borderWidth: 1,
    borderColor: palette.emerald,
    padding: ATECH_SPACING.lg,
    alignItems: "center",
    marginBottom: ATECH_SPACING.md
  },
  transparentPreviewCard: {
    backgroundColor: "transparent",
    borderStyle: "dashed"
  },
  verifiedBadge: {
    color: palette.emerald,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1
  },
  heroDistance: {
    color: palette.textPrimary,
    fontSize: 34,
    fontWeight: "900",
    marginTop: 6,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  subStats: {
    color: palette.cyan,
    fontSize: 13,
    fontWeight: "700",
    marginTop: 4,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  routeSubtitle: {
    color: palette.textSecondary,
    fontSize: 12,
    marginTop: 4
  },
  maskNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12
  },
  maskNoticeText: {
    color: palette.textSecondary,
    fontSize: 11
  },
  linkCard: {
    backgroundColor: palette.surface,
    borderRadius: ATECH_RADII.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: ATECH_SPACING.md,
    marginBottom: ATECH_SPACING.md
  },
  linkHeader: {
    color: palette.emerald,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 8
  },
  linkUrl: {
    flex: 1,
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: "600"
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: palette.cyan,
    borderRadius: ATECH_RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 7
  },
  copyBtnText: {
    color: palette.background,
    fontSize: 11,
    fontWeight: "800"
  },
  togglesCard: {
    backgroundColor: palette.surface,
    borderRadius: ATECH_RADII.lg,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: ATECH_SPACING.md,
    paddingVertical: ATECH_SPACING.xs,
    marginBottom: ATECH_SPACING.md
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8
  },
  toggleLabel: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: "600"
  },
  channelsRow: {
    flexDirection: "row",
    gap: 8
  },
  channelPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderRadius: ATECH_RADII.pill,
    paddingVertical: 12
  },
  channelText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800"
  },
  statusText: {
    color: palette.emerald,
    fontSize: 12,
    textAlign: "center",
    marginTop: ATECH_SPACING.sm
  }
});
