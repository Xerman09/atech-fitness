-- Enable PostGIS spatial extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('athlete', 'club_admin', 'organizer', 'super_admin');
CREATE TYPE "Visibility" AS ENUM ('everyone', 'followers', 'only_me');
CREATE TYPE "SportType" AS ENUM ('run', 'trail_run', 'walk', 'cycle', 'treadmill');
CREATE TYPE "ChallengeFormat" AS ENUM ('single_shot', 'cumulative', 'streak', 'team_relay');
CREATE TYPE "KitOption" AS ENUM ('free_digital', 'medal_only', 'full_kit');
CREATE TYPE "FulfillmentStatus" AS ENUM ('pending', 'packed', 'qc_photo_logged', 'in_transit', 'delivered');
CREATE TYPE "AntiCheatDecision" AS ENUM ('pending', 'verified', 'flagged', 'disqualified');

-- Users
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'athlete',
    "name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "avatar_url" TEXT,
    "city" TEXT,
    "country" TEXT NOT NULL DEFAULT 'Philippines',
    "privacy_default" "Visibility" NOT NULL DEFAULT 'everyone',
    "xp" INTEGER NOT NULL DEFAULT 0,
    "streak_days" INTEGER NOT NULL DEFAULT 0,
    "last_run_at" TIMESTAMP(3),
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Manila',
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");
CREATE INDEX "users_is_deleted_idx" ON "users"("is_deleted");

-- Refresh Tokens
CREATE TABLE "refresh_tokens" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "revoked_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "refresh_tokens_token_hash_key" ON "refresh_tokens"("token_hash");
CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens"("user_id");

-- Privacy Zones (PostGIS Point + GIST index)
CREATE TABLE "privacy_zones" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "center_lat" DOUBLE PRECISION NOT NULL,
    "center_lng" DOUBLE PRECISION NOT NULL,
    "center_geom" geometry(Point, 4326),
    "radius_m" INTEGER NOT NULL DEFAULT 500,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "privacy_zones_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "privacy_zones_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "privacy_zones_user_id_is_deleted_idx" ON "privacy_zones"("user_id", "is_deleted");
CREATE INDEX "privacy_zones_center_geom_gix" ON "privacy_zones" USING GIST ("center_geom");

-- Gear Shoes
CREATE TABLE "gear_shoes" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "nickname" TEXT,
    "km_logged" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "max_km" DOUBLE PRECISION NOT NULL DEFAULT 650,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "is_retired" BOOLEAN NOT NULL DEFAULT false,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "gear_shoes_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "gear_shoes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "gear_shoes_user_id_is_deleted_idx" ON "gear_shoes"("user_id", "is_deleted");

-- Activities (PostGIS LineString raw_geom & public_masked_geom + GIST indexes)
CREATE TABLE "activities" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "sport" "SportType" NOT NULL DEFAULT 'run',
    "visibility" "Visibility" NOT NULL DEFAULT 'everyone',
    "dist_m" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "duration_sec" INTEGER NOT NULL DEFAULT 0,
    "pace" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "elev_gain" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "avg_cadence_spm" DOUBLE PRECISION,
    "raw_geom" geometry(LineString, 4326),
    "public_masked_geom" geometry(LineString, 4326),
    "raw_points_json" JSONB,
    "masked_points_json" JSONB,
    "splits_json" JSONB,
    "city" TEXT,
    "province" TEXT,
    "country" TEXT NOT NULL DEFAULT 'Philippines',
    "gear_shoe_id" TEXT,
    "started_at" TIMESTAMP(3) NOT NULL,
    "finished_at" TIMESTAMP(3),
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "activities_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "activities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "activities_gear_shoe_id_fkey" FOREIGN KEY ("gear_shoe_id") REFERENCES "gear_shoes"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "activities_slug_key" ON "activities"("slug");
CREATE INDEX "activities_user_id_started_at_idx" ON "activities"("user_id", "started_at");
CREATE INDEX "activities_city_is_deleted_idx" ON "activities"("city", "is_deleted");
CREATE INDEX "activities_raw_geom_gix" ON "activities" USING GIST ("raw_geom");
CREATE INDEX "activities_public_masked_geom_gix" ON "activities" USING GIST ("public_masked_geom");

