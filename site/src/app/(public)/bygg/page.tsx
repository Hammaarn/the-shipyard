"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { DirectorFrame } from "@/components/ocean/fft-ocean-scene";
import {
  ambientPoses,
  blendShots,
  clamp01,
  heroPoses,
  heroVessels,
  hullPose,
  ramp,
  SEA,
  YARD,
  type BuildState,
} from "@/components/voyage/course";
import { ARCHIPELAGO_HARBORS } from "@/lib/data/archipelago-harbors";
import { AMBIENT_SAILING_VESSELS } from "@/lib/data/community-data";
import { VESSEL_PAINT_LIST } from "@/lib/data/ship-stages";
import { YardStills } from "@/components/voyage/stills";
import { useCommunityStore } from "@/lib/store";
import { seasonOf } from "@/components/ocean/swedish-light";
import type { VesselPaintId, VesselType } from "@/types/member";

const Ocean = dynamic(() => import("@/components/ocean/fft-ocean-canvas").then((m) => m.FftOceanCanvas), {
  ssr: false,
});

const HULLS: { id: VesselType; label: string; note: string }[] = [
  { id: "sloop", label: "Slup", note: "En mast. Litet och snabbt." },
  { id: "schooner", label: "Skonare", note: "Två master. Ett lag ombord." },
  { id: "galleon", label: "Galeon", note: "Tre master. Stort bygge." },
];

/** Seconds from the wedges being knocked out to open sea. */
const VOYAGE = 15;

