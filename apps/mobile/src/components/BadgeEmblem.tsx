import React from "react";
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Polygon,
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

const TIER_PALETTE: Record<
  BadgeTier,
  { rimA: string; rimB: string; core: string; ink: string; accent: string }
> = {
  bronze: {
    rimA: "#E7A564",
    rimB: "#8C4A1C",
    core: "#151924",
    ink: "#F6D5B0",
    accent: "#E7A564"
  },
  silver: {
    rimA: "#F1F5F9",
    rimB: "#64748B",
    core: "#111827",
    ink: "#F8FAFC",
    accent: "#CBD5E1"
  },
  gold: {
    rimA: "#FDE68A",
    rimB: "#B45309",
    core: "#0E1320",
    ink: "#FEF3C7",
    accent: "#F59E0B"
  },
  platinum: {
    rimA: "#6EE7B7",
    rimB: "#0284C7",
    core: "#070C17",
    ink: "#FFFFFF",
    accent: "#10B981"
  }
};

function renderCenterMotif(motif: BadgeMotif, ink: string, accent: string): React.JSX.Element {
  // Typographic athletic distance medals (5K, 10K, 21K, 42K, 25K, 100K, 500K, 1K)
  const distanceLabelMap: Partial<Record<BadgeMotif, { main: string; sub?: string }>> = {
    num_5k: { main: "5K" },
    num_10k: { main: "10K" },
    num_21k: { main: "21K", sub: "HALF" },
    num_42k: { main: "42K", sub: "FULL" },
    num_25k: { main: "25", sub: "KM" },
    num_100k: { main: "100", sub: "KM" },
    num_500k: { main: "500", sub: "KM" },
    num_1000k: { main: "1K", sub: "CLUB" },
    streak_3: { main: "3D", sub: "STREAK" },
    streak_7: { main: "7D", sub: "IRON" },
    streak_30: { main: "30D", sub: "STREAK" },
    pace_6: { main: "<6:00", sub: "/KM" },
    pace_5: { main: "<5:00", sub: "/KM" },
    roads_5: { main: "5", sub: "ROADS" },
    roads_20: { main: "20", sub: "ROADS" },
    share_1: { main: "1", sub: "SHARE" },
    share_5: { main: "5", sub: "STORY" },
    share_10: { main: "10", sub: "SHARES" },
    share_25: { main: "25", sub: "AMB" },
    invite_1: { main: "+1", sub: "BUDDY" },
    invite_5: { main: "+5", sub: "CREW" }
  };

  const label = distanceLabelMap[motif];
  if (label) {
    return (
      <G>
        <SvgText
          x="60"
          y={label.sub ? "62" : "68"}
          fill={ink}
          fontSize={label.main.length >= 4 ? "20" : "25"}
          fontWeight="800"
          textAnchor="middle"
        >
          {label.main}
        </SvgText>
        {label.sub && (
          <SvgText
            x="60"
            y="78"
            fill={accent}
            fontSize="9"
            fontWeight="700"
            letterSpacing="1.2"
            textAnchor="middle"
          >
            {label.sub}
          </SvgText>
        )}
      </G>
    );
  }

  switch (motif) {
    case "runner":
      // Sculpted Marathon Stride miniature mark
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
          <Rect x="44" y="42" width="12" height="22" rx="6" fill={ink} />
          <Circle cx="50" cy="72" r="5" fill={accent} />
          <Rect x="64" y="50" width="12" height="22" rx="6" fill={ink} />
          <Circle cx="70" cy="80" r="5" fill={accent} />
        </G>
      );
    case "goal":
      return (
        <G>
          <Circle cx="60" cy="60" r="22" fill="none" stroke={ink} strokeWidth="4" />
          <Circle cx="60" cy="60" r="12" fill="none" stroke={accent} strokeWidth="3.5" />
          <Circle cx="60" cy="60" r="4.5" fill={ink} />
        </G>
      );
    case "dawn":
      return (
        <G>
          <Path d="M36 70 H84" stroke={accent} strokeWidth="4" strokeLinecap="round" />
          <Path d="M44 70 A16 16 0 0 1 76 70 Z" fill={ink} />
          <Path d="M60 36 V46 M42 46 L48 52 M78 46 L72 52" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
        </G>
      );
    case "night":
      return (
        <G>
          <Path
            d="M68 40 A20 20 0 1 0 78 74 A15 15 0 1 1 68 40 Z"
            fill={ink}
          />
          <Circle cx="76" cy="48" r="3" fill={accent} />
        </G>
      );
    case "hill":
    case "highland":
    case "summit":
    case "trail":
      return (
        <G>
          <Polygon points="34,78 55,42 74,78" fill={ink} />
          <Polygon points="56,78 72,50 88,78" fill={accent} />
        </G>
      );
    case "legend":
    case "virtual":
      return (
        <G>
          <Polygon
            points="60,34 67,50 84,52 71,63 75,80 60,71 45,80 49,63 36,52 53,50"
            fill={accent}
          />
          <Circle cx="60" cy="59" r="6" fill={ink} />
        </G>
      );
    case "cloud":
      return (
        <G>
          <Path
            d="M44 72 H76 A10 10 0 0 0 76 52 A14 14 0 0 0 49 48 A11 11 0 0 0 44 72 Z"
            fill={ink}
          />
          <Path d="M54 61 L59 66 L68 56" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </G>
      );
    case "flex":
    case "cheer":
    default:
      return (
        <G>
          <Circle cx="46" cy="60" r="6" fill={ink} />
          <Circle cx="72" cy="45" r="6" fill={accent} />
          <Circle cx="72" cy="75" r="6" fill={accent} />
          <Path d="M51 57 L67 48 M51 63 L67 72" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
        </G>
      );
  }
}

