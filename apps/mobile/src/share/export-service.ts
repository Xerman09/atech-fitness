import { Share } from "react-native";
import * as Sharing from "expo-sharing";
import { captureRef } from "react-native-view-shot";
import type { RefObject } from "react";
import type { View } from "react-native";

export type SocialChannel = "ig" | "fb" | "tiktok" | "web";

export async function exportCardPng(
  viewRef: RefObject<View | null>,
  transparent: boolean
): Promise<string> {
  if (!viewRef.current) {
    throw new Error("Share card preview ref is not mounted");
  }
  const uri = await captureRef(viewRef, {
    format: "png",
    quality: 1,
    result: "tmpfile",
    ...(transparent ? { snapshotContentContainer: false } : {})
  });
  return uri;
}

export async function shareCapturedImage(uri: string, dialogTitle: string): Promise<boolean> {
  const available = await Sharing.isAvailableAsync();
  if (!available) return false;
  await Sharing.shareAsync(uri, {
    mimeType: "image/png",
    dialogTitle
  });
  return true;
}

export async function sharePublicRunLink(url: string, title: string): Promise<void> {
  await Share.share({
    title,
    message: `${title} — View interactive route & road breakdown (zero login required): ${url}`,
    url
  });
}
