"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { DirectorFrame, ProjectedLandmarkAnchor } from "@/components/ocean/fft-ocean-scene";
import { sceneSun, seasonOf } from "@/components/ocean/swedish-light";
import { AMBIENT_SAILING_VESSELS, CANONICAL_SKILLS } from "@/lib/data/community-data";
import { VESSEL_PAINT_LIST } from "@/lib/data/ship-stages";
import { useCommunityStore } from "@/lib/store";
import { useHasHydrated } from "@/lib/utils/use-has-hydrated";
import type { ShippedVessel, VesselPaintId } from "@/types/member";
import { blendShots, buildAt, fleetPoses, heroPoses, heroVessels, hullPose, ramp, TALL, WIDE } from "./course";
import { VoyageStills, type StillLight } from "./stills";

const Ocean = dynamic(() => import("@/components/ocean/fft-ocean-canvas").then((m) => m.FftOceanCanvas), {
  ssr: false,
});

const STOPS = ["Inloppet", "I hamn", "Målning", "Skippat", "Besättning"] as const;
const LAST = STOPS.length - 1;

interface Sun {
  sunElevation: number;
  sunAzimuth: number;
}

/** The voyage starts in the light over Stockholm right now, launches at today's noon and ends at night. */
function lightFor(date: Date): Sun[] {
  const noon = new Date(date);
  noon.setUTCHours(11, 0, 0, 0);
  const high = Math.max(sceneSun(noon).sunElevation, 8);
  return [
    sceneSun(date),
    { sunElevation: Math.min(8, high), sunAzimuth: 240 },
    { sunElevation: Math.min(16, high), sunAzimuth: 246 },
    { sunElevation: high, sunAzimuth: 256 },
    { sunElevation: -11, sunAzimuth: 300 },
  ];
}

