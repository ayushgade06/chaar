import { sql } from "drizzle-orm";
import {
  boolean, customType, index, integer, jsonb, pgEnum, pgTable, real, text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });

export const streamEnum = pgEnum("stream", ["wet", "dry", "sanitary", "special_care"]);
export const langEnum = pgEnum("lang", ["en", "hi", "mr"]);
export const sourceEnum = pgEnum("detection_source", ["detector", "vlm_verify", "vlm_sweep", "human"]);
export const vlmConfEnum = pgEnum("vlm_confidence", ["high", "medium", "low"]);
export const vlmStatusEnum = pgEnum("vlm_status", ["ok", "skipped", "failed", "timeout", "disabled"]);

export const rulesPacks = pgTable("rules_packs", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  version: text("version").notNull(),
  effectiveFrom: text("effective_from").notNull(),
  sourceUrls: jsonb("source_urls").$type<string[]>().notNull(),
  penalties: jsonb("penalties").notNull(),
});

export const catalogItems = pgTable("catalog_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  rulesPackId: text("rules_pack_id").notNull().references(() => rulesPacks.id),
  label: text("label").notNull(),
  stream: streamEnum("stream").notNull(),
  recyclable: boolean("recyclable").notNull(),
  avgMassG: integer("avg_mass_g").notNull(),
  rateInrPerKg: real("rate_inr_per_kg").notNull(),
  rateSource: text("rate_source").notNull(),
  rateDate: text("rate_date").notNull(),
  i18n: jsonb("i18n").notNull(), // {name, explain, fix} x {en, hi, mr}
}, (t) => [uniqueIndex("catalog_pack_label").on(t.rulesPackId, t.label)]);

export const societies = pgTable("societies", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  rulesPackId: text("rules_pack_id").notNull().references(() => rulesPacks.id),
  managerPasscodeHash: text("manager_passcode_hash").notNull(),
  isDemo: boolean("is_demo").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const households = pgTable("households", {
  id: uuid("id").primaryKey().defaultRandom(),
  societyId: uuid("society_id").notNull().references(() => societies.id, { onDelete: "cascade" }),
  flatLabel: text("flat_label").notNull(),
  token: text("token").notNull(),
  language: langEnum("language").notNull().default("mr"),
  consentAt: timestamp("consent_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("households_token").on(t.token),
  uniqueIndex("households_society_flat").on(t.societyId, t.flatLabel),
  index("households_society").on(t.societyId),
]);

export const collectors = pgTable("collectors", {
  id: uuid("id").primaryKey().defaultRandom(),
  societyId: uuid("society_id").notNull().references(() => societies.id, { onDelete: "cascade" }),
  displayName: text("display_name").notNull(),
  pinHash: text("pin_hash").notNull(),
  language: langEnum("language").notNull().default("mr"),
  active: boolean("active").notNull().default(true),
});

export const modelVersions = pgTable("model_versions", {
  id: text("id").primaryKey(),
  onnxUrl: text("onnx_url").notNull(),
  tauLo: real("tau_lo").notNull(),
  tauHi: real("tau_hi").notNull(),
  metrics: jsonb("metrics"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ponytail: images live in Postgres (bytea) instead of Vercel Blob — private by
// default, one fewer service, deletable with one SQL statement. Move to object
// storage if volume outgrows the DB plan (~2.5k scans per 0.5 GB).
export const images = pgTable("images", {
  id: uuid("id").primaryKey().defaultRandom(),
  kind: text("kind").$type<"raw" | "crop">().notNull(),
  mime: text("mime").notNull(),
  data: bytea("data").notNull(),
  consentForTraining: boolean("consent_for_training").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("images_created").on(t.createdAt)]);

export const scans = pgTable("scans", {
  id: uuid("id").primaryKey().defaultRandom(),
  clientScanId: uuid("client_scan_id").notNull(),
  householdId: uuid("household_id").notNull().references(() => households.id, { onDelete: "cascade" }),
  collectorId: uuid("collector_id").references(() => collectors.id, { onDelete: "set null" }),
  declaredStream: streamEnum("declared_stream").notNull(),
  imageId: uuid("image_id").references(() => images.id, { onDelete: "set null" }),
  capturedAt: timestamp("captured_at", { withTimezone: true }).notNull(),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  modelVersionId: text("model_version_id"),
  detectorRuntime: text("detector_runtime"), // webgpu | wasm | none
  provisionalScore: integer("provisional_score"),
  finalScore: integer("final_score").notNull(),
  grade: text("grade").notNull(),
  segregated: boolean("segregated").notNull(),
  needsReview: boolean("needs_review").notNull(),
  inrRecoverable: real("inr_recoverable").notNull(),
  inrAtRisk: real("inr_at_risk").notNull(),
  vlmStatus: vlmStatusEnum("vlm_status").notNull(),
  vlmInputTokens: integer("vlm_input_tokens"),
  vlmOutputTokens: integer("vlm_output_tokens"),
  latencyMs: jsonb("latency_ms").$type<Record<string, number>>(),
  isSynthetic: boolean("is_synthetic").notNull().default(false),
}, (t) => [
  uniqueIndex("scans_client_scan_id").on(t.clientScanId),
  index("scans_household_captured").on(t.householdId, sql`${t.capturedAt} desc`),
  index("scans_collector_captured").on(t.collectorId, t.capturedAt),
  index("scans_captured").on(t.capturedAt),
]);

export const detections = pgTable("detections", {
  id: uuid("id").primaryKey().defaultRandom(),
  scanId: uuid("scan_id").notNull().references(() => scans.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  stream: streamEnum("stream"),
  confidence: real("confidence"),
  bbox: jsonb("bbox").$type<[number, number, number, number] | null>(), // normalised x,y,w,h
  source: sourceEnum("source").notNull(),
  vlmConfidence: vlmConfEnum("vlm_confidence"),
  reason: text("reason"),
  misplaced: boolean("misplaced").notNull().default(false),
  needsHuman: boolean("needs_human").notNull().default(false),
  superseded: boolean("superseded").notNull().default(false),
  cropImageId: uuid("crop_image_id").references(() => images.id, { onDelete: "set null" }),
}, (t) => [index("detections_scan").on(t.scanId)]);

export const corrections = pgTable("corrections", {
  id: uuid("id").primaryKey().defaultRandom(),
  detectionId: uuid("detection_id").references(() => detections.id, { onDelete: "set null" }),
  scanId: uuid("scan_id").notNull().references(() => scans.id, { onDelete: "cascade" }),
  oldLabel: text("old_label"),
  newLabel: text("new_label").notNull(),
  byRole: text("by_role").notNull(),
  byId: text("by_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("corrections_scan").on(t.scanId)]);