/**
 * Collectible metallic geometric emblem badge (Bronze Hex, Silver Octagon,
 * Gold Championship Medallion, Platinum Diamond Shield).
 */
export function BadgeEmblem({
  tier,
  motif,
  unlocked,
  size = 64
}: BadgeEmblemProps): React.JSX.Element {
  const colors = TIER_PALETTE[tier];
  const gradId = `grad-${tier}-${motif}`;

  const rimStroke = unlocked ? `url(#${gradId})` : "#475569";
  const coreFill = unlocked ? colors.core : "transparent";
  const inkColor = unlocked ? colors.ink : "#64748B";
  const accentColor = unlocked ? colors.accent : "#475569";

  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        <LinearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={colors.rimA} />
          <Stop offset="100%" stopColor={colors.rimB} />
        </LinearGradient>
      </Defs>

      {/* Distinct geometric silhouette per tier */}
      {tier === "bronze" && (
        <>
          <Polygon
            points="60,8 106,34 106,86 60,112 14,86 14,34"
            fill={coreFill}
            stroke={rimStroke}
            strokeWidth={unlocked ? "6" : "2.5"}
            strokeLinejoin="round"
          />
          {unlocked && (
            <Polygon
              points="60,17 98,39 98,81 60,103 22,81 22,39"
              fill="none"
              stroke={colors.rimA}
              strokeOpacity="0.28"
              strokeWidth="1.2"
            />
          )}
        </>
      )}

      {tier === "silver" && (
        <>
          <Polygon
            points="40,10 80,10 110,40 110,80 80,110 40,110 10,80 10,40"
            fill={coreFill}
            stroke={rimStroke}
            strokeWidth={unlocked ? "6" : "2.5"}
            strokeLinejoin="round"
          />
          {unlocked && (
            <Polygon
              points="44,19 76,19 101,44 101,76 76,101 44,101 19,76 19,44"
              fill="none"
              stroke={colors.rimA}
              strokeOpacity="0.3"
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
            r="50"
            fill={coreFill}
            stroke={rimStroke}
            strokeWidth={unlocked ? "7" : "2.5"}
          />
          {unlocked && (
            <Circle
              cx="60"
              cy="60"
              r="41"
              fill="none"
              stroke={colors.rimA}
              strokeOpacity="0.36"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          )}
        </>
      )}

      {tier === "platinum" && (
        <>
          <Path
            d="M60 6 L108 28 L100 84 L60 114 L20 84 L12 28 Z"
            fill={coreFill}
            stroke={rimStroke}
            strokeWidth={unlocked ? "7" : "2.5"}
            strokeLinejoin="round"
          />
          {unlocked && (
            <Path
              d="M60 16 L98 34 L91 79 L60 103 L29 79 L22 34 Z"
              fill="none"
              stroke={colors.rimA}
              strokeOpacity="0.45"
              strokeWidth="1.4"
            />
          )}
        </>
      )}

      {/* Bespoke geometric center emblem */}
      <G opacity={unlocked ? 1 : 0.45}>{renderCenterMotif(motif, inkColor, accentColor)}</G>
    </Svg>
  );
}
