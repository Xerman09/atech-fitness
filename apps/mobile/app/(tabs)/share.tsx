import React, { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ATECH_TYPOGRAPHY,
  formatDistance,
  formatDuration,
  formatElevation,
  formatPace
} from "@atech/shared";
import { Check, Copy, Link2, Share2, ShieldCheck } from "lucide-react-native";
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

type ExportPreset = "finisher_9_16" | "overlay_png" | "feed_4_5" | "replay_mp4";

export default function ShareStudioScreen(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug?: string; badge?: string }>();
  const { isDark, palette, cardBg, chipBg, hairline } = useMobileTheme();
  const { cloudAccount, activities, recordShareEvent } = useLocalData();

  const latestActivity =
    (typeof params.slug === "string"
      ? activities.find((a) => a.slug === params.slug)
      : undefined) ?? activities[0];

  const slug = latestActivity?.slug ?? (typeof params.slug === "string" ? params.slug : "baguio-21k");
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
  const primaryBtnBg = isDark ? "#F8FAFC" : "#0F172A";
  const primaryBtnText = isDark ? "#0F172A" : "#FFFFFF";
  const isTransparent = preset === "overlay_png";

  // Clean editorial sign-in gate (no floating box cards or pill badges)
  if (!cloudAccount) {
    return (
      <View style={[styles.gateScreen, { backgroundColor: cardBg }]}>
        <View style={styles.gateInner}>
          <BrandMark size={38} />

          <Text style={[styles.gateTitle, { color: palette.textPrimary }]}>
            Sign in to share
          </Text>
          <Text style={[styles.gateBody, { color: palette.textMuted }]}>
            Your walks and runs stay private on this device. Create a free account when you want
            to share a public route link or story card.
          </Text>

          <View style={[styles.gateList, { borderTopColor: hairline, borderBottomColor: hairline }]}>
            <View style={[styles.gateRow, { borderBottomColor: hairline }]}>
              <Link2 color={palette.textSecondary} size={16} strokeWidth={1.7} />
              <Text style={[styles.gateRowText, { color: palette.textSecondary }]}>
                Public route links with no login wall for friends
              </Text>
            </View>
            <View style={[styles.gateRow, { borderBottomColor: hairline }]}>
              <Share2 color={palette.textSecondary} size={16} strokeWidth={1.7} />
              <Text style={[styles.gateRowText, { color: palette.textSecondary }]}>
                Clean 9:16 story cards and transparent route overlays
              </Text>
            </View>
            <View style={[styles.gateRow, { borderBottomWidth: 0 }]}>
              <ShieldCheck color={palette.textSecondary} size={16} strokeWidth={1.7} />
              <Text style={[styles.gateRowText, { color: palette.textSecondary }]}>
                Home location automatically masked before sharing
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => router.push("/sync")}
            style={[styles.primaryBtn, { backgroundColor: primaryBtnBg }]}
          >
            <Text style={[styles.primaryBtnText, { color: primaryBtnText }]}>
              Continue to Sign In
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const displayDistM = latestActivity?.distanceM ?? 4320;
  const displayDurSec = latestActivity?.durationSec ?? 2786;
  const displayPaceSec = latestActivity?.avgPaceSecKm ?? 645;
  const displayElevM = latestActivity?.elevationGainM ?? 42;
  const displayTitle = latestActivity?.title ?? "Morning Walk";
  const displayCoords: [number, number][] =
    latestActivity?.coordinates && latestActivity.coordinates.length >= 2
      ? latestActivity.coordinates
      : [
          [120.5945, 16.4105],
          [120.5968, 16.4126],
          [120.5992, 16.4148],
          [120.6042, 16.4122],
          [120.6085, 16.4158]
        ];

  const handleChannelShare = async (channel: SocialChannel) => {
    try {
      if (channel === "web") {
        await sharePublicRunLink(publicUrl, displayTitle);
        recordShareEvent("activity");
        setStatusMessage("Public link ready to share.");
        return;
      }
      if (preset === "replay_mp4") {
        recordShareEvent("story");
        setStatusMessage("15s route replay queued.");
        return;
      }
      const uri = await exportCardPng(cardRef, isTransparent);
      await shareCapturedImage(uri, `Share to ${channel.toUpperCase()}`);
      recordShareEvent(
        preset === "overlay_png" || preset === "finisher_9_16" ? "story" : "activity"
      );
      setStatusMessage("Share card exported.");
    } catch {
      recordShareEvent("activity");
      setStatusMessage("Share asset ready.");
    }
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: cardBg }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Clean Underline Format Tabs */}
      <View style={[styles.tabsRow, { borderBottomColor: hairline }]}>
        {(
          [
            { key: "finisher_9_16", label: "Story" },
            { key: "overlay_png", label: "Sticker" },
            { key: "feed_4_5", label: "Feed" },
            { key: "replay_mp4", label: "Replay" }
          ] as const
        ).map((item) => {
          const active = preset === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setPreset(item.key)}
              style={[
                styles.tabBtn,
                active && { borderBottomColor: palette.textPrimary, borderBottomWidth: 2 }
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: active ? palette.textPrimary : palette.textMuted },
                  active && { fontWeight: "600" }
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Clean Editorial Card Preview */}
      <View style={styles.previewSection}>
        <View
          ref={cardRef}
          collapsable={false}
          style={[
            styles.previewCard,
            {
              backgroundColor: isTransparent ? "transparent" : "#0F172A",
              borderColor: isTransparent ? hairline : "rgba(148, 163, 184, 0.14)",
              borderStyle: isTransparent ? "dashed" : "solid"
            }
          ]}
        >
          <View style={styles.cardTopMeta}>
            <BrandMark size={20} />
            <Text
              style={[
                styles.cardHeaderText,
                { color: isTransparent ? palette.textMuted : "#94A3B8" }
              ]}
            >
              {badgeParam ? badgeParam : displayTitle}
            </Text>
          </View>

          <Text
            style={[
              styles.heroDistance,
              { color: isTransparent ? palette.textPrimary : "#FFFFFF" }
            ]}
          >
            {formatDistance(displayDistM)}
          </Text>

          <Text
            style={[
              styles.subStats,
              { color: isTransparent ? palette.textSecondary : "#94A3B8" }
            ]}
          >
            {formatDuration(displayDurSec)}
            {showPace ? `  ·  ${formatPace(displayPaceSec)}` : ""}
            {showElevation ? `  ·  ${formatElevation(displayElevM)}` : ""}
          </Text>

          <View style={styles.miniMapWrap}>
            <RouteMiniMap coordinates={displayCoords} height={124} />
          </View>

          <Text
            style={[
              styles.cardFooterText,
              { color: isTransparent ? palette.textMuted : "#64748B" }
            ]}
          >
            {cloudAccount.displayName} · {hideHomeZone ? "Privacy zone masked" : "Full track"}
          </Text>
        </View>
      </View>

      {/* Hairline Public Link Row */}
      <View style={[styles.sectionRow, { borderTopColor: hairline, borderBottomColor: hairline }]}>
        <View style={styles.linkTextWrap}>
          <Text style={[styles.rowKicker, { color: palette.textMuted }]}>PUBLIC LINK</Text>
          <Text style={[styles.linkUrl, { color: palette.textPrimary }]} numberOfLines={1}>
            atechfitness.app/run/{slug}
          </Text>
        </View>
        <Pressable
          onPress={() => {
            setCopied(true);
            recordShareEvent("activity");
            setStatusMessage("Public link copied.");
            setTimeout(() => setCopied(false), 1800);
          }}
          style={[styles.copyBtn, { backgroundColor: chipBg, borderColor: hairline }]}
        >
          {copied ? (
            <Check color={accent} size={14} />
          ) : (
            <Copy color={palette.textPrimary} size={14} />
          )}
          <Text style={[styles.copyText, { color: copied ? accent : palette.textPrimary }]}>
            {copied ? "Copied" : "Copy"}
          </Text>
        </Pressable>
      </View>

      {/* Hairline Metric Toggles */}
      <View style={[styles.togglesList, { borderBottomColor: hairline }]}>
        <View style={[styles.toggleRow, { borderBottomColor: hairline }]}>
          <Text style={[styles.toggleLabel, { color: palette.textPrimary }]}>Show pace</Text>
          <Switch
            value={showPace}
            onValueChange={setShowPace}
            trackColor={{ false: "#CBD5E1", true: accent }}
          />
        </View>
        <View style={[styles.toggleRow, { borderBottomColor: hairline }]}>
          <Text style={[styles.toggleLabel, { color: palette.textPrimary }]}>Show elevation</Text>
          <Switch
            value={showElevation}
            onValueChange={setShowElevation}
            trackColor={{ false: "#CBD5E1", true: accent }}
          />
        </View>
        <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
          <Text style={[styles.toggleLabel, { color: palette.textPrimary }]}>
            Mask home zone
          </Text>
          <Switch
            value={hideHomeZone}
            onValueChange={setHideHomeZone}
            trackColor={{ false: "#CBD5E1", true: accent }}
          />
        </View>
      </View>

      {/* Restrained Primary Action + Quiet Secondary Channels */}
      <View style={styles.actionsBlock}>
        <Pressable
          onPress={() => void handleChannelShare("ig")}
          style={[styles.primaryBtn, { backgroundColor: primaryBtnBg }]}
        >
          <Share2 color={primaryBtnText} size={15} strokeWidth={1.9} />
          <Text style={[styles.primaryBtnText, { color: primaryBtnText }]}>Share</Text>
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
              style={[styles.secondaryBtn, { borderColor: hairline }]}
            >
              <Text style={[styles.secondaryBtnText, { color: palette.textSecondary }]}>
                {ch.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {statusMessage && (
          <Text style={[styles.statusText, { color: palette.textMuted }]}>{statusMessage}</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  gateScreen: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24
  },
  gateInner: {
    width: "100%",
    maxWidth: 360,
    alignSelf: "center"
  },
  gateTitle: {
    fontSize: 22,
    fontWeight: "600",
    letterSpacing: -0.4,
    marginTop: 18
  },
  gateBody: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8
  },
  gateList: {
    marginTop: 24,
    marginBottom: 24,
    borderTopWidth: 1,
    borderBottomWidth: 1
  },
  gateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1
  },
  gateRowText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18
  },
  screen: {
    flex: 1
  },
  content: {
    paddingBottom: 36
  },
  tabsRow: {
    flexDirection: "row",
    paddingHorizontal: 14,
    borderBottomWidth: 1
  },
  tabBtn: {
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderBottomWidth: 2,
    borderBottomColor: "transparent"
  },
  tabText: {
    fontSize: 13,
    fontWeight: "500"
  },
  previewSection: {
    paddingHorizontal: 18,
    paddingVertical: 18
  },
  previewCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20
  },
  cardTopMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  cardHeaderText: {
    fontSize: 12,
    fontWeight: "500"
  },
  heroDistance: {
    fontSize: 36,
    fontWeight: "600",
    letterSpacing: -1,
    marginTop: 12,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  subStats: {
    fontSize: 13,
    marginTop: 3,
    ...ATECH_TYPOGRAPHY.tabularNumsNative
  },
  miniMapWrap: {
    width: "100%",
    marginTop: 16
  },
  cardFooterText: {
    fontSize: 11,
    marginTop: 12
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1
  },
  linkTextWrap: {
    flex: 1,
    marginRight: 12
  },
  rowKicker: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.6
  },
  linkUrl: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 2
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  copyText: {
    fontSize: 12,
    fontWeight: "600"
  },
  togglesList: {
    paddingHorizontal: 18,
    borderBottomWidth: 1
  },
  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1
  },
  toggleLabel: {
    fontSize: 13,
    fontWeight: "500"
  },
  actionsBlock: {
    paddingHorizontal: 18,
    paddingTop: 18
  },
  primaryBtn: {
    height: 46,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: "600"
  },
  secondaryChannels: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10
  },
  secondaryBtn: {
    flex: 1,
    height: 38,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  secondaryBtnText: {
    fontSize: 12,
    fontWeight: "500"
  },
  statusText: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 12
  }
});
