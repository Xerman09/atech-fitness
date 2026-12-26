import React from "react";
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText
} from "react-native-svg";
import type { BadgeMotif, BadgeTier } from "../gamification/badges";

export interface BadgeEmblemProps {
  tier: BadgeTier;
  motif: BadgeMotif;
  unlocked: boolean;
  size?: number;
}

interface TierFinish {
  rim1: string;
  rim2: string;
  rim3: string;
  rim4: string;
  coreCenter: string;
  coreEdge: string;
  ink: string;
  accent: string;
  sheen: string;
}

const TIER_FINISHES: Record<BadgeTier, TierFinish> = {
  bronze: {
    rim1: "#FDE2C4",
    rim2: "#D98A46",
    rim3: "#7C3A12",
    rim4: "#C27234",
    coreCenter: "#2A1F1B",
    coreEdge: "#110D0C",
    ink: "#FFF1E2",
    accent: "#F2A65A",
    sheen: "#FFF7ED"
  },
  silver: {
    rim1: "#FFFFFF",
    rim2: "#CBD5E1",
    rim3: "#475569",
    rim4: "#94A3B8",
    coreCenter: "#1E293B",
    coreEdge: "#0B1120",
    ink: "#FFFFFF",
    accent: "#CBD5E1",
    sheen: "#FFFFFF"
  },
  gold: {
    rim1: "#FEF9C3",
    rim2: "#F59E0B",
    rim3: "#92400E",
    rim4: "#FCD34D",
    coreCenter: "#271F11",
    coreEdge: "#0D0B07",
    ink: "#FEF9C3",
    accent: "#FBBF24",
    sheen: "#FEF3C7"
  },
  platinum: {
    rim1: "#ECFEFF",
    rim2: "#34D399",
    rim3: "#0369A1",
    rim4: "#A7F3D0",
    coreCenter: "#0F262A",
    coreEdge: "#050A14",
    ink: "#FFFFFF",
    accent: "#34D399",
    sheen: "#CCFBF1"
  }
};

function renderTierClipShape(tier: BadgeTier): React.JSX.Element {
  if (tier === "bronze") {
    return <Polygon points="60,10 105,35 105,85 60,110 15,85 15,35" />;
  }
  if (tier === "silver") {
    return <Polygon points="41,11 79,11 109,41 109,79 79,109 41,109 11,79 11,41" />;
  }
  if (tier === "gold") {
    return <Circle cx="60" cy="60" r="49" />;
  }
  return <Path d="M60 8 L107 29 L99 83 L60 112 L21 83 L13 29 Z" />;
}

function renderDialTicks(accent: string, unlocked: boolean): React.JSX.Element | null {
  if (!unlocked) return null;
  const ticks = [];
  for (let i = 0; i < 16; i++) {
    const angle = (i * 22.5 * Math.PI) / 180;
    const isMajor = i % 4 === 0;
    const r1 = isMajor ? 36 : 38;
    const r2 = 41;
    const x1 = 60 + Math.cos(angle) * r1;
    const y1 = 60 + Math.sin(angle) * r1;
    const x2 = 60 + Math.cos(angle) * r2;
    const y2 = 60 + Math.sin(angle) * r2;
    ticks.push(
      <Line
        key={i}
        x1={x1.toFixed(1)}
        y1={y1.toFixed(1)}
        x2={x2.toFixed(1)}
        y2={y2.toFixed(1)}
        stroke={accent}
        strokeOpacity={isMajor ? "0.55" : "0.24"}
        strokeWidth={isMajor ? "1.6" : "1"}
        strokeLinecap="round"
      />
    );
  }
  return <G>{ticks}</G>;
}

