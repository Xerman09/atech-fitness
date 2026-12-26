import type { CloudAccount, LocalActivityItem, LocalGoals } from "../store/LocalDataContext";

export type BadgeTier = "bronze" | "silver" | "gold" | "platinum";

export type BadgeCategory =
  | "milestones"
  | "distance"
  | "streaks"
  | "elevation"
  | "explorer"
  | "speed"
  | "share";

export type BadgeMotif =
  | "runner"
  | "num_5k"
  | "num_10k"
  | "num_21k"
  | "num_42k"
  | "num_25k"
  | "num_100k"
  | "num_500k"
  | "num_1000k"
  | "steps"
  | "streak_3"
  | "streak_7"
  | "streak_30"
  | "goal"
  | "dawn"
  | "night"
  | "hill"
  | "highland"
  | "summit"
  | "trail"
  | "roads_5"
  | "roads_20"
  | "legend"
  | "pace_6"
  | "pace_5"
  | "virtual"
  | "cloud"
  | "share_1"
  | "share_5"
  | "share_10"
  | "share_25"
  | "flex"
  | "invite_1"
  | "invite_5"
  | "cheer";

export interface AthleteBadge {
  id: string;
  title: string;
  category: BadgeCategory;
  tier: BadgeTier;
  motif: BadgeMotif;
  requirement: string;
  xpBonus: number;
  unlocked: boolean;
  progressPct: number;
  progressText: string;
}

export interface LocalEngagementStats {
  sharesCount: number;
  storySharesCount: number;
  badgeSharesCount: number;
  invitesCount: number;
  cheersReceivedCount: number;
  virtualRacesCompleted: number;
}

export const DEFAULT_ENGAGEMENT: LocalEngagementStats = {
  sharesCount: 0,
  storySharesCount: 0,
  badgeSharesCount: 0,
  invitesCount: 0,
  cheersReceivedCount: 0,
  virtualRacesCompleted: 0
};

export interface BadgeEvaluationContext {
  activities: LocalActivityItem[];
  goals: LocalGoals;
  cloudAccount: CloudAccount | null;
  todaySteps: number;
  weeklyDistanceProgressPct: number;
  streakDays: number;
  engagement: LocalEngagementStats;
}

function pct(current: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((current / target) * 100));
}

