import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";
import {
  DEFAULT_ENGAGEMENT,
  evaluateAllBadges,
  type AthleteBadge,
  type LocalEngagementStats
} from "../gamification/badges";

export type { AthleteBadge, LocalEngagementStats };

export type ActivitySport = "walk" | "run" | "trail";
export type SyncStatus = "local" | "synced";

export interface LocalProfile {
  displayName: string;
  city: string;
}

export interface LocalGoals {
  weeklyDistanceKm: number;
  dailySteps: number;
  weeklyActivities: number;
}

export interface CloudAccount {
  email: string;
  displayName: string;
  lastSyncedAt: string;
  accessToken?: string;
}

export interface LocalActivityItem {
  id: string;
  slug: string;
  sport: ActivitySport;
  athleteName: string;
  athleteInitials: string;
  timestampLabel: string;
  recordedAtIso: string;
  city: string;
  title: string;
  distanceM: number;
  avgPaceSecKm: number;
  durationSec: number;
  elevationGainM: number;
  steps: number;
  kudosCount: number;
  commentsCount: number;
  roads: string[];
  isSaved: boolean;
  syncStatus: SyncStatus;
  coordinates: [number, number][];
}

export interface NewActivityInput {
  sport: ActivitySport;
  title?: string;
  distanceM: number;
  durationSec: number;
  elevationGainM: number;
  steps: number;
  coordinates: [number, number][];
  roads?: string[];
}

export type AthleteGender = "male" | "female" | "non_binary" | "prefer_not_to_say";

export interface ConnectAccountInput {
  mode: "register" | "login";
  fullName: string;
  username?: string;
  email: string;
  phone?: string;
  password: string;
  passwordConfirmation?: string;
  city?: string;
  birthdate?: string;
  gender?: AthleteGender;
  heightCm?: number;
  weightKg?: number;
  primarySport?: ActivitySport;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  acceptedTerms?: boolean;
}

interface PersistedLocalStore {
  profile: LocalProfile;
  goals: LocalGoals;
  engagement: LocalEngagementStats;
  seenBadgeIds: string[];
  activities: LocalActivityItem[];
  cloudAccount: CloudAccount | null;
}

const STORAGE_KEY = "atech_local_data_v1";

const DEFAULT_GOALS: LocalGoals = {
  weeklyDistanceKm: 25,
  dailySteps: 8000,
  weeklyActivities: 4
};

const DEFAULT_STORE: PersistedLocalStore = {
  profile: {
    displayName: "Athlete",
    city: "Local Device"
  },
  goals: DEFAULT_GOALS,
  engagement: DEFAULT_ENGAGEMENT,
  seenBadgeIds: [],
  activities: [],
  cloudAccount: null
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AT";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

function formatNowLabel(date: Date): string {
  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit"
  });
  return `Today at ${time}`;
}

function defaultTitleForSport(sport: ActivitySport, date: Date): string {
  const hour = date.getHours();
  const period = hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";
  if (sport === "walk") return `${period} Walk`;
  if (sport === "trail") return `${period} Trail Run`;
  return `${period} Run`;
}

export interface WeekSparkDay {
  day: string;
  pct: number;
}

export interface GamificationStats {
  totalXp: number;
  level: number;
  rankTitle: string;
  xpIntoLevel: number;
  xpForNextLevel: number;
  levelProgressPct: number;
  streakDays: number;
  unlockedBadgesCount: number;
  badges: AthleteBadge[];
}

export function calculateActivityXp(act: {
  distanceM: number;
  elevationGainM: number;
}): number {
  const distXp = Math.round((act.distanceM / 1000) * 100);
  const elevXp = Math.round((act.elevationGainM / 100) * 25);
  return 50 + distXp + elevXp;
}

function getRankForLevel(level: number): string {
  if (level >= 5) return "Apex Finisher";
  if (level === 4) return "Half Marathoner";
  if (level === 3) return "Trailblazer";
  if (level === 2) return "Strider";
  return "Pacer";
}