function renderCenterMotif(
  motif: BadgeMotif,
  ink: string,
  accent: string,
  unlocked: boolean
): React.JSX.Element {
  const numMap: Partial<Record<BadgeMotif, { main: string; sub?: string; crown?: boolean }>> = {
    num_5k: { main: "5K", sub: "RUN" },
    num_10k: { main: "10K", sub: "RUN" },
    num_21k: { main: "21K", sub: "HALF", crown: true },
    num_42k: { main: "42K", sub: "FULL", crown: true },
    num_25k: { main: "25", sub: "KM" },
    num_100k: { main: "100", sub: "KM" },
    num_500k: { main: "500", sub: "KM", crown: true },
    num_1000k: { main: "1K", sub: "LEGEND", crown: true },
    streak_3: { main: "3D", sub: "STREAK" },
    streak_7: { main: "7D", sub: "IRON" },
    streak_30: { main: "30D", sub: "STREAK", crown: true },
    pace_6: { main: "<6:00", sub: "/KM" },
    pace_5: { main: "<5:00", sub: "/KM", crown: true },
    roads_5: { main: "5", sub: "ROADS" },
    roads_20: { main: "20", sub: "ROADS" },
    share_1: { main: "1", sub: "SHARE" },
    share_5: { main: "5", sub: "STORIES" },
    share_10: { main: "10", sub: "SHARES" },
    share_25: { main: "25", sub: "AMB", crown: true },
    invite_1: { main: "+1", sub: "BUDDY" },
    invite_5: { main: "+5", sub: "CREW", crown: true }
  };

  const label = numMap[motif];
  if (label) {
    return (
      <G>
        {/* Subtle velocity wing / crown chevron above numerals */}
        {label.crown ? (
          <Polygon
            points="60,30 62.6,35.6 68.6,36.4 64.2,40.4 65.4,46.2 60,43.2 54.6,46.2 55.8,40.4 51.4,36.4 57.4,35.6"
            fill={accent}
            opacity={unlocked ? 0.95 : 0.45}
          />
        ) : (
          <Path
            d="M46 39 L60 33 L74 39"
            fill="none"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={unlocked ? 0.8 : 0.4}
          />
        )}
        <SvgText
          x="60"
          y={label.crown ? "67" : "64"}
          fill={ink}
          fontSize={label.main.length >= 4 ? "18" : "24"}
          fontWeight="800"
          textAnchor="middle"
        >
          {label.main}
        </SvgText>
        {label.sub && (
          <SvgText
            x="60"
            y={label.crown ? "81" : "79"}
            fill={accent}
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="1.4"
            textAnchor="middle"
          >
            {label.sub}
          </SvgText>
        )}
        {/* Hairline underline accent */}
        <Line
          x1="46"
          y1="86"
          x2="74"
          y2="86"
          stroke={accent}
          strokeOpacity={unlocked ? "0.45" : "0.2"}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </G>
    );
  }

  switch (motif) {
    case "runner":
      return (
        <G transform="translate(26, 26) scale(0.132)">
          <Circle cx="324" cy="130" r="32" fill={ink} />
          <Path
            d="M124 226 C164 174, 224 162, 276 184 C314 198, 348 190, 386 164 C366 208, 326 228, 280 222 L248 278 L208 268 L234 212 C198 202, 162 212, 124 226 Z"
            fill={ink}
          />
          <Path
            d="M198 286 L234 298 C208 342, 168 370, 114 384 C154 352, 180 324, 198 286 Z"
            fill={ink}
          />
          <Path
            d="M258 270 L334 278 C348 280, 354 294, 346 308 L282 396 L298 312 L242 304 Z"
            fill={accent}
          />
        </G>
      );
    case "steps":
      return (
        <G>
          <Rect x="43" y="40" width="13" height="23" rx="6.5" fill={ink} />
          <Circle cx="49.5" cy="72" r="5" fill={accent} />
          <Rect x="64" y="48" width="13" height="23" rx="6.5" fill={ink} />
          <Circle cx="70.5" cy="80" r="5" fill={accent} />
        </G>
      );
    case "goal":
      return (
        <G>
          <Circle cx="60" cy="60" r="22" fill="none" stroke={ink} strokeWidth="3.8" />
          <Circle cx="60" cy="60" r="13" fill="none" stroke={accent} strokeWidth="3.2" />
          <Circle cx="60" cy="60" r="4.5" fill={ink} />
          <Path d="M60 60 L77 43" stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
        </G>
      );
    case "dawn":
      return (
        <G>
          {/* Bold sculpted sunburst rays */}
          <Polygon points="60,24 63.5,35 56.5,35" fill={accent} />
          <Polygon points="37,33 46.5,40.5 41.5,45.5" fill={accent} />
          <Polygon points="83,33 78.5,45.5 73.5,40.5" fill={accent} />
          <Polygon points="28,53 39,51 39,57" fill={accent} />
          <Polygon points="92,53 81,57 81,51" fill={accent} />
          {/* Luminous rising sun dome */}
          <Path d="M40 66 A20 20 0 0 1 80 66 Z" fill={ink} />
          <Path d="M46 66 A14 14 0 0 1 74 66 Z" fill={accent} opacity={unlocked ? 0.55 : 0.35} />
          {/* Sculpted horizon ridge & sunrise bar */}
          <Rect x="29" y="66" width="62" height="4.5" rx="2.25" fill={accent} />
          <Rect x="39" y="74" width="42" height="3" rx="1.5" fill={ink} opacity={0.55} />
          <SvgText
            x="60"
            y="89"
            fill={accent}
            fontSize="8.5"
            fontWeight="800"
            letterSpacing="1.3"
            textAnchor="middle"
          >
            &lt;6AM
          </SvgText>
        </G>
      );
    case "night":
      return (
        <G>
          <Path d="M66 31 A22 22 0 1 0 80 69 A17 17 0 1 1 66 31 Z" fill={ink} />
          <Polygon
            points="77,36 79.2,41.5 85,42.2 80.6,46 81.8,51.6 77,48.6 72.2,51.6 73.4,46 69,42.2 74.8,41.5"
            fill={accent}
          />
          <Circle cx="84" cy="58" r="2.6" fill={accent} />
          <SvgText
            x="60"
            y="88"
            fill={accent}
            fontSize="8.5"
            fontWeight="800"
            letterSpacing="1.3"
            textAnchor="middle"
          >
            &gt;8PM
          </SvgText>
        </G>
      );
    case "hill":
    case "highland":
    case "summit":
    case "trail":
      return (
        <G>
          <Polygon points="31,79 54,39 76,79" fill={ink} />
          <Polygon points="54,39 48,51 54,48 60,51" fill={accent} />
          <Polygon points="57,79 74,49 90,79" fill={accent} />
        </G>
      );
    case "legend":
    case "virtual":
      return (
        <G>
          <Polygon
            points="60,32 67.5,48.5 85.5,50.5 72,62.5 76,80.5 60,71 44,80.5 48,62.5 34.5,50.5 52.5,48.5"
            fill={accent}
          />
          <Circle cx="60" cy="58" r="7" fill={ink} />
        </G>
      );
    case "cloud":
      return (
        <G>
          <Path
            d="M42 73 H78 A11 11 0 0 0 78 51 A15 15 0 0 0 49 47 A12 12 0 0 0 42 73 Z"
            fill={ink}
          />
          <Path
            d="M52 61 L58 67 L69 55"
            fill="none"
            stroke={accent}
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </G>
      );
    case "flex":
    case "cheer":
    default:
      return (
        <G>
          <Circle cx="44" cy="60" r="6.5" fill={ink} />
          <Circle cx="74" cy="44" r="6.5" fill={accent} />
          <Circle cx="74" cy="76" r="6.5" fill={accent} />
          <Path
            d="M50 57 L68 47 M50 63 L68 73"
            stroke={ink}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </G>
      );
  }
}

