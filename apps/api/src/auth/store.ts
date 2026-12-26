import { randomUUID } from "node:crypto";
import type { UserRole, Visibility } from "@atech/shared";

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  name: string;
  username: string;
  city: string | null;
  country: string;
  privacyDefault: Visibility;
  xp: number;
  streakDays: number;
  timezone: string;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
}

export interface RefreshTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
}

export interface PrivacyZoneRecord {
  id: string;
  userId: string;
  label: string;
  centerLat: number;
  centerLng: number;
  radiusM: number;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthAndPrivacyStore {
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  createUser(input: {
    email: string;
    passwordHash: string;
    name: string;
    username: string;
    role: UserRole;
    city?: string;
  }): Promise<UserRecord>;
  softDeleteUser(userId: string): Promise<boolean>;
  saveRefreshToken(input: { userId: string; tokenHash: string; expiresAt: Date }): Promise<void>;
  findValidRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null>;
  revokeRefreshToken(tokenHash: string): Promise<void>;
  listPrivacyZones(userId: string): Promise<PrivacyZoneRecord[]>;
  createPrivacyZone(
    userId: string,
    input: { label: string; centerLat: number; centerLng: number; radiusM: number }
  ): Promise<PrivacyZoneRecord>;
  updatePrivacyZone(
    userId: string,
    zoneId: string,
    input: Partial<{ label: string; centerLat: number; centerLng: number; radiusM: number }>
  ): Promise<PrivacyZoneRecord | null>;
  softDeletePrivacyZone(userId: string, zoneId: string): Promise<boolean>;
}

export class InMemoryAuthAndPrivacyStore implements AuthAndPrivacyStore {
  private users = new Map<string, UserRecord>();
  private refreshTokens = new Map<string, RefreshTokenRecord>();
  private privacyZones = new Map<string, PrivacyZoneRecord>();

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.toLowerCase();
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === normalized && !user.isDeleted) {
        return user;
      }
    }
    return null;
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    const user = this.users.get(id);
    return user && !user.isDeleted ? user : null;
  }

  async createUser(input: {
    email: string;
    passwordHash: string;
    name: string;
    username: string;
    role: UserRole;
    city?: string;
  }): Promise<UserRecord> {
    const user: UserRecord = {
      id: randomUUID(),
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
      role: input.role,
      name: input.name,
      username: input.username.toLowerCase(),
      city: input.city ?? null,
      country: "Philippines",
      privacyDefault: "everyone",
      xp: 0,
      streakDays: 0,
      timezone: "Asia/Manila",
      isDeleted: false,
      deletedAt: null,
      createdAt: new Date()
    };
    this.users.set(user.id, user);
    return user;
  }

  async softDeleteUser(userId: string): Promise<boolean> {
    const user = this.users.get(userId);
    if (!user || user.isDeleted) return false;
    user.isDeleted = true;
    user.deletedAt = new Date();
    return true;
  }

  async saveRefreshToken(input: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    this.refreshTokens.set(input.tokenHash, {
      id: randomUUID(),
      userId: input.userId,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
      revokedAt: null
    });
  }

  async findValidRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null> {
    const record = this.refreshTokens.get(tokenHash);
    if (!record || record.revokedAt !== null || record.expiresAt.getTime() < Date.now()) {
      return null;
    }
    return record;
  }

  async revokeRefreshToken(tokenHash: string): Promise<void> {
    const record = this.refreshTokens.get(tokenHash);
    if (record) {
      record.revokedAt = new Date();
    }
  }

  async listPrivacyZones(userId: string): Promise<PrivacyZoneRecord[]> {
    return Array.from(this.privacyZones.values()).filter(
      (z) => z.userId === userId && !z.isDeleted
    );
  }

  async createPrivacyZone(
    userId: string,
    input: { label: string; centerLat: number; centerLng: number; radiusM: number }
  ): Promise<PrivacyZoneRecord> {
    const now = new Date();
    const zone: PrivacyZoneRecord = {
      id: randomUUID(),
      userId,
      label: input.label,
      centerLat: input.centerLat,
      centerLng: input.centerLng,
      radiusM: input.radiusM,
      isDeleted: false,
      deletedAt: null,
      createdAt: now,
      updatedAt: now
    };
    this.privacyZones.set(zone.id, zone);
    return zone;
  }

  async updatePrivacyZone(
    userId: string,
    zoneId: string,
    input: Partial<{ label: string; centerLat: number; centerLng: number; radiusM: number }>
  ): Promise<PrivacyZoneRecord | null> {
    const zone = this.privacyZones.get(zoneId);
    if (!zone || zone.userId !== userId || zone.isDeleted) return null;
    if (input.label !== undefined) zone.label = input.label;
    if (input.centerLat !== undefined) zone.centerLat = input.centerLat;
    if (input.centerLng !== undefined) zone.centerLng = input.centerLng;
    if (input.radiusM !== undefined) zone.radiusM = input.radiusM;
    zone.updatedAt = new Date();
    return zone;
  }

  async softDeletePrivacyZone(userId: string, zoneId: string): Promise<boolean> {
    const zone = this.privacyZones.get(zoneId);
    if (!zone || zone.userId !== userId || zone.isDeleted) return false;
    zone.isDeleted = true;
    zone.deletedAt = new Date();
    return true;
  }
}
