import type { RefObject } from "react";
import type { View } from "react-native";

export type SocialChannel = "ig" | "fb" | "tiktok" | "web";

export async function exportCardPng(
  _viewRef: RefObject<View | null>,
  _transparent: boolean
): Promise<string> {
  return "web-preview-card.png";
}

export async function shareCapturedImage(_uri: string, _dialogTitle: string): Promise<boolean> {
  return true;
}

export async function sharePublicRunLink(url: string, title: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    await navigator.clipboard.writeText(`${title} — ${url}`).catch(() => undefined);
  }
}
