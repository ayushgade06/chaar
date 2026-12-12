CREATE TYPE "public"."lang" AS ENUM('en', 'hi', 'mr');--> statement-breakpoint
CREATE TYPE "public"."detection_source" AS ENUM('detector', 'vlm_verify', 'vlm_sweep', 'human');--> statement-breakpoint
CREATE TYPE "public"."stream" AS ENUM('wet', 'dry', 'sanitary', 'special_care');--> statement-breakpoint
CREATE TYPE "public"."vlm_confidence" AS ENUM('high', 'medium', 'low');--> statement-breakpoint
CREATE TYPE "public"."vlm_status" AS ENUM('ok', 'skipped', 'failed', 'timeout', 'disabled');--> statement-breakpoint
CREATE TABLE "catalog_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"rules_pack_id" text NOT NULL,
	"label" text NOT NULL,
	"stream" "stream" NOT NULL,
	"recyclable" boolean NOT NULL,
	"avg_mass_g" integer NOT NULL,
	"rate_inr_per_kg" real NOT NULL,
	"rate_source" text NOT NULL,
	"rate_date" text NOT NULL,
	"i18n" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "collectors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"society_id" uuid NOT NULL,
	"display_name" text NOT NULL,
	"pin_hash" text NOT NULL,
	"language" "lang" DEFAULT 'mr' NOT NULL,
	"active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "corrections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"detection_id" uuid,
	"scan_id" uuid NOT NULL,
	"old_label" text,
	"new_label" text NOT NULL,
	"by_role" text NOT NULL,
	"by_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "detections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scan_id" uuid NOT NULL,
	"label" text NOT NULL,
	"stream" "stream",
	"confidence" real,
	"bbox" jsonb,
	"source" "detection_source" NOT NULL,
	"vlm_confidence" "vlm_confidence",
	"reason" text,
	"misplaced" boolean DEFAULT false NOT NULL,
	"needs_human" boolean DEFAULT false NOT NULL,
	"superseded" boolean DEFAULT false NOT NULL,
	"crop_image_id" uuid
);
--> statement-breakpoint
CREATE TABLE "households" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"society_id" uuid NOT NULL,
	"flat_label" text NOT NULL,
	"token" text NOT NULL,
	"language" "lang" DEFAULT 'mr' NOT NULL,
	"consent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "images" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"mime" text NOT NULL,
	"data" "bytea" NOT NULL,
	"consent_for_training" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "model_versions" (
	"id" text PRIMARY KEY NOT NULL,
	"onnx_url" text NOT NULL,
	"tau_lo" real NOT NULL,
	"tau_hi" real NOT NULL,
	"metrics" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rules_packs" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"version" text NOT NULL,
	"effective_from" text NOT NULL,
	"source_urls" jsonb NOT NULL,
	"penalties" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_scan_id" uuid NOT NULL,
	"household_id" uuid NOT NULL,
	"collector_id" uuid,
	"declared_stream" "stream" NOT NULL,
	"image_id" uuid,
	"captured_at" timestamp with time zone NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"model_version_id" text,
	"detector_runtime" text,
	"provisional_score" integer,
	"final_score" integer NOT NULL,
	"grade" text NOT NULL,
	"segregated" boolean NOT NULL,
	"needs_review" boolean NOT NULL,
	"inr_recoverable" real NOT NULL,
	"inr_at_risk" real NOT NULL,
	"vlm_status" "vlm_status" NOT NULL,
	"vlm_input_tokens" integer,
	"vlm_output_tokens" integer,
	"latency_ms" jsonb,
	"is_synthetic" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "societies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"city" text NOT NULL,
	"rules_pack_id" text NOT NULL,
	"manager_passcode_hash" text NOT NULL,
	"is_demo" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "catalog_items" ADD CONSTRAINT "catalog_items_rules_pack_id_rules_packs_id_fk" FOREIGN KEY ("rules_pack_id") REFERENCES "public"."rules_packs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collectors" ADD CONSTRAINT "collectors_society_id_societies_id_fk" FOREIGN KEY ("society_id") REFERENCES "public"."societies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "corrections" ADD CONSTRAINT "corrections_detection_id_detections_id_fk" FOREIGN KEY ("detection_id") REFERENCES "public"."detections"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "corrections" ADD CONSTRAINT "corrections_scan_id_scans_id_fk" FOREIGN KEY ("scan_id") REFERENCES "public"."scans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detections" ADD CONSTRAINT "detections_scan_id_scans_id_fk" FOREIGN KEY ("scan_id") REFERENCES "public"."scans"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "detections" ADD CONSTRAINT "detections_crop_image_id_images_id_fk" FOREIGN KEY ("crop_image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "households" ADD CONSTRAINT "households_society_id_societies_id_fk" FOREIGN KEY ("society_id") REFERENCES "public"."societies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scans" ADD CONSTRAINT "scans_household_id_households_id_fk" FOREIGN KEY ("household_id") REFERENCES "public"."households"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scans" ADD CONSTRAINT "scans_collector_id_collectors_id_fk" FOREIGN KEY ("collector_id") REFERENCES "public"."collectors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scans" ADD CONSTRAINT "scans_image_id_images_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."images"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "societies" ADD CONSTRAINT "societies_rules_pack_id_rules_packs_id_fk" FOREIGN KEY ("rules_pack_id") REFERENCES "public"."rules_packs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "catalog_pack_label" ON "catalog_items" USING btree ("rules_pack_id","label");--> statement-breakpoint
CREATE INDEX "corrections_scan" ON "corrections" USING btree ("scan_id");--> statement-breakpoint
CREATE INDEX "detections_scan" ON "detections" USING btree ("scan_id");--> statement-breakpoint
CREATE UNIQUE INDEX "households_token" ON "households" USING btree ("token");--> statement-breakpoint
CREATE UNIQUE INDEX "households_society_flat" ON "households" USING btree ("society_id","flat_label");--> statement-breakpoint
CREATE INDEX "households_society" ON "households" USING btree ("society_id");--> statement-breakpoint
CREATE INDEX "images_created" ON "images" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "scans_client_scan_id" ON "scans" USING btree ("client_scan_id");--> statement-breakpoint
CREATE INDEX "scans_household_captured" ON "scans" USING btree ("household_id","captured_at" desc);--> statement-breakpoint
CREATE INDEX "scans_collector_captured" ON "scans" USING btree ("collector_id","captured_at");--> statement-breakpoint
CREATE INDEX "scans_captured" ON "scans" USING btree ("captured_at");