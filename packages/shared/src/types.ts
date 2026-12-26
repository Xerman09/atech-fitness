import { z } from "zod";

export const UserRoleSchema = z.enum([
  "athlete",
  "club_admin",
  "organizer",
  "super_admin"
]);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const VisibilitySchema = z.enum(["everyone", "followers", "only_me"]);
export type Visibility = z.infer<typeof VisibilitySchema>;

export const SportTypeSchema = z.enum(["run", "trail_run", "walk", "cycle", "treadmill"]);
export type SportType = z.infer<typeof SportTypeSchema>;

export const GpsPointSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  altitudeM: z.number().optional(),
  speedMps: z.number().min(0).optional(),
  cadenceSpm: z.number().min(0).max(300).optional(),
  accuracyM: z.number().min(0).optional(),
  timestampMs: z.number().int().positive()
});
export type GpsPoint = z.infer<typeof GpsPointSchema>;

export const PrivacyZoneInputSchema = z.object({
  label: z.string().min(1).max(80),
  centerLat: z.number().min(-90).max(90),
  centerLng: z.number().min(-180).max(180),
  radiusM: z.number().int().min(200).max(1000)
});
export type PrivacyZoneInput = z.infer<typeof PrivacyZoneInputSchema>;

export const ChallengeFormatSchema = z.enum([
  "single_shot",
  "cumulative",
  "streak",
  "team_relay"
]);
export type ChallengeFormat = z.infer<typeof ChallengeFormatSchema>;

export const KitOptionSchema = z.enum(["free_digital", "medal_only", "full_kit"]);
export type KitOption = z.infer<typeof KitOptionSchema>;

export const FulfillmentStatusSchema = z.enum([
  "pending",
  "packed",
  "qc_photo_logged",
  "in_transit",
  "delivered"
]);
export type FulfillmentStatus = z.infer<typeof FulfillmentStatusSchema>;
