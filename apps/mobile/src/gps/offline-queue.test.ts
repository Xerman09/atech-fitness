import { describe, expect, it } from "vitest";
import type { GpsPoint } from "@atech/shared";
import {
  OnlineFirstTelemetryStreamer,
  type QueuedWaypoint,
  type WaypointQueueAdapter
} from "./streamer";

class InMemoryWaypointQueue implements WaypointQueueAdapter {
  private rows: QueuedWaypoint[] = [];
  private nextId = 1;

  async enqueue(sessionId: string, point: GpsPoint): Promise<void> {
    this.rows.push({ ...point, id: this.nextId++, sessionId, synced: 0 });
  }

  async getPending(sessionId: string): Promise<QueuedWaypoint[]> {
    return this.rows.filter((r) => r.sessionId === sessionId && r.synced === 0);
  }

  async markSynced(ids: number[]): Promise<void> {
    for (const row of this.rows) {
      if (ids.includes(row.id)) row.synced = 1;
    }
  }

  async clearSession(sessionId: string): Promise<void> {
    this.rows = this.rows.filter((r) => r.sessionId !== sessionId);
  }
}

describe("OnlineFirstTelemetryStreamer + Offline SQLite Buffer", () => {
  it("streams live when online, buffers during airplane mode, and flushes cleanly on reconnect", async () => {
    const queue = new InMemoryWaypointQueue();
    const receivedOnServer: GpsPoint[] = [];

    const streamer = new OnlineFirstTelemetryStreamer("session-baguio-21k", queue, async (pts) => {
      receivedOnServer.push(...pts);
      return true;
    });

    const p1: GpsPoint = { lat: 16.412, lng: 120.596, timestampMs: 1700000001000 };
    const p2: GpsPoint = { lat: 16.4125, lng: 120.5965, timestampMs: 1700000002000 };
    const p3: GpsPoint = { lat: 16.413, lng: 120.597, timestampMs: 1700000003000 };

    const res1 = await streamer.ingestPoint(p1);
    expect(res1.deliveredLive).toBe(true);
    expect(receivedOnServer).toHaveLength(1);

    // Simulate airplane mode / trail dead zone
    streamer.setOnlineState(false);
    const res2 = await streamer.ingestPoint(p2);
    const res3 = await streamer.ingestPoint(p3);
    expect(res2.deliveredLive).toBe(false);
    expect(res3.deliveredLive).toBe(false);
    expect(await queue.getPending("session-baguio-21k")).toHaveLength(2);

    // Simulate reconnect
    streamer.setOnlineState(true);
    const flushed = await streamer.flushPending();
    expect(flushed).toBe(2);
    expect(await queue.getPending("session-baguio-21k")).toHaveLength(0);
    expect(receivedOnServer).toHaveLength(3);
  });
});