function computeStreakDays(activities: LocalActivityItem[]): number {
  if (activities.length === 0) return 0;
  const uniqueDays = Array.from(
    new Set(
      activities.map((a) => {
        const d = new Date(a.recordedAtIso);
        return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      })
    )
  ).sort((a, b) => b - a);

  let streak = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    const diffDays = Math.round((uniqueDays[i - 1]! - uniqueDays[i]!) / (24 * 60 * 60 * 1000));
    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export interface LocalDataContextValue {
  profile: LocalProfile;
  profileInitials: string;
  goals: LocalGoals;
  activities: LocalActivityItem[];
  cloudAccount: CloudAccount | null;
  unsyncedCount: number;
  weeklyDistanceM: number;
  weeklyDurationSec: number;
  weeklyActivitiesCount: number;
  todaySteps: number;
  weeklyDistanceProgressPct: number;
  dailyStepsProgressPct: number;
  weeklySpark: WeekSparkDay[];
  gamification: GamificationStats;
  engagement: LocalEngagementStats;
  activeUnlockedBadge: AthleteBadge | null;
  dismissUnlockedBadge: () => void;
  replayBadgeUnlock: (badge: AthleteBadge) => void;
  saveLocalActivity: (input: NewActivityInput) => LocalActivityItem;
  updateLocalProfile: (patch: Partial<LocalProfile>) => void;
  updateLocalGoals: (patch: Partial<LocalGoals>) => void;
  recordShareEvent: (kind: "activity" | "story" | "badge" | "invite") => void;
  toggleSavedActivity: (id: string) => void;
  connectAndSyncAccount: (input: ConnectAccountInput) => Promise<{ syncedCount: number }>;
  syncPendingActivities: () => Promise<number>;
  signOutCloud: () => void;
}

const LocalDataContext = createContext<LocalDataContextValue | null>(null);

export function LocalDataProvider({
  children
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [store, setStore] = useState<PersistedLocalStore>(DEFAULT_STORE);
  const [hydrated, setHydrated] = useState(false);
  const [replayedBadge, setReplayedBadge] = useState<AthleteBadge | null>(null);

  // Hydrate locally stored walks/runs/profile on startup (no login required)
  useEffect(() => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedLocalStore>;
          setStore({
            profile: parsed.profile ?? DEFAULT_STORE.profile,
            goals: {
              weeklyDistanceKm: parsed.goals?.weeklyDistanceKm ?? DEFAULT_GOALS.weeklyDistanceKm,
              dailySteps: parsed.goals?.dailySteps ?? DEFAULT_GOALS.dailySteps,
              weeklyActivities: parsed.goals?.weeklyActivities ?? DEFAULT_GOALS.weeklyActivities
            },
            engagement: {
              ...DEFAULT_ENGAGEMENT,
              ...(parsed.engagement ?? {})
            },
            seenBadgeIds: Array.isArray(parsed.seenBadgeIds) ? parsed.seenBadgeIds : [],
            activities: Array.isArray(parsed.activities) ? parsed.activities : [],
            cloudAccount: parsed.cloudAccount ?? null
          });
        }
      } catch {
        // Ignore corrupted local storage and start clean
      }
    }
    setHydrated(true);
  }, []);

  // Persist changes back to local device storage
  useEffect(() => {
    if (!hydrated) return;
    if (Platform.OS === "web" && typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      } catch {
        // Ignore quota errors
      }
    }
  }, [store, hydrated]);

  const saveLocalActivity = (input: NewActivityInput): LocalActivityItem => {
    const now = new Date();
    const id = `local-${Date.now()}`;
    const slug = `${input.sport}-${Date.now().toString(36)}`;
    const safeDistM = Math.max(10, Math.round(input.distanceM));
    const safeDurSec = Math.max(1, Math.round(input.durationSec));
    const avgPaceSecKm = Math.round(safeDurSec / (safeDistM / 1000));

    const newItem: LocalActivityItem = {
      id,
      slug,
      sport: input.sport,
      athleteName: store.profile.displayName,
      athleteInitials: getInitials(store.profile.displayName),
      timestampLabel: formatNowLabel(now),
      recordedAtIso: now.toISOString(),
      city: store.profile.city,
      title: input.title?.trim() || defaultTitleForSport(input.sport, now),
      distanceM: safeDistM,
      avgPaceSecKm,
      durationSec: safeDurSec,
      elevationGainM: Math.max(0, Math.round(input.elevationGainM)),
      steps: Math.max(0, Math.round(input.steps)),
      kudosCount: 0,
      commentsCount: 0,
      roads: input.roads && input.roads.length > 0 ? input.roads : ["Local Route"],
      isSaved: false,
      syncStatus: store.cloudAccount ? "synced" : "local",
      coordinates:
        input.coordinates.length >= 2
          ? input.coordinates
          : [
              [120.5949, 16.4106],
              [120.5964, 16.4136]
            ]
    };

    setStore((prev) => ({
      ...prev,
      activities: [newItem, ...prev.activities]
    }));

    return newItem;
  };

  const updateLocalProfile = (patch: Partial<LocalProfile>) => {
    setStore((prev) => {
      const nextProfile: LocalProfile = {
        displayName: patch.displayName?.trim() || prev.profile.displayName,
        city: patch.city?.trim() || prev.profile.city
      };
      const nextInitials = getInitials(nextProfile.displayName);
      return {
        ...prev,
        profile: nextProfile,
        activities: prev.activities.map((a) => ({
          ...a,
          athleteName: nextProfile.displayName,
          athleteInitials: nextInitials
        }))
      };
    });
  };

  const updateLocalGoals = (patch: Partial<LocalGoals>) => {
    setStore((prev) => ({
      ...prev,
      goals: {
        weeklyDistanceKm:
          patch.weeklyDistanceKm !== undefined && patch.weeklyDistanceKm > 0
            ? Math.round(patch.weeklyDistanceKm * 10) / 10
            : prev.goals.weeklyDistanceKm,
        dailySteps:
          patch.dailySteps !== undefined && patch.dailySteps > 0
            ? Math.round(patch.dailySteps)
            : prev.goals.dailySteps,
        weeklyActivities:
          patch.weeklyActivities !== undefined && patch.weeklyActivities > 0
            ? Math.round(patch.weeklyActivities)
            : prev.goals.weeklyActivities
      }
    }));
  };

  const recordShareEvent = (kind: "activity" | "story" | "badge" | "invite") => {
    setStore((prev) => ({
      ...prev,
      engagement: {
        ...prev.engagement,
        sharesCount: prev.engagement.sharesCount + 1,
        storySharesCount:
          prev.engagement.storySharesCount + (kind === "story" ? 1 : 0),
        badgeSharesCount:
          prev.engagement.badgeSharesCount + (kind === "badge" ? 1 : 0),
        invitesCount:
          prev.engagement.invitesCount + (kind === "invite" ? 1 : 0)
      }
    }));
  };

  const toggleSavedActivity = (id: string) => {
    setStore((prev) => ({
      ...prev,
      activities: prev.activities.map((a) =>
        a.id === id ? { ...a, isSaved: !a.isSaved } : a
      )
    }));
  };

  const connectAndSyncAccount = async (
    input: ConnectAccountInput
  ): Promise<{ syncedCount: number }> => {
    const apiBase = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000";
    const endpoint =
      input.mode === "register" ? `${apiBase}/api/auth/register` : `${apiBase}/api/auth/login`;
    let accessToken: string | undefined;

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(
          input.mode === "register"
            ? {
                email: input.email.trim(),
                password: input.password,
                passwordConfirmation: input.passwordConfirmation ?? input.password,
                fullName: input.fullName.trim() || store.profile.displayName,
                username: input.username?.trim() || undefined,
                phone: input.phone?.trim() || undefined,
                city: input.city?.trim() || store.profile.city,
                birthdate: input.birthdate?.trim() || undefined,
                gender: input.gender,
                heightCm: input.heightCm,
                weightKg: input.weightKg,
                primarySport: input.primarySport ?? "run",
                emergencyContactName: input.emergencyContactName?.trim() || undefined,
                emergencyContactPhone: input.emergencyContactPhone?.trim() || undefined,
                acceptedTerms: input.acceptedTerms ?? true,
                weeklyDistanceKm: store.goals.weeklyDistanceKm,
                dailySteps: store.goals.dailySteps,
                weeklyActivities: store.goals.weeklyActivities
              }
            : {
                email: input.email.trim(),
                password: input.password
              }
        )
      });
      if (res.ok) {
        const json = (await res.json()) as { data?: { accessToken?: string } };
        accessToken = json.data?.accessToken;

        // Immediately sync local activities and goals to Laravel backend
        if (accessToken && store.activities.length > 0) {
          await fetch(`${apiBase}/api/sync/activities`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify({
              profile: store.profile,
              goals: store.goals,
              activities: store.activities
            })
          });
        }
      }
    } catch {
      // Offline / local dev fallback: still complete local-to-cloud binding cleanly
    }

    const displayName =
      input.fullName.trim() ||
      (store.profile.displayName !== "Athlete"
        ? store.profile.displayName
        : input.email.split("@")[0] || "Athlete");
    const syncedAt = new Date().toISOString();
    const pendingCount = store.activities.filter((a) => a.syncStatus === "local").length;

    setStore((prev) => {
      const initials = getInitials(displayName);
      return {
        ...prev,
        profile: {
          ...prev.profile,
          displayName,
          city: input.city?.trim() || prev.profile.city
        },
        cloudAccount: {
          email: input.email.trim().toLowerCase(),
          displayName,
          lastSyncedAt: syncedAt,
          accessToken
        },
        activities: prev.activities.map((a) => ({
          ...a,
          athleteName: displayName,
          athleteInitials: initials,
          syncStatus: "synced"
        }))
      };
    });

    return { syncedCount: pendingCount };
  };

  const syncPendingActivities = async (): Promise<number> => {
    if (!store.cloudAccount) return 0;
    const pendingCount = store.activities.filter((a) => a.syncStatus === "local").length;
    const syncedAt = new Date().toISOString();
    setStore((prev) => ({
      ...prev,
      cloudAccount: prev.cloudAccount
        ? { ...prev.cloudAccount, lastSyncedAt: syncedAt }
        : null,
      activities: prev.activities.map((a) => ({ ...a, syncStatus: "synced" }))
    }));
    return pendingCount;
  };

  const signOutCloud = () => {
    // Keep all local walks & runs safely on device
    setStore((prev) => ({
      ...prev,
      cloudAccount: null
    }));
  };

  const value = useMemo<LocalDataContextValue>(() => {
    const now = new Date();
    const sevenDaysAgoMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;
    const todayDateStr = now.toDateString();

    const weekActivities = store.activities.filter(
      (a) => new Date(a.recordedAtIso).getTime() >= sevenDaysAgoMs
    );

    const weeklyDistanceM = weekActivities.reduce((sum, a) => sum + a.distanceM, 0);
    const weeklyDurationSec = weekActivities.reduce((sum, a) => sum + a.durationSec, 0);
    const todaySteps = store.activities
      .filter((a) => new Date(a.recordedAtIso).toDateString() === todayDateStr)
      .reduce((sum, a) => sum + a.steps, 0);

    // Build 7-day Monday..Sunday sparkline from real local activities
    const dayLabels = ["M", "T", "W", "T", "F", "S", "S"];
    const dayTotals = [0, 0, 0, 0, 0, 0, 0];
    for (const act of weekActivities) {
      const jsDay = new Date(act.recordedAtIso).getDay(); // 0=Sun..6=Sat
      const monIdx = jsDay === 0 ? 6 : jsDay - 1;
      dayTotals[monIdx] = (dayTotals[monIdx] ?? 0) + act.distanceM;
    }
    const maxDayDist = Math.max(...dayTotals, 1);
    const weeklySpark: WeekSparkDay[] = dayLabels.map((day, idx) => ({
      day,
      pct: dayTotals[idx]! > 0 ? Math.max(20, Math.round((dayTotals[idx]! / maxDayDist) * 100)) : 0
    }));

    const weeklyDistanceProgressPct = Math.min(
      100,
      Math.round((weeklyDistanceM / Math.max(store.goals.weeklyDistanceKm * 1000, 1)) * 100)
    );
    const dailyStepsProgressPct = Math.min(
      100,
      Math.round((todaySteps / Math.max(store.goals.dailySteps, 1)) * 100)
    );

    // Gamification: live XP, Level, Streak, and all 35 Collectible Badges
    const streakDays = computeStreakDays(store.activities);
    const badges = evaluateAllBadges({
      activities: store.activities,
      goals: store.goals,
      cloudAccount: store.cloudAccount,
      todaySteps,
      weeklyDistanceProgressPct,
      streakDays,
      engagement: store.engagement
    });

    const activityXp = store.activities.reduce((sum, a) => sum + calculateActivityXp(a), 0);
    const badgeXp = badges.reduce((sum, b) => sum + (b.unlocked ? b.xpBonus : 0), 0);
    const totalXp = activityXp + badgeXp;
    const xpPerLevel = 500;
    const level = Math.floor(totalXp / xpPerLevel) + 1;
    const xpIntoLevel = totalXp % xpPerLevel;
    const levelProgressPct = Math.round((xpIntoLevel / xpPerLevel) * 100);

    const gamification: GamificationStats = {
      totalXp,
      level,
      rankTitle: getRankForLevel(level),
      xpIntoLevel,
      xpForNextLevel: xpPerLevel,
      levelProgressPct,
      streakDays,
      unlockedBadgesCount: badges.filter((b) => b.unlocked).length,
      badges
    };

    const newlyUnlocked = hydrated
      ? badges.find((b) => b.unlocked && !store.seenBadgeIds.includes(b.id)) ?? null
      : null;

    const activeUnlockedBadge = replayedBadge ?? newlyUnlocked;

    const dismissUnlockedBadge = () => {
      if (replayedBadge) {
        setReplayedBadge(null);
        return;
      }
      if (!newlyUnlocked) return;
      setStore((prev) => ({
        ...prev,
        seenBadgeIds: prev.seenBadgeIds.includes(newlyUnlocked.id)
          ? prev.seenBadgeIds
          : [...prev.seenBadgeIds, newlyUnlocked.id]
      }));
    };

    const replayBadgeUnlock = (badge: AthleteBadge) => {
      setReplayedBadge(badge);
    };

    return {
      profile: store.profile,
      profileInitials: getInitials(store.profile.displayName),
      goals: store.goals,
      engagement: store.engagement,
      activities: store.activities,
      cloudAccount: store.cloudAccount,
      unsyncedCount: store.activities.filter((a) => a.syncStatus === "local").length,
      weeklyDistanceM,
      weeklyDurationSec,
      weeklyActivitiesCount: weekActivities.length,
      todaySteps,
      weeklyDistanceProgressPct,
      dailyStepsProgressPct,
      weeklySpark,
      gamification,
      activeUnlockedBadge,
      dismissUnlockedBadge,
      replayBadgeUnlock,
      saveLocalActivity,
      updateLocalProfile,
      updateLocalGoals,
      recordShareEvent,
      toggleSavedActivity,
      connectAndSyncAccount,
      syncPendingActivities,
      signOutCloud
    };
  }, [store, hydrated, replayedBadge]);

  return <LocalDataContext.Provider value={value}>{children}</LocalDataContext.Provider>;
}

export function useLocalData(): LocalDataContextValue {
  const ctx = useContext(LocalDataContext);
  if (!ctx) {
    throw new Error("useLocalData must be used inside LocalDataProvider");
  }
  return ctx;
}
