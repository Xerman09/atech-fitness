import type { GpsPoint } from "@atech/shared";

export interface QueuedWaypoint extends GpsPoint {
  id: number;
  sessionId: string;
  synced: number;
}

export interface WaypointQueueAdapter {
  enqueue(sessionId: string, point: GpsPoint): Promise<void>;
  getPending(sessionId: string, limit?: number): Promise<QueuedWaypoint[]>;
  markSynced(ids: number[]): Promise<void>;
  clearSession(sessionId: string): Promise<void>;
}

export class OnlineFirstTelemetryStreamer {
  private isOnline = true;
  private socket: WebSocket | null = null;

  constructor(
    private readonly sessionId: string,
    private readonly queue: WaypointQueueAdapter,
    private readonly sendBatchFn: (points: GpsPoint[]) => Promise<boolean>
  ) {}

  setOnlineState(online: boolean): void {
    this.isOnline = online;
  }

  connectWebSocket(wsUrl: string): void {
    try {
      this.socket = new WebSocket(wsUrl);
      this.socket.onopen = () => {
        this.isOnline = true;
        void this.flushPending();
      };
      this.socket.onclose = () => {
        this.isOnline = false;
      };
    } catch {
      this.isOnline = false;
    }
  }

  disconnectWebSocket(): void {
    this.socket?.close();
    this.socket = null;
  }

  async ingestPoint(point: GpsPoint): Promise<{ deliveredLive: boolean }> {
    if (this.isOnline) {
      if (this.socket && this.socket.readyState === 1) {
        this.socket.send(JSON.stringify({ type: "gps_point", sessionId: this.sessionId, point }));
        return { deliveredLive: true };
      }
      const sent = await this.sendBatchFn([point]);
      if (sent) {
        return { deliveredLive: true };
      }
    }
    await this.queue.enqueue(this.sessionId, point);
    return { deliveredLive: false };
  }

  async flushPending(): Promise<number> {
    if (!this.isOnline) return 0;
    const pending = await this.queue.getPending(this.sessionId);
    if (pending.length === 0) return 0;

    const sent = await this.sendBatchFn(pending);
    if (!sent) return 0;

    await this.queue.markSynced(pending.map((p) => p.id));
    return pending.length;
  }
}