export function evaluateAllBadges(ctx: BadgeEvaluationContext): AthleteBadge[] {
  const { activities, goals, cloudAccount, todaySteps, weeklyDistanceProgressPct, streakDays, engagement } = ctx;

  const totalCount = activities.length;
  const maxSingleDistM = activities.reduce((m, a) => Math.max(m, a.distanceM), 0);
  const lifetimeDistM = activities.reduce((sum, a) => sum + a.distanceM, 0);
  const lifetimeElevM = activities.reduce((sum, a) => sum + a.elevationGainM, 0);
  const trailCount = activities.filter((a) => a.sport === "trail").length;

  const hasDawnRun = activities.some((a) => new Date(a.recordedAtIso).getHours() < 6);
  const hasNightRun = activities.some((a) => new Date(a.recordedAtIso).getHours() >= 20);

  // Unique roads & max repeats on a single road
  const roadCounts = new Map<string, number>();
  for (const act of activities) {
    for (const r of act.roads) {
      const key = r.trim().toLowerCase();
      if (key.length > 0) {
        roadCounts.set(key, (roadCounts.get(key) ?? 0) + 1);
      }
    }
  }
  const uniqueRoads = roadCounts.size;
  const maxRoadRepeats = Array.from(roadCounts.values()).reduce((m, v) => Math.max(m, v), 0);

  // Fastest qualifying paces (sec/km)
  const hasSub6 = activities.some(
    (a) => a.sport !== "walk" && a.distanceM >= 3000 && a.avgPaceSecKm > 0 && a.avgPaceSecKm < 360
  );
  const hasSub5 = activities.some(
    (a) => a.sport !== "walk" && a.distanceM >= 5000 && a.avgPaceSecKm > 0 && a.avgPaceSecKm < 300
  );

  const km = (m: number) => `${(m / 1000).toFixed(1)} km`;

  return [
    // 1. Getting Started & Single-Session Milestones (5)
    {
      id: "first-stride",
      title: "First Stride",
      category: "milestones",
      tier: "bronze",
      motif: "runner",
      requirement: "Complete 1 activity",
      xpBonus: 100,
      unlocked: totalCount >= 1,
      progressPct: pct(totalCount, 1),
      progressText: `${Math.min(totalCount, 1)} / 1`
    },
    {
      id: "5k-finisher",
      title: "5K Finisher",
      category: "milestones",
      tier: "bronze",
      motif: "num_5k",
      requirement: "5.0 km in 1 session",
      xpBonus: 150,
      unlocked: maxSingleDistM >= 5000,
      progressPct: pct(maxSingleDistM, 5000),
      progressText: `${km(Math.min(maxSingleDistM, 5000))} / 5 km`
    },
    {
      id: "10k-finisher",
      title: "10K Finisher",
      category: "milestones",
      tier: "silver",
      motif: "num_10k",
      requirement: "10.0 km in 1 session",
      xpBonus: 250,
      unlocked: maxSingleDistM >= 10000,
      progressPct: pct(maxSingleDistM, 10000),
      progressText: `${km(Math.min(maxSingleDistM, 10000))} / 10 km`
    },
    {
      id: "21k-half-marathoner",
      title: "Half Marathoner",
      category: "milestones",
      tier: "gold",
      motif: "num_21k",
      requirement: "21.1 km in 1 session",
      xpBonus: 500,
      unlocked: maxSingleDistM >= 21100,
      progressPct: pct(maxSingleDistM, 21100),
      progressText: `${km(Math.min(maxSingleDistM, 21100))} / 21.1 km`
    },
    {
      id: "42k-full-marathoner",
      title: "Full Marathoner",
      category: "milestones",
      tier: "platinum",
      motif: "num_42k",
      requirement: "42.2 km in 1 session",
      xpBonus: 1000,
      unlocked: maxSingleDistM >= 42200,
      progressPct: pct(maxSingleDistM, 42200),
      progressText: `${km(Math.min(maxSingleDistM, 42200))} / 42.2 km`
    },

    // 2. Lifetime Cumulative Distance (4)
    {
      id: "road-starter-25k",
      title: "Road Starter",
      category: "distance",
      tier: "bronze",
      motif: "num_25k",
      requirement: "25 km lifetime",
      xpBonus: 150,
      unlocked: lifetimeDistM >= 25000,
      progressPct: pct(lifetimeDistM, 25000),
      progressText: `${km(Math.min(lifetimeDistM, 25000))} / 25 km`
    },
    {
      id: "century-club-100k",
      title: "Century Club",
      category: "distance",
      tier: "silver",
      motif: "num_100k",
      requirement: "100 km lifetime",
      xpBonus: 350,
      unlocked: lifetimeDistM >= 100000,
      progressPct: pct(lifetimeDistM, 100000),
      progressText: `${km(Math.min(lifetimeDistM, 100000))} / 100 km`
    },
    {
      id: "endurance-500k",
      title: "500K Endurance",
      category: "distance",
      tier: "gold",
      motif: "num_500k",
      requirement: "500 km lifetime",
      xpBonus: 750,
      unlocked: lifetimeDistM >= 500000,
      progressPct: pct(lifetimeDistM, 500000),
      progressText: `${km(Math.min(lifetimeDistM, 500000))} / 500 km`
    },
    {
      id: "legend-1000k",
      title: "1,000K Legend",
      category: "distance",
      tier: "platinum",
      motif: "num_1000k",
      requirement: "1,000 km lifetime",
      xpBonus: 1500,
      unlocked: lifetimeDistM >= 1000000,
      progressPct: pct(lifetimeDistM, 1000000),
      progressText: `${km(Math.min(lifetimeDistM, 1000000))} / 1,000 km`
    },

    // 3. Consistency, Steps & Streaks (7)
    {
      id: "step-crusher",
      title: "Step Crusher",
      category: "streaks",
      tier: "bronze",
      motif: "steps",
      requirement: `${goals.dailySteps.toLocaleString()} steps/day`,
      xpBonus: 150,
      unlocked: todaySteps >= goals.dailySteps,
      progressPct: pct(todaySteps, goals.dailySteps),
      progressText: `${Math.min(todaySteps, goals.dailySteps).toLocaleString()} / ${goals.dailySteps.toLocaleString()}`
    },
    {
      id: "streak-3",
      title: "3-Day Spark",
      category: "streaks",
      tier: "bronze",
      motif: "streak_3",
      requirement: "3 consecutive days",
      xpBonus: 150,
      unlocked: streakDays >= 3,
      progressPct: pct(streakDays, 3),
      progressText: `${Math.min(streakDays, 3)} / 3 days`
    },
    {
      id: "streak-7",
      title: "7-Day Iron Streak",
      category: "streaks",
      tier: "silver",
      motif: "streak_7",
      requirement: "7 consecutive days",
      xpBonus: 300,
      unlocked: streakDays >= 7,
      progressPct: pct(streakDays, 7),
      progressText: `${Math.min(streakDays, 7)} / 7 days`
    },
    {
      id: "streak-30",
      title: "30-Day Unstoppable",
      category: "streaks",
      tier: "gold",
      motif: "streak_30",
      requirement: "30 consecutive days",
      xpBonus: 800,
      unlocked: streakDays >= 30,
      progressPct: pct(streakDays, 30),
      progressText: `${Math.min(streakDays, 30)} / 30 days`
    },
    {
      id: "weekly-goal-finisher",
      title: "Goal Finisher",
      category: "streaks",
      tier: "silver",
      motif: "goal",
      requirement: `Hit ${goals.weeklyDistanceKm} km/wk`,
      xpBonus: 300,
      unlocked: weeklyDistanceProgressPct >= 100,
      progressPct: weeklyDistanceProgressPct,
      progressText: `${weeklyDistanceProgressPct}%`
    },
    {
      id: "dawn-patrol",
      title: "Dawn Patrol",
      category: "streaks",
      tier: "bronze",
      motif: "dawn",
      requirement: "Start before 6:00 AM",
      xpBonus: 150,
      unlocked: hasDawnRun,
      progressPct: hasDawnRun ? 100 : 0,
      progressText: hasDawnRun ? "Unlocked" : "0 / 1"
    },
    {
      id: "night-owl",
      title: "Night Owl",
      category: "streaks",
      tier: "bronze",
      motif: "night",
      requirement: "Start after 8:00 PM",
      xpBonus: 150,
      unlocked: hasNightRun,
      progressPct: hasNightRun ? 100 : 0,
      progressText: hasNightRun ? "Unlocked" : "0 / 1"
    },

    // 4. Elevation & Trail Climbing (4)
    {
      id: "hill-climber",
      title: "Hill Climber",
      category: "elevation",
      tier: "bronze",
      motif: "hill",
      requirement: "100 m climb total",
      xpBonus: 150,
      unlocked: lifetimeElevM >= 100,
      progressPct: pct(lifetimeElevM, 100),
      progressText: `${Math.min(lifetimeElevM, 100)} / 100 m`
    },
    {
      id: "highland-goat",
      title: "Highland Goat",
      category: "elevation",
      tier: "silver",
      motif: "highland",
      requirement: "500 m climb total",
      xpBonus: 350,
      unlocked: lifetimeElevM >= 500,
      progressPct: pct(lifetimeElevM, 500),
      progressText: `${Math.min(lifetimeElevM, 500)} / 500 m`
    },
    {
      id: "summit-seeker",
      title: "Summit Seeker",
      category: "elevation",
      tier: "gold",
      motif: "summit",
      requirement: "1,500 m climb total",
      xpBonus: 600,
      unlocked: lifetimeElevM >= 1500,
      progressPct: pct(lifetimeElevM, 1500),
      progressText: `${Math.min(lifetimeElevM, 1500)} / 1,500 m`
    },
    {
      id: "trail-explorer",
      title: "Trail Explorer",
      category: "elevation",
      tier: "silver",
      motif: "trail",
      requirement: "Complete 5 trail runs",
      xpBonus: 300,
      unlocked: trailCount >= 5,
      progressPct: pct(trailCount, 5),
      progressText: `${Math.min(trailCount, 5)} / 5`
    },

    // 5. Road Intelligence & Explorer (3)
    {
      id: "street-collector",
      title: "Street Collector",
      category: "explorer",
      tier: "bronze",
      motif: "roads_5",
      requirement: "Log 5 unique roads",
      xpBonus: 200,
      unlocked: uniqueRoads >= 5,
      progressPct: pct(uniqueRoads, 5),
      progressText: `${Math.min(uniqueRoads, 5)} / 5 roads`
    },
    {
      id: "city-mapper",
      title: "City Mapper",
      category: "explorer",
      tier: "silver",
      motif: "roads_20",
      requirement: "Log 20 unique roads",
      xpBonus: 450,
      unlocked: uniqueRoads >= 20,
      progressPct: pct(uniqueRoads, 20),
      progressText: `${Math.min(uniqueRoads, 20)} / 20 roads`
    },
    {
      id: "local-legend",
      title: "Local Legend",
      category: "explorer",
      tier: "gold",
      motif: "legend",
      requirement: "10 runs on 1 road",
      xpBonus: 500,
      unlocked: maxRoadRepeats >= 10,
      progressPct: pct(maxRoadRepeats, 10),
      progressText: `${Math.min(maxRoadRepeats, 10)} / 10`
    },

    // 6. Speed, Virtual Races & Cloud Sync (4)
    {
      id: "sub-6-pace",
      title: "Sub-6 Pace",
      category: "speed",
      tier: "silver",
      motif: "pace_6",
      requirement: "<6:00 /km on 3K+ run",
      xpBonus: 300,
      unlocked: hasSub6,
      progressPct: hasSub6 ? 100 : 0,
      progressText: hasSub6 ? "Unlocked" : "0 / 1"
    },
    {
      id: "sub-5-flyer",
      title: "Sub-5 Flyer",
      category: "speed",
      tier: "gold",
      motif: "pace_5",
      requirement: "<5:00 /km on 5K+ run",
      xpBonus: 600,
      unlocked: hasSub5,
      progressPct: hasSub5 ? 100 : 0,
      progressText: hasSub5 ? "Unlocked" : "0 / 1"
    },
    {
      id: "virtual-finisher",
      title: "Virtual Finisher",
      category: "speed",
      tier: "silver",
      motif: "virtual",
      requirement: "Finish 1 Virtual Race",
      xpBonus: 400,
      unlocked: engagement.virtualRacesCompleted >= 1,
      progressPct: pct(engagement.virtualRacesCompleted, 1),
      progressText: `${Math.min(engagement.virtualRacesCompleted, 1)} / 1`
    },
    {
      id: "cloud-connected",
      title: "Cloud Connected",
      category: "speed",
      tier: "bronze",
      motif: "cloud",
      requirement: "Sync account online",
      xpBonus: 100,
      unlocked: Boolean(cloudAccount),
      progressPct: cloudAccount ? 100 : 0,
      progressText: cloudAccount ? "Synced" : "Local"
    },

    // 7. Share, Referral & Viral Marketing Badges (8)
    {
      id: "first-share",
      title: "First Share",
      category: "share",
      tier: "bronze",
      motif: "share_1",
      requirement: "Share 1 run or link",
      xpBonus: 100,
      unlocked: engagement.sharesCount >= 1,
      progressPct: pct(engagement.sharesCount, 1),
      progressText: `${Math.min(engagement.sharesCount, 1)} / 1`
    },
    {
      id: "story-teller",
      title: "Story Teller",
      category: "share",
      tier: "silver",
      motif: "share_5",
      requirement: "Share 5 story cards",
      xpBonus: 250,
      unlocked: engagement.storySharesCount >= 5,
      progressPct: pct(engagement.storySharesCount, 5),
      progressText: `${Math.min(engagement.storySharesCount, 5)} / 5`
    },
    {
      id: "hype-squad",
      title: "Hype Squad",
      category: "share",
      tier: "silver",
      motif: "share_10",
      requirement: "Share 10 records",
      xpBonus: 400,
      unlocked: engagement.sharesCount >= 10,
      progressPct: pct(engagement.sharesCount, 10),
      progressText: `${Math.min(engagement.sharesCount, 10)} / 10`
    },
    {
      id: "road-ambassador",
      title: "Road Ambassador",
      category: "share",
      tier: "gold",
      motif: "share_25",
      requirement: "Share 25 records",
      xpBonus: 750,
      unlocked: engagement.sharesCount >= 25,
      progressPct: pct(engagement.sharesCount, 25),
      progressText: `${Math.min(engagement.sharesCount, 25)} / 25`
    },
    {
      id: "milestone-flex",
      title: "Milestone Flex",
      category: "share",
      tier: "bronze",
      motif: "flex",
      requirement: "Share 1 badge card",
      xpBonus: 150,
      unlocked: engagement.badgeSharesCount >= 1,
      progressPct: pct(engagement.badgeSharesCount, 1),
      progressText: `${Math.min(engagement.badgeSharesCount, 1)} / 1`
    },
    {
      id: "running-buddy",
      title: "Running Buddy",
      category: "share",
      tier: "silver",
      motif: "invite_1",
      requirement: "Invite 1 friend",
      xpBonus: 300,
      unlocked: engagement.invitesCount >= 1,
      progressPct: pct(engagement.invitesCount, 1),
      progressText: `${Math.min(engagement.invitesCount, 1)} / 1`
    },
    {
      id: "pacer-crew",
      title: "Pacer Crew",
      category: "share",
      tier: "gold",
      motif: "invite_5",
      requirement: "Invite 5 friends",
      xpBonus: 800,
      unlocked: engagement.invitesCount >= 5,
      progressPct: pct(engagement.invitesCount, 5),
      progressText: `${Math.min(engagement.invitesCount, 5)} / 5`
    },
    {
      id: "cheer-magnet",
      title: "Cheer Magnet",
      category: "share",
      tier: "silver",
      motif: "cheer",
      requirement: "Get 5 live cheers",
      xpBonus: 300,
      unlocked: engagement.cheersReceivedCount >= 5,
      progressPct: pct(engagement.cheersReceivedCount, 5),
      progressText: `${Math.min(engagement.cheersReceivedCount, 5)} / 5`
    }
  ];
}