/**
 * Luxury multi-layered metallic geometric emblem badge:
 * - 4-stop forged metallic bevel rim (Bronze Hex, Silver Octagon, Gold Medallion, Platinum Diamond)
 * - Radial enameled core with precision watch-dial tick marks
 * - Clipped crystal diagonal specular highlight
 * - Sculpted embossed matte silhouette when locked
 */
export function BadgeEmblem({
  tier,
  motif,
  unlocked,
  size = 80
}: BadgeEmblemProps): React.JSX.Element {
  const f = TIER_FINISHES[tier];
  const uid = `${tier}-${motif}-${unlocked ? "u" : "l"}`;
  const rimGradId = `rim-${uid}`;
  const coreGradId = `core-${uid}`;
  const sheenGradId = `sheen-${uid}`;
  const clipId = `clip-${uid}`;

  const rimStroke = unlocked ? `url(#${rimGradId})` : "#64748B";
  const coreFill = unlocked ? `url(#${coreGradId})` : "rgba(148, 163, 184, 0.08)";
  const inkColor = unlocked ? f.ink : "#64748B";
  const accentColor = unlocked ? f.accent : "#64748B";

  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        {/* 4-stop CNC-forged metallic bevel gradient */}
        <LinearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={f.rim1} />
          <Stop offset="34%" stopColor={f.rim2} />
          <Stop offset="72%" stopColor={f.rim3} />
          <Stop offset="100%" stopColor={f.rim4} />
        </LinearGradient>

        {/* Recessed enameled radial depth core */}
        <RadialGradient id={coreGradId} cx="45%" cy="35%" r="68%">
          <Stop offset="0%" stopColor={f.coreCenter} />
          <Stop offset="100%" stopColor={f.coreEdge} />
        </RadialGradient>

        {/* Diagonal crystal glass sheen */}
        <LinearGradient id={sheenGradId} x1="0%" y1="0%" x2="80%" y2="100%">
          <Stop offset="0%" stopColor={f.sheen} stopOpacity="0.24" />
          <Stop offset="48%" stopColor={f.sheen} stopOpacity="0.04" />
          <Stop offset="100%" stopColor={f.sheen} stopOpacity="0" />
        </LinearGradient>

        <ClipPath id={clipId}>{renderTierClipShape(tier)}</ClipPath>
      </Defs>

      {/* Outer Forged Metallic Silhouette */}
      {tier === "bronze" && (
        <>
          <Polygon
            points="60,7 107,33.5 107,86.5 60,113 13,86.5 13,33.5"
            fill={coreFill}
            stroke={rimStroke}
            strokeWidth={unlocked ? "6.5" : "2"}
            strokeDasharray={unlocked ? undefined : "4 3"}
            strokeLinejoin="round"
          />
          {unlocked && (
            <Polygon
              points="60,16 99,38 99,82 60,104 21,82 21,38"
              fill="none"
              stroke={f.rim1}
              strokeOpacity="0.32"
              strokeWidth="1.2"
            />
          )}
        </>
      )}

      {tier === "silver" && (
        <>
          <Polygon
            points="40,9 80,9 111,40 111,80 80,111 40,111 9,80 9,40"
            fill={coreFill}
            stroke={rimStroke}
            strokeWidth={unlocked ? "6.5" : "2"}
            strokeDasharray={unlocked ? undefined : "4 3"}
            strokeLinejoin="round"
          />
          {unlocked && (
            <Polygon
              points="44,18 76,18 102,44 102,76 76,102 44,102 18,76 18,44"
              fill="none"
              stroke={f.rim1}
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
          )}
        </>
      )}

      {tier === "gold" && (
        <>
          <Circle
            cx="60"
            cy="60"
            r="51"
            fill={coreFill}
            stroke={rimStroke}
            strokeWidth={unlocked ? "7" : "2"}
            strokeDasharray={unlocked ? undefined : "4 3"}
          />
          {unlocked && (
            <Circle
              cx="60"
              cy="60"
              r="43"
              fill="none"
              stroke={f.rim1}
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
          )}
        </>
      )}

      {tier === "platinum" && (
        <>
          <Path
            d="M60 6 L109 28 L101 84 L60 114 L19 84 L11 28 Z"
            fill={coreFill}
            stroke={rimStroke}
            strokeWidth={unlocked ? "7" : "2"}
            strokeDasharray={unlocked ? undefined : "4 3"}
            strokeLinejoin="round"
          />
          {unlocked && (
            <Path
              d="M60 15 L99 33 L92 80 L60 104 L28 80 L21 33 Z"
              fill="none"
              stroke={f.rim1}
              strokeOpacity="0.45"
              strokeWidth="1.4"
            />
          )}
        </>
      )}

      {/* Clipped interior lighting + watch-dial ticks + sculpted emblem */}
      <G clipPath={`url(#${clipId})`}>
        {unlocked && (
          <Path d="M0 0 L120 0 L120 46 Q60 72 0 56 Z" fill={`url(#${sheenGradId})`} />
        )}
        {renderDialTicks(f.accent, unlocked)}
        <G opacity={unlocked ? 1 : 0.45}>
          {renderCenterMotif(motif, inkColor, accentColor, unlocked)}
        </G>
      </G>
    </Svg>
  );
}