-- Activity Roads (PostGIS LineString + GIST)
CREATE TABLE "activity_roads" (
    "id" TEXT NOT NULL,
    "activity_id" TEXT NOT NULL,
    "seq_order" INTEGER NOT NULL,
    "osm_way_id" TEXT,
    "road_name" TEXT NOT NULL,
    "surface" TEXT NOT NULL DEFAULT 'paved',
    "barangay" TEXT,
    "city" TEXT,
    "province" TEXT,
    "dist_m" DOUBLE PRECISION NOT NULL,
    "avg_pace" DOUBLE PRECISION NOT NULL,
    "elev_m" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "road_geom" geometry(LineString, 4326),
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "activity_roads_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "activity_roads_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "activity_roads_activity_id_seq_order_idx" ON "activity_roads"("activity_id", "seq_order");
CREATE INDEX "activity_roads_road_name_city_idx" ON "activity_roads"("road_name", "city");
CREATE INDEX "activity_roads_road_geom_gix" ON "activity_roads" USING GIST ("road_geom");

-- User Road History
CREATE TABLE "user_road_history" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "road_name" TEXT NOT NULL,
    "barangay" TEXT,
    "city" TEXT NOT NULL,
    "surface" TEXT NOT NULL DEFAULT 'paved',
    "total_runs" INTEGER NOT NULL DEFAULT 1,
    "total_km" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total_elev_m" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "best_pace" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "first_visited_at" TIMESTAMP(3) NOT NULL,
    "last_visited_at" TIMESTAMP(3) NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    CONSTRAINT "user_road_history_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "user_road_history_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "user_road_history_user_id_road_name_city_key" ON "user_road_history"("user_id", "road_name", "city");
CREATE INDEX "user_road_history_user_id_city_idx" ON "user_road_history"("user_id", "city");

-- Share Links
CREATE TABLE "share_links" (
    "id" TEXT NOT NULL,
    "activity_id" TEXT NOT NULL,
    "public_slug" TEXT NOT NULL,
    "og_image_url" TEXT,
    "replay_mp4_url" TEXT,
    "qr_verify_code" TEXT NOT NULL,
    "hide_stats_json" JSONB,
    "hide_start_time" BOOLEAN NOT NULL DEFAULT false,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "share_links_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "share_links_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "share_links_public_slug_key" ON "share_links"("public_slug");
CREATE UNIQUE INDEX "share_links_qr_verify_code_key" ON "share_links"("qr_verify_code");
CREATE INDEX "share_links_activity_id_idx" ON "share_links"("activity_id");

-- Activity Kudos & Comments
CREATE TABLE "activity_kudos" (
    "id" TEXT NOT NULL,
    "activity_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "activity_kudos_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "activity_kudos_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "activity_kudos_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "activity_kudos_activity_id_user_id_key" ON "activity_kudos"("activity_id", "user_id");

CREATE TABLE "activity_comments" (
    "id" TEXT NOT NULL,
    "activity_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "activity_comments_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "activity_comments_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "activity_comments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "activity_comments_activity_id_created_at_idx" ON "activity_comments"("activity_id", "created_at");

-- Challenges
CREATE TABLE "challenges" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "format" "ChallengeFormat" NOT NULL DEFAULT 'single_shot',
    "distances_json" JSONB NOT NULL,
    "medal_only_price" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "full_kit_price" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'PHP',
    "starts_at" TIMESTAMP(3) NOT NULL,
    "ends_at" TIMESTAMP(3) NOT NULL,
    "switch_cutoff_at" TIMESTAMP(3) NOT NULL,
    "organizer_name" TEXT NOT NULL DEFAULT 'ATECH Fitness',
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "challenges_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "challenges_slug_key" ON "challenges"("slug");
CREATE INDEX "challenges_starts_at_ends_at_is_deleted_idx" ON "challenges"("starts_at", "ends_at", "is_deleted");

-- Registrations
CREATE TABLE "registrations" (
    "id" TEXT NOT NULL,
    "challenge_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "ebib_no" TEXT NOT NULL,
    "distance_key" TEXT NOT NULL,
    "target_km" DOUBLE PRECISION NOT NULL,
    "completed_km" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "kit_option" "KitOption" NOT NULL DEFAULT 'free_digital',
    "amount_paid" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'PHP',
    "status" TEXT NOT NULL DEFAULT 'registered',
    "ecert_qr_code" TEXT,
    "completed_at" TIMESTAMP(3),
    "cancelled_at" TIMESTAMP(3),
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "registrations_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "registrations_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "registrations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "registrations_ebib_no_key" ON "registrations"("ebib_no");
CREATE UNIQUE INDEX "registrations_ecert_qr_code_key" ON "registrations"("ecert_qr_code");
CREATE UNIQUE INDEX "registrations_challenge_id_user_id_key" ON "registrations"("challenge_id", "user_id");
CREATE INDEX "registrations_user_id_status_idx" ON "registrations"("user_id", "status");

-- Live Race Rooms & Cheers
CREATE TABLE "live_race_rooms" (
    "id" TEXT NOT NULL,
    "challenge_id" TEXT NOT NULL,
    "runner_id" TEXT NOT NULL,
    "corral" TEXT NOT NULL DEFAULT 'A',
    "spectator_token" TEXT NOT NULL,
    "live_lat" DOUBLE PRECISION,
    "live_lng" DOUBLE PRECISION,
    "live_geom" geometry(Point, 4326),
    "current_road" TEXT,
    "dist_m" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "pace_sec_km" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "rank" INTEGER NOT NULL DEFAULT 1,
    "ghost_target_pace" DOUBLE PRECISION,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "live_race_rooms_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "live_race_rooms_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "live_race_rooms_runner_id_fkey" FOREIGN KEY ("runner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "live_race_rooms_spectator_token_key" ON "live_race_rooms"("spectator_token");
CREATE INDEX "live_race_rooms_challenge_id_is_active_idx" ON "live_race_rooms"("challenge_id", "is_active");
CREATE INDEX "live_race_rooms_live_geom_gix" ON "live_race_rooms" USING GIST ("live_geom");

CREATE TABLE "race_cheers" (
    "id" TEXT NOT NULL,
    "room_id" TEXT NOT NULL,
    "cheer_sender" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "played_at" TIMESTAMP(3),
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "race_cheers_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "race_cheers_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "live_race_rooms"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "race_cheers_room_id_created_at_idx" ON "race_cheers"("room_id", "created_at");

-- Anti-Cheat Flags
CREATE TABLE "anti_cheat_flags" (
    "id" TEXT NOT NULL,
    "activity_id" TEXT NOT NULL,
    "rule_code" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'warning',
    "details_json" JSONB,
    "decision" "AntiCheatDecision" NOT NULL DEFAULT 'pending',
    "reviewed_by" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "anti_cheat_flags_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "anti_cheat_flags_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "anti_cheat_flags_activity_id_decision_idx" ON "anti_cheat_flags"("activity_id", "decision");

-- Fulfillment Orders
CREATE TABLE "fulfillment_orders" (
    "id" TEXT NOT NULL,
    "registration_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "kit_option" "KitOption" NOT NULL,
    "subtotal_amount" DECIMAL(10,2) NOT NULL,
    "shipping_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "total_amount" DECIMAL(10,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'PHP',
    "payment_provider" TEXT NOT NULL DEFAULT 'paymongo',
    "payment_channel" TEXT,
    "payment_ref" TEXT,
    "payment_status" TEXT NOT NULL DEFAULT 'pending',
    "status" "FulfillmentStatus" NOT NULL DEFAULT 'pending',
    "qc_photo_url" TEXT,
    "courier" TEXT,
    "tracking_no" TEXT,
    "shipping_address" TEXT,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "fulfillment_orders_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "fulfillment_orders_registration_id_fkey" FOREIGN KEY ("registration_id") REFERENCES "registrations"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "fulfillment_orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "fulfillment_orders_payment_ref_key" ON "fulfillment_orders"("payment_ref");
CREATE INDEX "fulfillment_orders_user_id_status_idx" ON "fulfillment_orders"("user_id", "status");

-- Medals
CREATE TABLE "medals" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "challenge_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "distance_key" TEXT NOT NULL,
    "tier" TEXT NOT NULL DEFAULT 'finisher',
    "asset_3d_url" TEXT,
    "unlocked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    CONSTRAINT "medals_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "medals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "medals_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "medals_user_id_challenge_id_distance_key_key" ON "medals"("user_id", "challenge_id", "distance_key");

-- Clubs & Club Members
CREATE TABLE "clubs" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT,
    "description" TEXT,
    "monthly_goal_km" DOUBLE PRECISION NOT NULL DEFAULT 500,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "clubs_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "clubs_slug_key" ON "clubs"("slug");

CREATE TABLE "club_members" (
    "id" TEXT NOT NULL,
    "club_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'member',
    "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "club_members_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "club_members_club_id_fkey" FOREIGN KEY ("club_id") REFERENCES "clubs"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "club_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "club_members_club_id_user_id_key" ON "club_members"("club_id", "user_id");

-- Segments & Efforts
CREATE TABLE "segments" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "road_name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "dist_m" DOUBLE PRECISION NOT NULL,
    "elev_gain_m" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "segment_geom" geometry(LineString, 4326),
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "segments_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "segments_slug_key" ON "segments"("slug");
CREATE INDEX "segments_city_is_deleted_idx" ON "segments"("city", "is_deleted");
CREATE INDEX "segments_segment_geom_gix" ON "segments" USING GIST ("segment_geom");

CREATE TABLE "segment_efforts" (
    "id" TEXT NOT NULL,
    "segment_id" TEXT NOT NULL,
    "activity_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "elapsed_sec" INTEGER NOT NULL,
    "pace_sec_km" DOUBLE PRECISION NOT NULL,
    "achieved_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "segment_efforts_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "segment_efforts_segment_id_fkey" FOREIGN KEY ("segment_id") REFERENCES "segments"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "segment_efforts_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activities"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "segment_efforts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "segment_efforts_segment_id_elapsed_sec_idx" ON "segment_efforts"("segment_id", "elapsed_sec");

-- SOS Events (PostGIS Point + GIST)
CREATE TABLE "sos_events" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "pin_lat" DOUBLE PRECISION NOT NULL,
    "pin_lng" DOUBLE PRECISION NOT NULL,
    "pin_geom" geometry(Point, 4326),
    "sos_pin_url" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "resolved_at" TIMESTAMP(3),
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "sos_events_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "sos_events_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "sos_events_user_id_status_idx" ON "sos_events"("user_id", "status");
CREATE INDEX "sos_events_pin_geom_gix" ON "sos_events" USING GIST ("pin_geom");
