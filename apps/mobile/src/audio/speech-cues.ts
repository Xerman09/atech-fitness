import * as Speech from "expo-speech";
import { formatPace } from "@atech/shared";

export function speakKilometerSplit(kmNumber: number, avgPaceSecKm: number): void {
  const paceLabel = formatPace(avgPaceSecKm, false).replace(":", " minutes ") + " seconds per kilometer";
  Speech.speak(`Kilometer ${kmNumber} complete. Average pace ${paceLabel}.`, {
    language: "en-US",
    rate: 1.0
  });
}

export function speakLiveCheer(senderName: string, message: string): void {
  Speech.speak(`Live cheer from ${senderName}. ${message}`, {
    language: "en-US",
    rate: 1.02
  });
}

export function speakGhostPacerCue(deltaSeconds: number): void {
  if (Math.abs(deltaSeconds) < 3) {
    Speech.speak("Right on target pace with your Ghost Pacer.", { language: "en-US" });
    return;
  }
  const abs = Math.round(Math.abs(deltaSeconds));
  const cue =
    deltaSeconds < 0
      ? `You are ${abs} seconds ahead of your Ghost Pacer.`
      : `You are ${abs} seconds behind your Ghost Pacer. Pick up cadence.`;
  Speech.speak(cue, { language: "en-US" });
}
