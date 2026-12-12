import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import type { RulesPack, Stream } from "@rules/catalog";
import type { BBox, Swept, Verified } from "./pipeline";

export type VlmMode = "live" | "fixture" | "off";
export const vlmMode = (): VlmMode => {
  const m = process.env.VLM_MODE;
  if (m === "fixture" || m === "off") return m;
  return process.env.ANTHROPIC_API_KEY ? "live" : "off";
};
const MODEL = () => process.env.VLM_MODEL || "claude-haiku-5-5";
const TIMEOUT = () => Number(process.env.VLM_TIMEOUT_MS || 12000);

export type VlmInput = {
  image: { data: Buffer; width: number; height: number }; // JPEG, already ≤1024px long edge
  crops: { index: number; data: Buffer; detectorLabel: string; confidence: number }[];
  detectorBoxes: { label: string; bbox: BBox }[]; // normalised; told to the model so it doesn't re-list them
  declared: Stream;
  pack: RulesPack;
};
export type VlmResult =
  | { status: "ok"; verified: Verified[]; sweep: Swept[]; inputTokens: number; outputTokens: number; ms: number }
  | { status: "failed" | "timeout" | "disabled"; error?: string; ms: number; inputTokens?: number; outputTokens?: number };

function schemaFor(pack: RulesPack) {
  const labels = z.enum([...pack.items.map((i) => i.label), "unknown"] as unknown as [string, ...string[]]);
  const conf = z.enum(["high", "medium", "low"]);
  return z.object({
    verified: z.array(z.object({ index: z.number().int(), label: labels, confidence: conf, reason: z.string() })),
    sweep: z.array(z.object({
      label: labels, confidence: conf, reason: z.string(),
      box: z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() }).nullable(),
    })),
  });
}

// Stable system prompt (rules pack only) so it can be prompt-cached across scans.
export function systemPrompt(pack: RulesPack): string {
  const lines = pack.items.map((i) => `- ${i.label} → ${i.stream}: ${i.name.en}`);
  return [
    "You verify household waste photos for India's Solid Waste Management Rules 2026, which require four separate streams:",
    "wet (compostable food/garden waste), dry (plastic, paper, glass, metal, cartons), sanitary (pads, diapers, soiled tissue, masks), special_care (batteries, CFLs, medicines, syringes, thermometers, paint/pesticide containers, small e-waste).",
    "Indian context: milk pouches are dry; puja flowers are wet; sanitary waste is often wrapped in newspaper; blister strips of tablets are special_care.",
    "Closed label list (use exactly these labels, or \"unknown\"):",
    ...lines,
    "",
    "Rules:",
    "- Only report what you can actually see. Never guess. If you cannot identify an item confidently, use confidence \"low\" or label \"unknown\" — a human will check it.",
    "- \"high\" = clearly visible and unambiguous. \"medium\" = probable. \"low\" = a guess.",
    "- reason: at most 15 words, what visual evidence you used.",
    "- Boxes are absolute pixel coordinates in Image 0: x, y = top-left corner, w, h = width and height.",
  ].join("\n");
}

function userContent(inp: VlmInput): Anthropic.ContentBlockParam[] {
  const { width: W, height: H } = inp.image;
  const known = inp.detectorBoxes.map((d) =>
    `${d.label} at x=${Math.round(d.bbox[0] * W)}, y=${Math.round(d.bbox[1] * H)}, w=${Math.round(d.bbox[2] * W)}, h=${Math.round(d.bbox[3] * H)}`);
  const blocks: Anthropic.ContentBlockParam[] = [
    { type: "text", text: `Image 0: the full photo of a bag the household declared as "${inp.declared}" (${W}x${H} px).` },
    { type: "image", source: { type: "base64", media_type: "image/jpeg", data: inp.image.data.toString("base64") } },
  ];
  for (const c of inp.crops) {
    blocks.push({ type: "text", text: `Crop ${c.index}: the on-device detector guessed "${c.detectorLabel}" at ${(c.confidence * 100).toFixed(0)}% confidence.` });
    blocks.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: c.data.toString("base64") } });
  }
  blocks.push({
    type: "text",
    text: [
      inp.crops.length
        ? `Task 1 (verified): for each Crop 1..${inp.crops.length}, give the correct label for the main object in that crop.`
        : "Task 1 (verified): there are no crops; return an empty list.",
      "Task 2 (sweep): list every distinct waste item in Image 0 that is NOT already one of these detector boxes, up to 15 items, with its pixel box (or null if you cannot localise it). Look especially hard for small special_care and sanitary items and anything that does not belong in a "
        + `"${inp.declared}" bag.`,
      known.length ? `Already detected (do not re-list): ${known.join("; ")}.` : "Nothing has been detected yet, so list every distinct item you can see.",
    ].join("\n"),
  });
  return blocks;
}

let _client: Anthropic | null = null;
const client = () => (_client ??= new Anthropic());

export async function verifyAndSweep(inp: VlmInput): Promise<VlmResult> {
  const t0 = Date.now();
  const mode = vlmMode();
  if (mode === "off") return { status: "disabled", ms: 0 };
  if (mode === "fixture") {
    // Test-only path (VLM_MODE=fixture, UI shows a TEST MODE banner): confirms every crop as the detector said.
    return { status: "ok", verified: inp.crops.map((c) => ({ index: c.index, label: c.detectorLabel, confidence: "medium", reason: "fixture" })), sweep: [], inputTokens: 0, outputTokens: 0, ms: 0 };
  }
  const schema = schemaFor(inp.pack);
  let inTok = 0, outTok = 0;
  const deadline = t0 + TIMEOUT();
  for (let attempt = 0; attempt < 2; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining < 1500) break;
    try {
      const res = await client().messages.parse(
        {
          model: MODEL(),
          max_tokens: 4000,
          system: [{ type: "text", text: systemPrompt(inp.pack), cache_control: { type: "ephemeral" } }],
          messages: [{ role: "user", content: userContent(inp) }],
          output_config: { effort: "low", format: zodOutputFormat(schema) },
        },
        { timeout: remaining, maxRetries: 0 },
      );
      inTok += res.usage.input_tokens + (res.usage.cache_read_input_tokens ?? 0) + (res.usage.cache_creation_input_tokens ?? 0);
      outTok += res.usage.output_tokens;
      const out = res.parsed_output;
      if (res.stop_reason !== "end_turn" || !out) continue; // schema/stop failure → retry once
      const { width: W, height: H } = inp.image;
      const clamp = (n: number) => Math.min(1, Math.max(0, n));
      return {
        status: "ok",
        verified: out.verified,
        sweep: out.sweep.map((s) => ({
          label: s.label, confidence: s.confidence, reason: s.reason,
          bbox: s.box && s.box.w > 0 && s.box.h > 0
            ? [clamp(s.box.x / W), clamp(s.box.y / H), clamp(s.box.w / W), clamp(s.box.h / H)] as BBox
            : null,
        })),
        inputTokens: inTok, outputTokens: outTok, ms: Date.now() - t0,
      };
    } catch (e) {
      const timedOut = e instanceof Anthropic.APIConnectionTimeoutError || Date.now() >= deadline - 200;
      console.error(JSON.stringify({ evt: "vlm_error", attempt, timedOut, msg: (e as Error).message?.slice(0, 200) }));
      if (timedOut) return { status: "timeout", ms: Date.now() - t0, inputTokens: inTok, outputTokens: outTok };
      if (e instanceof Anthropic.APIError && e.status && e.status < 500 && e.status !== 429) break;
    }
  }
  return { status: "failed", ms: Date.now() - t0, inputTokens: inTok, outputTokens: outTok };
}