export function HomeVoyage() {
  const hydrated = useHasHydrated();
  const storeShips = useCommunityStore((s) => s.shippedVessels);
  const trackRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const eased = useRef(0);
  const clock = useRef(0);
  const hitAt = useRef(-1);
  const paintRef = useRef<VesselPaintId>("falu");
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const view = useRef({ tall: false, still: false });
  const today = useRef<{ light: Sun[]; season: ReturnType<typeof seasonOf> } | null>(null);
  const [stop, setStop] = useState(0);
  const [paint, setPaint] = useState<VesselPaintId>("falu");
  const [sky, setSky] = useState<{ light: StillLight; snow: boolean } | null>(null);
  const dark = sky?.light === "night";
  const [now, setNow] = useState("");

  // The visitor's own launched ships sail first, the archipelago's boats fill the rest
  const fleet = useMemo<ShippedVessel[]>(() => {
    const own = hydrated ? storeShips.filter((v) => (v.stage ?? "shipped") === "shipped").slice(0, 3) : [];
    return [...own, ...AMBIENT_SAILING_VESSELS].slice(0, 3);
  }, [hydrated, storeShips]);
  const vessels = useMemo(() => [...fleet, ...heroVessels("schooner", "Ditt projekt")], [fleet]);

  useEffect(() => {
    const read = () => {
      const date = new Date();
      const light = lightFor(date);
      const season = seasonOf(date);
      today.current = { light, season };
      const up = light[0].sunElevation;
      setSky({ light: up < 1.5 ? "night" : up < 15 ? "dusk" : "day", snow: season.snow > 0.4 });
      setNow(new Intl.DateTimeFormat("sv-SE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Stockholm" }).format(date));
    };
    queueMicrotask(read);
    const timer = window.setInterval(read, 60_000);

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const measure = () => {
      view.current = { tall: window.innerWidth / window.innerHeight < 0.8, still: motion.matches };
      const el = trackRef.current;
      if (!el) return;
      const span = el.offsetHeight - window.innerHeight;
      const top = el.getBoundingClientRect().top;
      progress.current = Math.min(LAST, Math.max(0, (-top / span) * LAST));
      setStop(Math.round(progress.current));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") pointer.current = { x: e.clientX, y: e.clientY };
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    motion.addEventListener("change", measure);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      motion.removeEventListener("change", measure);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const director = useCallback(
    (dt: number): DirectorFrame => {
      const { tall, still } = view.current;
      const day = (today.current ??= { light: lightFor(new Date()), season: seasonOf(new Date()) });
      if (!still) clock.current += dt;
      const goal = still ? Math.round(progress.current) : progress.current;
      eased.current = still ? goal : eased.current + (goal - eased.current) * (1 - Math.exp(-dt * 4.5));
      const p = eased.current;
      const i = Math.min(LAST - 1, Math.floor(p));
      const t = ramp(p - i, 0.12, 0.88);
      const frames = tall ? TALL : WIDE;
      const shot = blendShots({ ...frames[i], ...day.light[i] }, { ...frames[i + 1], ...day.light[i + 1] }, t);

      const build = buildAt(p);
      const slide = build.slide;
      // The splash runs on the clock, not on the scroll, so it always plays at full speed
      if (slide < 0.7) hitAt.current = -1;
      else if (hitAt.current < 0 && slide > 0.84 && p < 3.2) hitAt.current = clock.current;
      const age = hitAt.current < 0 ? -1 : clock.current - hitAt.current;
      const hit = hullPose(0.86, 0);

      return {
        ...shot,
        season: day.season,
        splash: age >= 0 && age < 7 && !still ? { x: hit.x, z: hit.z, heading: hit.heading, age, strength: 1 } : undefined,
        poses: {
          ...fleetPoses(fleet.map((v) => v.id), clock.current),
          ...heroPoses(build, paintRef.current),
        },
      };
    },
    [fleet]
  );

  const onLandmarks = useCallback((marks: ProjectedLandmarkAnchor[]) => {
    const beam = beamRef.current;
    const fyr = marks.find((m) => m.id === "island-landsort-fyr");
    if (!beam || !fyr) return;
    beam.style.opacity = String(fyr.visible ? ramp(eased.current, 3.55, 3.9) : 0);
    // Follows the mouse. Without one, the lamp sweeps by itself.
    const lampY = fyr.y + 26;
    const box = beam.parentElement?.getBoundingClientRect();
    const at = pointer.current;
    const angle = at && box ? Math.atan2(at.y - box.top - lampY, at.x - box.left - fyr.x) : Math.PI * 0.78 + Math.sin(clock.current * 0.35) * 0.55;
    beam.style.transform = `translate3d(${fyr.x}px, ${lampY}px, 0) rotate(${angle}rad)`;
  }, []);

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    const top = window.scrollY + el.getBoundingClientRect().top;
    window.scrollTo({ top: top + (span * i) / LAST, behavior: view.current.still ? "auto" : "smooth" });
  };

  const pick = (id: VesselPaintId) => {
    paintRef.current = id;
    setPaint(id);
  };

  const panel = (i: number) => ({
    inert: stop !== i,
    "data-on": stop === i,
    className:
      "absolute transition-[opacity,translate] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none data-[on=false]:translate-y-6 data-[on=false]:opacity-0",
  });
  const side = "left-[6vw] top-[calc(50%+29px)] w-[400px] -translate-y-1/2 max-sm:inset-x-4 max-sm:bottom-5 max-sm:top-auto max-sm:w-auto max-sm:translate-y-0";
  const card = "rounded-[5px] bg-[#f6f4ed] p-6 text-[#0f2331] shadow-[0_24px_60px_-24px_rgba(11,27,38,0.55)] sm:p-8";
  const h2 = "text-[clamp(28px,4vw,52px)] font-bold leading-[1.02] tracking-[-0.04em]";
  const em = "font-display font-normal italic text-[#b3381c]";

  return (
    <div ref={trackRef} className="relative left-1/2 -mt-[59px] w-screen -translate-x-1/2" style={{ height: `${STOPS.length * 130}vh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#0f2331]">
        <Ocean className="!absolute inset-0" intensity={1} vessels={vessels} director={director} onLandmarksUpdate={onLandmarks} bare stills={sky && <VoyageStills stop={stop} paint={paint} {...sky} />} />

        <div
          ref={beamRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-[-130px] h-[260px] w-[1500px] origin-left opacity-0 mix-blend-screen"
          style={{
            clipPath: "polygon(0 49%, 100% 0, 100% 100%, 0 51%)",
            background: "linear-gradient(90deg, rgba(255,226,160,.85), rgba(255,214,140,.28) 35%, rgba(255,214,140,0) 92%)",
          }}
        />

        <section aria-label="Inloppet" {...panel(0)}>
          <div className={`absolute left-[6vw] top-[calc(58px+7vh)] w-[min(760px,88vw)] max-sm:left-5 ${dark ? "text-white" : "text-[#0f2331]"}`}>
            <h1 className="text-[clamp(42px,7.2vw,108px)] font-bold leading-[0.93] tracking-[-0.05em]">
              Skärgårdens varv där byggare{" "}
              <em className={`font-display font-normal italic ${dark ? "text-[#ffd48c]" : "text-[#a02f15]"}`}>mönstrar på.</em>
            </h1>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/bygg"
                className="inline-flex h-[52px] items-center rounded-[4px] bg-[#b3381c] px-6 text-[17px] font-bold text-white transition-colors hover:bg-[#992d14]"
              >
                Bygg ditt skepp
              </Link>
              <button
                type="button"
                onClick={() => goTo(1)}
                className={`h-[52px] cursor-pointer rounded-[4px] px-5 text-[17px] font-bold transition-colors ${
                  dark ? "bg-white/15 text-white hover:bg-white/25" : "bg-[#0f2331]/10 text-[#0f2331] hover:bg-[#0f2331]/20"
                }`}
              >
                Följ resan
              </button>
            </div>
          </div>
        </section>
        {now && (
          <p
            className={`absolute bottom-16 left-[6vw] text-[15px] text-white transition-opacity duration-500 [text-shadow:0_1px_10px_rgba(11,27,38,.8)] max-sm:left-5 ${
              stop === 0 ? "" : "opacity-0"
            }`}
          >
            Ljuset följer klockan i Stockholm. Just nu {now}.
          </p>
        )}

        <section aria-label="I hamn" {...panel(1)} className={`${panel(1).className} ${side}`}>
          <div className={card}>
            <h2 className={h2}>
              Varje projekt börjar som <em className={em}>spant.</em>
            </h2>
            <p className="mt-4 text-[17px] leading-[1.5] text-[#4d5c66]">
              Ge skeppet ett namn och välj hemmahamn. Det ligger på stapelbädden tills det är redo.
            </p>
          </div>
        </section>

        <section aria-label="Målning" {...panel(2)} className={`${panel(2).className} ${side}`}>
          <div className={card}>
            <h2 className={h2}>
              Bord för bord, <em className={em}>sedan färg.</em>
            </h2>
            <div role="group" aria-label="Skrovfärg" className="mt-6 grid grid-cols-4 gap-2.5">
              {VESSEL_PAINT_LIST.map((p) => (
                <button key={p.id} type="button" aria-pressed={paint === p.id} onClick={() => pick(p.id)} className="group cursor-pointer text-left">
                  <span
                    className={`block h-[60px] rounded-[4px] transition-transform duration-200 group-hover:-translate-y-1 ${
                      paint === p.id ? "outline-2 outline-offset-[3px] outline-[#0f2331]" : ""
                    }`}
                    style={{ background: p.hex }}
                  />
                  <span className="mt-2 block text-[13px] leading-tight text-[#23333f] [hyphens:auto]">{p.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section aria-label="Skippat" {...panel(3)} className={`${panel(3).className} bottom-[9vh] left-[6vw] max-w-[760px] text-white max-sm:inset-x-5`}>
          <h2 className="text-[clamp(52px,8vw,124px)] font-bold leading-[0.9] tracking-[-0.05em] [text-shadow:0_2px_28px_rgba(11,27,38,.5)]">Skippat.</h2>
          <p className="mt-4 max-w-[32ch] text-[19px] leading-[1.45] [text-shadow:0_1px_14px_rgba(11,27,38,.8)]">
            Projektet lämnar varvet och seglar ut bland de andra.
          </p>
        </section>

        <section aria-label="Besättning" {...panel(4)} className={`${panel(4).className} left-[6vw] top-[calc(58px+7vh)] max-w-[560px] text-white max-sm:inset-x-5`}>
          <h2 className="text-[clamp(34px,5vw,72px)] font-bold leading-[0.98] tracking-[-0.045em]">
            Lys efter din <em className="font-display font-normal italic text-[#ffd48c]">besättning.</em>
          </h2>
          <ul className="mt-7 flex flex-wrap gap-2.5">
            {CANONICAL_SKILLS.filter((s) => s.isTopLevel).map((s, i) => (
              <li key={s.slug} className={i > 5 ? "max-sm:hidden" : ""}>
                <Link
                  href={`/medlemmar?q=${encodeURIComponent(s.displayName)}`}
                  className="flex min-h-[44px] items-center rounded-[4px] border border-white/35 bg-[#0b1b26]/60 px-4 text-[16px] transition-colors duration-300 hover:border-[#ffd48c] hover:bg-[#ffd48c] hover:text-[#0f2331] focus-visible:border-[#ffd48c] focus-visible:bg-[#ffd48c] focus-visible:text-[#0f2331]"
                >
                  {s.displayName}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <nav aria-label="Farleden" className="absolute right-[3vw] top-1/2 -translate-y-1/2 max-sm:hidden">
          <ol className="relative flex h-[52vh] flex-col justify-between border-l-2 border-dashed border-white/55">
            {STOPS.map((label, i) => (
              <li key={label}>
                <button type="button" onClick={() => goTo(i)} aria-current={stop === i ? "step" : undefined} className="group flex min-h-[44px] cursor-pointer items-center gap-3">
                  <span
                    className={`-ml-[9px] h-4 w-4 outline-2 outline-white transition-all duration-300 ${
                      stop === i ? "rotate-45 scale-125 bg-[#b3381c]" : "rounded-full bg-[#1f6b53]"
                    }`}
                  />
                  <span
                    className={`rounded-[3px] px-2 py-1 text-[14px] transition-colors ${
                      stop === i ? "bg-[#f6f4ed] font-semibold text-[#0f2331]" : "bg-[#0b1b26]/65 text-white group-hover:bg-[#0b1b26]"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  );
}
