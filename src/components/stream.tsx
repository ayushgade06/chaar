import { Bandage, Leaf, Package, TriangleAlert, type LucideIcon } from "lucide-react";
import { IN_SWM_2026, type Lang, type Stream } from "@rules/catalog";

export const STREAM_STYLE: Record<Stream, { icon: LucideIcon; fg: string; bg: string; soft: string; text: string; hex: string }> = {
  wet: { icon: Leaf, fg: "text-wet", bg: "bg-wet", soft: "bg-wet-soft", text: "text-white", hex: "#2e9e5b" },
  dry: { icon: Package, fg: "text-dry", bg: "bg-dry", soft: "bg-dry-soft", text: "text-white", hex: "#2f6fdb" },
  sanitary: { icon: Bandage, fg: "text-sanitary", bg: "bg-sanitary", soft: "bg-sanitary-soft", text: "text-white", hex: "#d64545" },
  special_care: { icon: TriangleAlert, fg: "text-ink", bg: "bg-special", soft: "bg-special-soft", text: "text-ink", hex: "#f2c230" },
};

export const streamName = (s: Stream, lang: Lang = "en") => IN_SWM_2026.streams[s].name[lang];

export function StreamIcon({ stream, className = "size-4" }: { stream: Stream; className?: string }) {
  const Icon = STREAM_STYLE[stream].icon;
  return <Icon className={className} aria-hidden strokeWidth={2.25} />;
}

/** Compact chip: icon + name. Colour is never the only signal. */
export function StreamBadge({ stream, lang = "en", size = "sm" }: { stream: Stream; lang?: Lang; size?: "sm" | "md" }) {
  const st = STREAM_STYLE[stream];
  return (
    <span
      lang={lang}
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${st.bg} ${st.text} ${
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm"
      } ${stream === "special_care" ? "ring-1 ring-ink/80 ring-inset" : ""}`}
    >
      <StreamIcon stream={stream} className={size === "sm" ? "size-3.5" : "size-4"} />
      {streamName(stream, lang)}
    </span>
  );
}

/** Small square swatch with icon, used in lists. */
export function StreamDot({ stream }: { stream: Stream }) {
  const st = STREAM_STYLE[stream];
  return (
    <span className={`inline-grid size-7 shrink-0 place-items-center rounded-md ${st.bg} ${st.text}`} aria-label={streamName(stream)}>
      <StreamIcon stream={stream} className="size-4" />
    </span>
  );
}
