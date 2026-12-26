import * as SQLite from "expo-sqlite";
import type { GpsPoint } from "@atech/shared";
import type { QueuedWaypoint, WaypointQueueAdapter } from "./streamer";

export * from "./streamer";

export class SqliteWaypointQueue implements WaypointQueueAdapter {
  private dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

  private async getDb(): Promise<SQLite.SQLiteDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = (async () => {
        const db = await SQLite.openDatabaseAsync("atech_gps_buffer.db");
        await db.execAsync(`
          CREATE TABLE IF NOT EXISTS gps_waypoints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            lat REAL NOT NULL,
            lng REAL NOT NULL,
            altitude_m REAL,
            speed_mps REAL,
            cadence_spm REAL,
            accuracy_m REAL,
            timestamp_ms INTEGER NOT NULL,
            synced INTEGER NOT NULL DEFAULT 0
          );
          CREATE INDEX IF NOT EXISTS idx_gps_session_synced ON gps_waypoints(session_id, synced);
        `);
        return db;
      })();
    }
    return this.dbPromise;
  }

  async enqueue(sessionId: string, point: GpsPoint): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(
      `INSERT INTO gps_waypoints (session_id, lat, lng, altitude_m, speed_mps, cadence_spm, accuracy_m, timestamp_ms, synced)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        sessionId,
        point.lat,
        point.lng,
        point.altitudeM ?? null,
        point.speedMps ?? null,
        point.cadenceSpm ?? null,
        point.accuracyM ?? null,
        point.timestampMs
      ]
    );
  }

  async getPending(sessionId: string, limit = 250): Promise<QueuedWaypoint[]> {
    const db = await this.getDb();
    const rows = await db.getAllAsync<{
      id: number;
      session_id: string;
      lat: number;
      lng: number;
      altitude_m: number | null;
      speed_mps: number | null;
      cadence_spm: number | null;
      accuracy_m: number | null;
      timestamp_ms: number;
      synced: number;
    }>(
      `SELECT * FROM gps_waypoints WHERE session_id = ? AND synced = 0 ORDER BY timestamp_ms ASC LIMIT ?`,
      [sessionId, limit]
    );

    return rows.map((r) => ({
      id: r.id,
      sessionId: r.session_id,
      lat: r.lat,
      lng: r.lng,
      altitudeM: r.altitude_m ?? undefined,
      speedMps: r.speed_mps ?? undefined,
      cadenceSpm: r.cadence_spm ?? undefined,
      accuracyM: r.accuracy_m ?? undefined,
      timestampMs: r.timestamp_ms,
      synced: r.synced
    }));
  }

  async markSynced(ids: number[]): Promise<void> {
    if (ids.length === 0) return;
    const db = await this.getDb();
    const placeholders = ids.map(() => "?").join(",");
    await db.runAsync(`UPDATE gps_waypoints SET synced = 1 WHERE id IN (${placeholders})`, ids);
  }

  async clearSession(sessionId: string): Promise<void> {
    const db = await this.getDb();
    await db.runAsync(`DELETE FROM gps_waypoints WHERE session_id = ?`, [sessionId]);
  }
}