export default function ByggPage() {
  const launchCustomShip = useCommunityStore((s) => s.launchCustomShip);
  const member = useCommunityStore((s) => s.getCurrentMember());
  const [name, setName] = useState("");
  const [type, setType] = useState<VesselType>("schooner");
  const [paint, setPaint] = useState<VesselPaintId | null>(null);
  const [harbor, setHarbor] = useState("");
  const [phase, setPhase] = useState<"yard" | "sailing">("yard");

  const goal = useRef({ frames: 1, planks: 0, paint: 0, rig: 0 });
  const now = useRef<BuildState>({ frames: 0, planks: 0, rig: 0, paint: 0, sails: 0, slide: 0, sail: 0 });
  const paintRef = useRef<VesselPaintId>("falu");
  const hold = useRef({ down: false, value: 0, raf: 0 });
  const leverRef = useRef<HTMLSpanElement>(null);
  const voyage = useRef(-1);
  const clock = useRef(0);

  const vessels = useMemo(() => [...AMBIENT_SAILING_VESSELS, ...heroVessels(type, "Ditt projekt")], [type]);

  const planked = name.trim().length > 0;
  const painted = planked && paint !== null;
  const rigged = painted && harbor !== "";
  useEffect(() => {
    goal.current = { frames: 1, planks: planked ? 1 : 0, paint: painted ? 1 : 0, rig: rigged ? 1 : 0 };
    if (paint) paintRef.current = paint;
  }, [planked, painted, rigged, paint]);

  const director = useCallback((dt: number): DirectorFrame => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    clock.current += still ? 0 : dt;
    const s = now.current;
    const toward = (v: number, g: number, perSecond: number) =>
      still ? g : v < g ? Math.min(g, v + dt * perSecond) : Math.max(g, v - dt * perSecond);

    s.frames = toward(s.frames, goal.current.frames, 0.6);
    s.planks = toward(s.planks, goal.current.planks, 0.55);
    if (s.planks >= 1 || goal.current.paint === 0) s.paint = toward(s.paint, goal.current.paint, 0.6);
    if (s.planks >= 1 || goal.current.rig === 0) s.rig = toward(s.rig, goal.current.rig, 0.5);

    if (voyage.current >= 0) voyage.current = still ? VOYAGE : Math.min(VOYAGE, voyage.current + dt);

    const v = Math.max(0, voyage.current);
    s.slide = Math.pow(clamp01(v / 2.6), 2.1);
    s.sails = ramp(v, 2.4, 5.2);
    s.sail = v < 2.6 ? 0 : 0.42 * (1 - Math.pow(1 - clamp01((v - 2.6) / (VOYAGE - 2.6)), 1.7)) + 0.001;

    const hit = hullPose(0.86, 0);
    const sway = Math.sin(clock.current * 0.16) * 2.4;
    const f = blendShots(YARD, SEA, ramp(v, 0.2, 5.2));
    return {
      ...f,
      position: [f.position[0] + sway, f.position[1], f.position[2]],
      season: seasonOf(new Date()),
      splash: v > 2.15 && v < 9 && !still ? { x: hit.x, z: hit.z, heading: hit.heading, age: v - 2.15, strength: 1 } : undefined,
      poses: { ...ambientPoses(clock.current), ...heroPoses(s, paintRef.current) },
    };
  }, []);

  // A launched ship is saved once, in this browser, and joins the fleet on the home page
  const saved = useRef(false);
  useEffect(() => {
    if (phase !== "sailing" || saved.current || !paint) return;
    saved.current = true;
    launchCustomShip({
      name: name.trim(),
      type,
      description: `Sjösatt från ${harbor}.`,
      stack: [],
      llmsUsed: [],
      harbor,
      stage: "shipped",
      paintColor: paint,
      authorName: member?.displayName ?? "Ny skeppare",
    });
  }, [phase, paint, name, type, harbor, member, launchCustomShip]);

  const reset = () => {
    saved.current = false;
    voyage.current = -1;
    hold.current = { down: false, value: 0, raf: 0 };
    now.current = { frames: 0, planks: 0, rig: 0, paint: 0, sails: 0, slide: 0, sail: 0 };
    setName("");
    setPaint(null);
    setHarbor("");
    setPhase("yard");
  };

  // The button keeps its own time, so it works with or without the 3D scene
  const press = (down: boolean) => {
    const h = hold.current;
    h.down = down && rigged;
    if (h.raf) return;
    let last = performance.now();
    const tick = (now: number) => {
      h.value = clamp01(h.value + ((now - last) / 1000) * (h.down ? 1 / 1.1 : -2.2));
      last = now;
      if (leverRef.current) leverRef.current.style.transform = `scaleX(${h.value})`;
      h.raf = 0;
      if (h.value >= 1) {
        voyage.current = 0;
        setPhase("sailing");
        // On a phone the button sits below the scene: bring the launch into view
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (h.down || h.value > 0) {
        h.raf = requestAnimationFrame(tick);
      }
    };
    h.raf = requestAnimationFrame(tick);
  };

  const label = "block text-[15px] font-semibold text-[#0f2331]";
  const step = (on: boolean) => `transition-opacity duration-300 ${on ? "" : "pointer-events-none opacity-40"}`;

  return (
    <div className="relative left-1/2 grid h-[calc(100svh-59px)] min-h-[640px] w-screen -translate-x-1/2 grid-cols-[minmax(380px,440px)_1fr] bg-[#f6f4ed] text-[#0f2331] max-lg:h-auto max-lg:grid-cols-1">
      <aside className="flex flex-col overflow-y-auto px-9 py-8 max-lg:order-2 max-sm:px-5">
        {phase === "yard" ? (
          <>
            <h1 className="text-[clamp(38px,3.6vw,54px)] font-bold leading-[0.98] tracking-[-0.045em]">
              Vad bygger <em className="font-display font-normal italic text-[#b3381c]">du?</em>
            </h1>

            <div className="mt-7">
              <label htmlFor="ship-name" className={label}>
                Skeppets namn
              </label>
              <input
                id="ship-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={28}
                autoComplete="off"
                placeholder="Ditt projekt"
                className="mt-2 w-full border-b-2 border-[#0f2331] bg-transparent pb-1.5 font-display text-[34px] italic leading-tight placeholder-[#6c7982] outline-none focus:border-[#b3381c]"
              />
            </div>

            <fieldset className="mt-7">
              <legend className={label}>Skrov</legend>
              <div className="mt-2 divide-y divide-[#d7d5ca] border-y border-[#d7d5ca]">
                {HULLS.map((h) => (
                  <label
                    key={h.id}
                    className={`flex min-h-[48px] cursor-pointer items-center gap-3 px-1 transition-colors hover:bg-[#eeebe2] ${
                      type === h.id ? "bg-[#eeebe2]" : ""
                    }`}
                  >
                    <input type="radio" name="hull" checked={type === h.id} onChange={() => setType(h.id)} className="h-4 w-4 accent-[#b3381c]" />
                    <span className="w-[76px] text-[17px] font-semibold">{h.label}</span>
                    <span className="text-[15px] text-[#4d5c66]">{h.note}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className={`mt-7 ${step(planked)}`} disabled={!planked}>
              <legend className={label}>Färg</legend>
              <div className="mt-2.5 grid grid-cols-4 gap-2.5">
                {VESSEL_PAINT_LIST.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={paint === p.id}
                    onClick={() => setPaint(p.id)}
                    className="group cursor-pointer text-left"
                  >
                    <span
                      className={`block h-12 rounded-[4px] transition-transform duration-200 group-hover:-translate-y-0.5 ${
                        paint === p.id ? "outline-2 outline-offset-[3px] outline-[#0f2331]" : ""
                      }`}
                      style={{ background: p.hex }}
                    />
                    <span className="mt-1.5 block text-[13px] leading-tight text-[#23333f]">{p.label}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className={`mt-7 ${step(painted)}`}>
              <label htmlFor="ship-harbor" className={label}>
                Hemmahamn
              </label>
              <select
                id="ship-harbor"
                value={harbor}
                disabled={!painted}
                onChange={(e) => setHarbor(e.target.value)}
                className="mt-2 h-12 w-full cursor-pointer rounded-[4px] border border-[#6c7982] bg-white px-3 text-[17px]"
              >
                <option value="">Välj hamn</option>
                {ARCHIPELAGO_HARBORS.map((h) => (
                  <option key={h.id} value={h.name}>
                    {h.name}, {h.region.split(" · ")[0]}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={!rigged}
              onPointerDown={() => press(true)}
              onPointerUp={() => press(false)}
              onPointerLeave={() => press(false)}
              onPointerCancel={() => press(false)}
              onBlur={() => press(false)}
              onContextMenu={(e) => e.preventDefault()}
              onKeyDown={(e) => (e.key === " " || e.key === "Enter") && press(true)}
              onKeyUp={() => press(false)}
              className="relative mt-8 h-[62px] w-full shrink-0 cursor-pointer touch-none select-none overflow-hidden rounded-[4px] bg-[#0f2331] text-[19px] font-bold text-white disabled:cursor-not-allowed disabled:bg-[#d7d5ca] disabled:text-[#4d5c66]"
            >
              <span ref={leverRef} aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-[#b3381c]" />
              <span className="relative">{rigged ? "Håll in för att sjösätta" : "Bygg klart först"}</span>
            </button>
          </>
        ) : (
          <div className="my-auto">
            <h1 className="text-[clamp(42px,4.4vw,66px)] font-bold leading-[0.96] tracking-[-0.045em]">
              <em className="font-display font-normal italic text-[#b3381c]">{name.trim()}</em> är till havs.
            </h1>
            <p className="mt-5 text-[18px] leading-[1.5] text-[#4d5c66]">Hemmahamn {harbor}. Nu behöver skeppet en besättning.</p>
            <div className="mt-8 flex flex-col gap-3">
              <a
                href="/home#matchning"
                className="flex h-[56px] items-center justify-center rounded-[4px] bg-[#0f2331] text-[18px] font-bold text-white transition-colors hover:bg-[#b3381c]"
              >
                Hitta besättning
              </a>
              <button type="button" onClick={reset} className="h-[48px] cursor-pointer text-[16px] font-semibold text-[#0f2331] underline underline-offset-4">
                Bygg ett till
              </button>
            </div>
          </div>
        )}
      </aside>

      <div className="relative overflow-hidden max-lg:order-1 max-lg:h-[52svh]">
        <Ocean className="!absolute inset-0" intensity={1} vessels={vessels} director={director}
          bare
          stills={
            <YardStills
              type={type}
              stage={phase === "sailing" ? "sea" : rigged ? "rigged" : painted ? "painted" : planked ? "planked" : "ribs"}
              paint={paint ?? "falu"}
            />
          }
        />
      </div>
    </div>
  );
}
