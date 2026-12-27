"use client";

import { useEffect, useState } from "react";
import type { VesselPaintId, VesselType } from "@/types/member";

/**
 * Pictures of the live scene. Everyone sees them while the 3D loads, and browsers without WebGPU keep them.
 * How to take new ones: plans/scene-stills/stills.md
 */

/** Fades to the next picture only when it has arrived, so there is never a gap. */
function Crossfade({ sources }: { sources: { wide: string; tall?: string } }) {
  const key = sources.wide;
  const [shown, setShown] = useState<{ wide: string; tall?: string }[]>([]);

  useEffect(() => {
    if (shown.length < 2) return;
    const t = window.setTimeout(() => setShown((s) => s.slice(-1)), 900);
    return () => window.clearTimeout(t);
  }, [shown]);

  const pending = shown.some((s) => s.wide === key) ? null : sources;

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      {[...shown, ...(pending ? [pending] : [])].map((s) => (
        <picture key={s.wide}>
          {s.tall && <source media="(max-aspect-ratio: 4/5)" srcSet={s.tall} />}
          <img
            src={s.wide}
            alt=""
            decoding="async"
            onLoad={() => setShown((list) => (list.some((x) => x.wide === s.wide) ? list : [...list, s]))}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${
              s === pending ? "opacity-0" : "animate-[still-drift_26s_ease-in-out_infinite_alternate] opacity-100 motion-reduce:animate-none"
            }`}
          />
        </picture>
      ))}
    </div>
  );
}

export type StillLight = "night" | "dusk" | "day";

export function voyageStill(stop: number, paint: VesselPaintId, light: StillLight, snow: boolean): string {
  if (stop === 0) return `0-${light}-${snow ? "snow" : "green"}`;
  if (stop === 2 || stop === 3) return `${stop}-${paint}`;
  return String(stop);
}

export function VoyageStills(props: { stop: number; paint: VesselPaintId; light: StillLight; snow: boolean }) {
  const name = voyageStill(props.stop, props.paint, props.light, props.snow);
  return <Crossfade sources={{ wide: `/scene/voyage/${name}-wide.webp`, tall: `/scene/voyage/${name}-tall.webp` }} />;
}

export type YardStage = "ribs" | "planked" | "painted" | "rigged" | "sea";

export const yardStill = (type: VesselType, stage: YardStage, paint: VesselPaintId) =>
  stage === "ribs" || stage === "planked" ? `${type}-${stage}` : `${type}-${stage}-${paint}`;

export function YardStills(props: { type: VesselType; stage: YardStage; paint: VesselPaintId }) {
  return <Crossfade sources={{ wide: `/scene/yard/${yardStill(props.type, props.stage, props.paint)}.webp` }} />;
}
