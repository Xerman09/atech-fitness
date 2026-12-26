import { formatPace } from "@atech/shared";

function speakText(text: string): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    window.speechSynthesis.speak(utter);
  }
}

export function speakKilometerSplit(kmNumber: number, avgPaceSecKm: number): void {
  const paceLabel =
    formatPace(avgPaceSecKm, false).replace(":", " minutes ") + " seconds per kilometer";
  speakText(`Kilometer ${kmNumber} complete. Average pace ${paceLabel}.`);
}

export function speakLiveCheer(senderName: string, message: string): void {
  speakText(`Live cheer from ${senderName}. ${message}`);
}

export function speakGhostPacerCue(deltaSeconds: number): void {
  if (Math.abs(deltaSeconds) < 3) {
    speakText("Right on target pace with your Ghost Pacer.");
    return;
  }
  const abs = Math.round(Math.abs(deltaSeconds));
  speakText(
    deltaSeconds < 0
      ? `You are ${abs} seconds ahead of your Ghost Pacer.`
      : `You are ${abs} seconds behind your Ghost Pacer.`
  );
}
