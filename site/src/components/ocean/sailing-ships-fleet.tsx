"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconSailboat,
  IconShip,
  IconAnchor,
  IconCpu,
  IconX,
  IconArrowUpRight,
} from "@tabler/icons-react";
import { Hammer, MapPin, Navigation, Paintbrush, Plus, Radio, Ship, Users, Wind } from "lucide-react";
import { toast } from "sonner";
import { useCommunityStore } from "@/lib/store";
import { AMBIENT_SAILING_VESSELS, CANONICAL_LLMS } from "@/lib/data/community-data";
import {
  ARCHIPELAGO_HARBORS,
  findHarborByIslandId,
  type ArchipelagoHarbor,
} from "@/lib/data/archipelago-harbors";
import {
  getPaintOption,
  getStageMeta,
  VESSEL_PAINT_LIST,
  VESSEL_STAGE_ORDER,
  VESSEL_STAGES,
} from "@/lib/data/ship-stages";
import { useHasHydrated } from "@/lib/utils/use-has-hydrated";
import type { ShippedVessel, VesselPaintId, VesselStatus, VesselType } from "@/types/member";
import type {
  OceanWeatherPreset,
  ProjectedLandmarkAnchor,
  ProjectedShipAnchor,
} from "./fft-ocean-scene";

const FftOceanCanvas = dynamic(
  () => import("./fft-ocean-canvas").then((m) => m.FftOceanCanvas),
  { ssr: false }
);

const WEATHER_OPTIONS: { id: OceanWeatherPreset; label: string; knots: string }[] = [
  { id: "calm", label: "Stilla bris", knots: "5 m/s" },
  { id: "golden", label: "Skärgårdsvind", knots: "11 m/s" },
  { id: "fresh", label: "Frisk kuling", knots: "15 m/s" },
];

export function SailingShipsFleet() {
  const hydrated = useHasHydrated();
  const storeBuilds = useCommunityStore((state) => state.shippedVessels);
  const storeMembers = useCommunityStore((state) => state.members);
  const storeMissions = useCommunityStore((state) => state.missions);
  const storeCurrentMember = useCommunityStore((state) => state.getCurrentMember());
  const updateMemberProfile = useCommunityStore((state) => state.updateMemberProfile);
  const launchCustomShip = useCommunityStore((state) => state.launchCustomShip);
  const advanceVesselStage = useCommunityStore((state) => state.advanceVesselStage);

  const communityBuilds = useMemo(() => (hydrated ? storeBuilds : []), [hydrated, storeBuilds]);
  const members = useMemo(() => (hydrated ? storeMembers : []), [hydrated, storeMembers]);
  const missions = useMemo(() => (hydrated ? storeMissions : []), [hydrated, storeMissions]);
  const currentMember = hydrated ? storeCurrentMember : undefined;

  // Merge user builds (across all 3 stages) with atmospheric sailing vessels so the ocean stays alive
  const sceneVessels = useMemo<ShippedVessel[]>(() => {
    const communityShipped = communityBuilds.filter((v) => (v.stage ?? "shipped") === "shipped");
    const communityDocked = communityBuilds.filter(
      (v) => v.stage === "building" || v.stage === "setting_sail"
    );
    const ambientNeeded = Math.max(0, 3 - communityShipped.length);
    return [...communityShipped, ...AMBIENT_SAILING_VESSELS.slice(0, ambientNeeded), ...communityDocked];
  }, [communityBuilds]);

  const dockedCount = useMemo(
    () =>
      communityBuilds.filter((v) => v.stage === "building" || v.stage === "setting_sail").length,
    [communityBuilds]
  );

  const [activeVesselId, setActiveVesselId] = useState<string | null>(null);
  const activeVessel = useMemo(
    () =>
      activeVesselId
        ? sceneVessels.find((v) => v.id === activeVesselId) ||
          communityBuilds.find((v) => v.id === activeVesselId) ||
          null
        : null,
    [activeVesselId, sceneVessels, communityBuilds]
  );

  const [activeHarbor, setActiveHarbor] = useState<ArchipelagoHarbor | null>(null);
  const [showBuildModal, setShowBuildModal] = useState(false);
  const [weatherPreset, setWeatherPreset] = useState<OceanWeatherPreset>("golden");

  // Start / launch build form state (defaults to Stadium 1 in harbor)
  const [shipName, setShipName] = useState("");
  const [authorNameInput, setAuthorNameInput] = useState("");
  const [shipType, setShipType] = useState<VesselType>("sloop");
  const [shipStage, setShipStage] = useState<VesselStatus>("building");
  const [shipPaint, setShipPaint] = useState<VesselPaintId>("falu");
  const [shipLlm, setShipLlm] = useState<string>(CANONICAL_LLMS[0]);
  const [shipStackText, setShipStackText] = useState("Next.js 16, Rust, TypeScript");
  const [shipHarbor, setShipHarbor] = useState<string>("Smögen");
  const [shipDescription, setShipDescription] = useState("");

  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hullHitRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const landmarkRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const latestLandmarksRef = useRef<ProjectedLandmarkAnchor[]>([]);
  const containerSizeRef = useRef<{ h: number }>({ h: 520 });
  const containerRootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRootRef.current;
    if (!el) return;
    containerSizeRef.current.h = el.clientHeight || 520;
    const ro = new ResizeObserver(() => {
      if (containerRootRef.current) {
        containerSizeRef.current.h = containerRootRef.current.clientHeight || 520;
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onOpenHarborEvent = (ev: Event) => {
      const harborId = (ev as CustomEvent<string>).detail;
      const found = ARCHIPELAGO_HARBORS.find((h) => h.id === harborId);
      if (found) setActiveHarbor(found);
    };
    const onOpenBuildModalEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<{ harbor?: string; stage?: VesselStatus }>).detail;
      if (detail?.harbor) setShipHarbor(detail.harbor);
      if (detail?.stage) setShipStage(detail.stage);
      setShowBuildModal(true);
    };
    const onInspectVesselEvent = (ev: Event) => {
      const id = (ev as CustomEvent<string>).detail;
      if (id) setActiveVesselId(id);
    };
    window.addEventListener("skeppsvarvet:open-harbor", onOpenHarborEvent);
    window.addEventListener("skeppsvarvet:open-build-modal", onOpenBuildModalEvent);
    window.addEventListener("skeppsvarvet:inspect-vessel", onInspectVesselEvent);
    return () => {
      window.removeEventListener("skeppsvarvet:open-harbor", onOpenHarborEvent);
      window.removeEventListener("skeppsvarvet:open-build-modal", onOpenBuildModalEvent);
      window.removeEventListener("skeppsvarvet:inspect-vessel", onInspectVesselEvent);
    };
  }, []);

  const handleAnchorsUpdate = useCallback((anchors: ProjectedShipAnchor[]) => {
    const safeMinY = 50;
    const safeMaxY = Math.max(220, containerSizeRef.current.h - 86);
    const placed: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];

    for (const lm of latestLandmarksRef.current) {
      if (!lm.visible || lm.id === "moored-fiskesnipa") continue;
      const el = landmarkRefs.current[lm.id];
      const w = el
        ? Number(el.dataset.cachedW || (el.dataset.cachedW = String(el.offsetWidth || 120)))
        : 120;
      const h = 36;
      placed.push({
        x1: lm.x - w * 0.5 - 8,
        y1: lm.y - h * 1.25 - 6,
        x2: lm.x + w * 0.5 + 8,
        y2: lm.y - h * 0.25 + 6,
      });
    }

    const overlaps = (x1: number, y1: number, x2: number, y2: number) =>
      placed.some((r) => x1 < r.x2 && x2 > r.x1 && y1 < r.y2 && y2 > r.y1);

    for (const a of anchors) {
      const pinEl = pinRefs.current[a.id];
      if (pinEl) {
        if (a.visible) {
          const w = Number(
            pinEl.dataset.cachedW || (pinEl.dataset.cachedW = String(pinEl.offsetWidth || 205))
          );
          const h = 36;
          const cx = a.isForeground ? a.hullX : a.mastX;
          const baseTop = a.isForeground
            ? a.hullY + 20
            : a.isDocked
            ? a.hullY - 46
            : a.mastY - h * 1.45;
          let chosenTop: number | null = null;

          const offsets = [0, -40, 40, -80, 80, -120, 120];
          for (const dy of offsets) {
            const candTop = Math.max(safeMinY, Math.min(safeMaxY, baseTop + dy));
            if (!overlaps(cx - w * 0.5 - 6, candTop - 4, cx + w * 0.5 + 6, candTop + h + 4)) {
              chosenTop = candTop;
              break;
            }
          }

          if (chosenTop === null) {
            // Hide plaque only if all offsets would collide; hull hitbox stays active
            pinEl.style.opacity = "0";
            pinEl.style.pointerEvents = "none";
          } else {
            placed.push({
              x1: cx - w * 0.5 - 6,
              y1: chosenTop - 4,
              x2: cx + w * 0.5 + 6,
              y2: chosenTop + h + 4,
            });
            pinEl.style.opacity = "1";
            pinEl.style.pointerEvents = "auto";
            pinEl.style.transform = `translate3d(${cx.toFixed(1)}px, ${chosenTop.toFixed(1)}px, 0) translate(-50%, 0)`;
          }
        } else {
          pinEl.style.opacity = "0";
          pinEl.style.pointerEvents = "none";
        }
      }

      const hullEl = hullHitRefs.current[a.id];
      if (hullEl) {
        if (a.visible) {
          hullEl.style.pointerEvents = "auto";
          hullEl.style.transform = `translate3d(${a.hullX.toFixed(1)}px, ${a.hullY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        } else {
          hullEl.style.pointerEvents = "none";
        }
      }
    }
  }, []);

  const handleLandmarksUpdate = useCallback((landmarks: ProjectedLandmarkAnchor[]) => {
    latestLandmarksRef.current = landmarks;
    for (const lm of landmarks) {
      const el = landmarkRefs.current[lm.id];
      if (!el) continue;
      if (lm.visible) {
        el.style.opacity = "1";
        el.style.pointerEvents = "auto";
        el.style.transform = `translate3d(${lm.x.toFixed(1)}px, ${lm.y.toFixed(1)}px, 0) translate(-50%, -125%)`;
      } else {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
      }
    }
  }, []);

  const handleSelectIsland = useCallback((islandId: string) => {
    const harbor = findHarborByIslandId(islandId) || ARCHIPELAGO_HARBORS[0];
    setActiveHarbor(harbor);
  }, []);

  const harborInspection = useMemo(() => {
    if (!activeHarbor) return { builders: [], buildsInHarbor: [], harborMissions: [] };
    const kws = activeHarbor.matchKeywords;
    const harborLower = activeHarbor.name.toLowerCase();

    const builders = members.filter((m) => {
      if (m.visibility === "hidden") return false;
      const hay = `${m.location} ${m.skills.join(" ")} ${(m.llms ?? []).join(" ")}`.toLowerCase();
      return kws.some((k) => hay.includes(k));
    });

    const buildsInHarbor = communityBuilds.filter(
      (v) => (v.harbor || "").toLowerCase().includes(harborLower)
    );

    const harborMissions = missions.filter((mis) => {
      const hay = `${mis.title} ${mis.description} ${mis.requiredSkills.join(" ")}`.toLowerCase();
      return kws.some((k) => hay.includes(k));
    });

    return {
      builders: builders.slice(0, 4),
      buildsInHarbor,
      harborMissions: harborMissions.slice(0, 2),
    };
  }, [activeHarbor, members, communityBuilds, missions]);

  const handleDockAtHarbor = (harbor: ArchipelagoHarbor) => {
    if (currentMember) {
      updateMemberProfile(currentMember.id, { location: `${harbor.name} · Skärgården` });
      toast.success(`Hemmahamn uppdaterad till ${harbor.name}`, {
        description: `Din byggprofil är nu förtöjd vid ${harbor.region}.`,
      });
    } else {
      setShipHarbor(harbor.name);
      setActiveHarbor(null);
      setShowBuildModal(true);
    }
  };

  const handleCreateBuild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipName.trim()) {
      toast.error("Ange ett namn på din båt / ditt projekt.");
      return;
    }
    const stack = shipStackText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 5);

    const created = launchCustomShip({
      name: shipName.trim(),
      type: shipType,
      description:
        shipDescription.trim() ||
        `Byggs från hemmahamn ${shipHarbor} som en ${shipType === "sloop" ? "Slup" : shipType === "schooner" ? "Skonare" : "Galeon"}.`,
      stack: stack.length > 0 ? stack : ["TypeScript", "Next.js"],
      llmsUsed: [shipLlm],
      harbor: shipHarbor,
      stage: shipStage,
      paintColor: shipPaint,
      authorName: authorNameInput.trim() || currentMember?.displayName || "Ny skeppare",
    });

    setShowBuildModal(false);
    setShipName("");
    setShipDescription("");

    const meta = getStageMeta(created.stage);
    toast.success(`${created.name} registrerad (${meta.shortLabel})!`, {
      description:
        created.stage === "shipped"
          ? "Båten har lagt ut och seglar nu i 3D över skärgården."
          : `Båten ligger nu vid bryggan i ${shipHarbor}. Uppgradera stadiet när nästa steg är klart.`,
    });
  };

  const handleAdvanceVessel = (
    vessel: ShippedVessel,
    nextStage: VesselStatus,
    paint?: VesselPaintId
  ) => {
    advanceVesselStage(vessel.id, nextStage, { paintColor: paint });
    const meta = getStageMeta(nextStage);
    toast.success(`${vessel.name} → ${meta.shortLabel}`, {
      description:
        nextStage === "shipped"
          ? "Hurra! Båten är skippad och seglar nu fritt på öppet 3D-hav!"
          : "Målarfärg och detaljer uppdaterade i hamnvarvet.",
    });
  };

  return (
    <div
      ref={containerRootRef}
      className="relative w-full h-[410px] sm:h-[470px] lg:h-[520px] overflow-hidden select-none bg-[#0f2331]"
    >
      {/* Real 3D WebGPU FFT Ocean + Swedish Archipelago Islands + Stage-Evolved Boats */}
      <FftOceanCanvas
        className="h-full w-full"
        intensity={0.95}
        vessels={sceneVessels}
        weatherPreset={weatherPreset}
        onAnchorsUpdate={handleAnchorsUpdate}
        onLandmarksUpdate={handleLandmarksUpdate}
        onSelectVessel={(v) => setActiveVesselId(v.id)}
        onSelectHarborIsland={handleSelectIsland}
      />

      {/* Interactive Top Control Deck */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-[var(--gut,20px)] pt-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0f2331]/88 border border-white/15 backdrop-blur-md text-[10.5px] font-mono tracking-[0.12em] text-[#f6f4ed] uppercase shadow-sm">
          <span className="os-pulse" />
          <span>
            Skärgården · {sceneVessels.filter((v) => (v.stage ?? "shipped") === "shipped").length} till havs
            {dockedCount > 0 ? ` · ${dockedCount} på varvsbädd` : ""}
          </span>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <div className="hidden md:inline-flex items-center gap-0.5 p-0.5 rounded-full bg-[#0f2331]/85 border border-white/15 backdrop-blur-md">
            <Wind className="h-3 w-3 text-[#d4a259] ml-2 mr-1" />
            {WEATHER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setWeatherPreset(opt.id)}
                className={`px-2.5 py-1 rounded-full font-mono text-[10px] transition-colors cursor-pointer ${
                  weatherPreset === opt.id
                    ? "bg-[#f6f4ed] text-[#0f2331] font-semibold"
                    : "text-[#c5d4dd] hover:text-white"
                }`}
                title={`Växla vind & vågor: ${opt.label}`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setShipStage("building");
              setShowBuildModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#b3381c] hover:bg-[#992d14] border border-white/15 text-white font-mono text-[10.5px] uppercase tracking-[0.08em] font-semibold shadow-sm transition-colors cursor-pointer btn-tactile"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Påbörja bygge</span>
          </button>
        </div>
      </div>

      {/* Projected 3D Ship, Harbor Dock Build & Island Pins */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {ARCHIPELAGO_HARBORS.filter(
          (h) => h.islandId === "island-smogen-cove" || h.islandId === "island-landsort-fyr"
        ).map((harbor) => (
          <button
            key={harbor.islandId}
            type="button"
            ref={(el) => {
              landmarkRefs.current[harbor.islandId] = el;
            }}
            onClick={() => setActiveHarbor(harbor)}
            style={{ opacity: 0, pointerEvents: "none" }}
            className="absolute top-0 left-0 group flex flex-col items-center cursor-pointer transition-opacity duration-300 focus:outline-none"
          >
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0f2331]/90 border border-[#d4a259]/55 group-hover:border-[#f6f4ed] text-[#f6f4ed] shadow-[0_10px_24px_-8px_rgba(15,35,49,0.55)] backdrop-blur-sm transition-colors">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d4a259]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] font-semibold whitespace-nowrap">
                {harbor.name} · Ö
              </span>
            </span>
            <span className="w-px h-2.5 bg-gradient-to-b from-[#d4a259]/75 to-transparent" />
          </button>
        ))}

        <button
          type="button"
          ref={(el) => {
            landmarkRefs.current["moored-fiskesnipa"] = el;
          }}
          onClick={() => handleSelectIsland("moored-fiskesnipa")}
          style={{ opacity: 0, pointerEvents: "none" }}
          aria-label="Inspektera fiskesnipa och Marstrand"
          title="Klicka för att utforska Marstrand"
          className="absolute top-0 left-0 w-16 h-12 rounded-full cursor-pointer focus:outline-none"
        />

        {/* Cruising & Docked 3D Builds */}
        {sceneVessels.map((vessel) => {
          const st: VesselStatus = vessel.stage || "shipped";
          const stageMeta = getStageMeta(st);
          const paintOption = getPaintOption(vessel.paintColor);
          const isDocked = st === "building" || st === "setting_sail";

          return (
            <div key={vessel.id}>
              <button
                type="button"
                ref={(el) => {
                  hullHitRefs.current[vessel.id] = el;
                }}
                onClick={() => setActiveVesselId(vessel.id)}
                style={{ opacity: 0, pointerEvents: "none" }}
                className="absolute top-0 left-0 w-20 h-14 rounded-full cursor-pointer focus:outline-none"
                aria-label={`Inspektera ${vessel.name} (${stageMeta.shortLabel})`}
              />

              <button
                type="button"
                ref={(el) => {
                  pinRefs.current[vessel.id] = el;
                }}
                onClick={() => setActiveVesselId(vessel.id)}
                style={{ opacity: 0, pointerEvents: "none" }}
                className="absolute top-0 left-0 group flex flex-col items-center cursor-pointer transition-opacity duration-300 focus:outline-none"
              >
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-[5px] bg-[#f6f4ed]/95 border border-[#d7d5ca] group-hover:border-[#0f2331] shadow-[0_14px_28px_-14px_rgba(15,35,49,0.42)] transition-colors">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{
                      backgroundColor:
                        st === "building"
                          ? "#8c6239"
                          : st === "setting_sail"
                          ? paintOption.hex
                          : "#1f6b53",
                    }}
                  />
                  <span className="font-sans text-[11px] font-bold text-[#0f2331] tracking-[-0.015em] whitespace-nowrap">
                    {vessel.name}
                  </span>
                  <span
                    className="hidden md:inline font-mono text-[9px] uppercase tracking-[0.05em] px-1.5 py-0.5 rounded-[2px] whitespace-nowrap"
                    style={{
                      backgroundColor: isDocked ? stageMeta.badgeBg : vessel.isAmbient ? "#eeebe2" : "#dcefe2",
                      color: isDocked ? stageMeta.badgeText : vessel.isAmbient ? "#4d5c66" : "#1f6b53",
                    }}
                  >
                    {vessel.isAmbient
                      ? vessel.llmsUsed?.[0] || "Farled"
                      : stageMeta.shortLabel}
                  </span>
                </span>
                <span className="w-px h-3 bg-gradient-to-b from-white/70 to-transparent" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Bottom Interactive Archipelago Harbors Dock Strip */}
      <div className="pointer-events-auto absolute bottom-3 inset-x-0 z-20 px-[var(--gut,20px)] flex flex-wrap items-center justify-center sm:justify-between gap-2">
        <div className="inline-flex flex-wrap items-center justify-center gap-1.5">
          {ARCHIPELAGO_HARBORS.map((harbor) => {
            const harborBuilds = communityBuilds.filter(
              (b) =>
                (b.harbor || "").toLowerCase().includes(harbor.name.toLowerCase()) &&
                b.stage !== "shipped"
            ).length;
            return (
              <button
                key={harbor.id}
                type="button"
                onClick={() => setActiveHarbor(harbor)}
                className="inline-flex items-center gap-1.5 bg-[#0f2331]/85 hover:bg-[#b3381c] border border-white/15 hover:border-white/30 backdrop-blur-md px-2.5 py-1 rounded-[4px] font-mono text-[10px] tracking-[0.1em] uppercase text-[#f6f4ed] transition-colors cursor-pointer"
              >
                <MapPin className="h-3 w-3 text-[#d4a259]" />
                <span>{harbor.name}</span>
                {harborBuilds > 0 && (
                  <span className="ml-0.5 rounded-full bg-[#b3381c] px-1.5 py-0 text-[9px] text-white font-bold">
                    {harborBuilds}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <span className="hidden lg:inline-flex items-center gap-1.5 bg-[#0f2331]/78 px-3 py-1 rounded-full border border-white/10 font-mono text-[10px] tracking-[0.1em] uppercase text-[#c5d4dd] backdrop-blur-md">
          <Navigation className="h-3 w-3 text-[#e07257]" />
          <span>I hamn → Målning → Skippat ut på havet</span>
        </span>
      </div>

      {/* Vessel Inspection & Evolution Stage Modal */}
      <Dialog.Root
        open={Boolean(activeVessel)}
        onOpenChange={(open) => {
          if (!open) setActiveVesselId(null);
        }}
      >
        <AnimatePresence>
          {activeVessel && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 bg-[#0f2331]/60 backdrop-blur-sm"
                />
              </Dialog.Overlay>

              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
                <Dialog.Content asChild>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 8 }}
                    className="pointer-events-auto relative w-full max-w-lg rounded-[7px] bg-[#f6f4ed] border border-[#d7d5ca] p-6 shadow-[0_24px_56px_-18px_rgba(15,35,49,0.4)] space-y-4 focus:outline-none text-[#0f2331]"
                  >
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="absolute top-4 right-4 p-1.5 rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] text-[#4d5c66] hover:text-[#0f2331] hover:border-[#0f2331] transition-colors cursor-pointer"
                        aria-label="Stäng"
                      >
                        <IconX size={16} />
                      </button>
                    </Dialog.Close>

                    <div className="flex items-center gap-3 pr-8">
                      <div className="p-2.5 rounded-[5px] bg-[#0f2331] text-white">
                        {activeVessel.type === "sloop" && <IconSailboat size={22} />}
                        {activeVessel.type === "schooner" && <IconShip size={22} />}
                        {activeVessel.type === "galleon" && <IconAnchor size={22} />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Dialog.Title className="font-sans text-lg font-bold text-[#0f2331] tracking-[-0.02em]">
                            {activeVessel.name}
                          </Dialog.Title>
                          {(() => {
                            const st = activeVessel.stage || "shipped";
                            const meta = getStageMeta(st);
                            return (
                              <span
                                className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.11em] px-2 py-0.5 rounded-[2px]"
                                style={{ backgroundColor: meta.badgeBg, color: meta.badgeText }}
                              >
                                {activeVessel.isAmbient ? "Skärgårdsflottan" : meta.shortLabel}
                              </span>
                            );
                          })()}
                        </div>
                        <Dialog.Description className="text-xs text-[#4d5c66] mt-0.5">
                          Byggare: <span className="text-[#0f2331] font-semibold">{activeVessel.authorName}</span> ·{" "}
                          {activeVessel.harbor ? `Hamn: ${activeVessel.harbor}` : activeVessel.shippedAgo}
                        </Dialog.Description>
                      </div>
                    </div>

                    {/* Interactive Evolution Pipeline + Hull Paint Controls for Community Builds */}
                    {!activeVessel.isAmbient && (
                      <div className="rounded-[5px] bg-[#ffffff] border border-[#d7d5ca] p-3.5 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#6c7982]">
                            Evolutionsstadium ({getStageMeta(activeVessel.stage).step}/3)
                          </span>
                          <span className="font-mono text-[10px] text-[#0f2331]">
                            {getStageMeta(activeVessel.stage).locationLabel}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                          {VESSEL_STAGE_ORDER.map((st) => {
                            const meta = VESSEL_STAGES[st];
                            const currentSt = activeVessel.stage || "building";
                            const active = currentSt === st;
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() => handleAdvanceVessel(activeVessel, st)}
                                className={`px-2 py-1.5 rounded-[4px] border text-left transition-colors cursor-pointer ${
                                  active
                                    ? "bg-[#0f2331] border-[#0f2331] text-white"
                                    : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
                                }`}
                              >
                                <span className="block font-mono text-[9.5px] uppercase tracking-[0.08em] opacity-80">
                                  Steg {meta.step}
                                </span>
                                <span className="block text-[11px] font-bold truncate">
                                  {meta.shortLabel}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Hull Paint Swatches */}
                        <div className="pt-2 border-t border-[#d7d5ca] flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#4d5c66] inline-flex items-center gap-1.5">
                            <Paintbrush className="h-3 w-3 text-[#b3381c]" />
                            <span>Skrovfärg:</span>
                          </span>
                          <div className="flex items-center gap-1.5">
                            {VESSEL_PAINT_LIST.map((paint) => {
                              const selected = (activeVessel.paintColor || "falu") === paint.id;
                              return (
                                <button
                                  key={paint.id}
                                  type="button"
                                  onClick={() =>
                                    handleAdvanceVessel(
                                      activeVessel,
                                      activeVessel.stage === "building"
                                        ? "setting_sail"
                                        : activeVessel.stage || "setting_sail",
                                      paint.id
                                    )
                                  }
                                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10.5px] font-mono transition-colors cursor-pointer ${
                                    selected
                                      ? "border-[#0f2331] bg-[#ffffff] font-bold text-[#0f2331]"
                                      : "border-[#d7d5ca] bg-[#f6f4ed] text-[#4d5c66] hover:border-[#0f2331]"
                                  }`}
                                  title={`Måla skrovet i ${paint.label}`}
                                >
                                  <span
                                    className="h-2.5 w-2.5 rounded-full"
                                    style={{ backgroundColor: paint.hex }}
                                  />
                                  <span className="hidden sm:inline">{paint.label.split(" ")[0]}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    <p className="text-[13.5px] text-[#23333f] leading-relaxed font-sans bg-[#ffffff] p-3.5 rounded-[4px] border border-[#d7d5ca]">
                      {activeVessel.description}
                    </p>

                    {activeVessel.llmsUsed && activeVessel.llmsUsed.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10.5px] font-mono uppercase text-[#6c7982] tracking-[0.12em] flex items-center gap-1.5">
                          <IconCpu size={12} className="text-[#b3381c]" />
                          <span>LLM &amp; AI-Modeller</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {activeVessel.llmsUsed.map((llm) => (
                            <span
                              key={llm}
                              className="text-xs font-mono px-2.5 py-1 rounded-[3px] bg-[#f7e5df] text-[#b3381c] border border-[#b3381c]/20"
                            >
                              {llm}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <span className="text-[10.5px] font-mono uppercase text-[#6c7982] tracking-[0.12em]">
                        Teknisk Last &amp; Stack
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {activeVessel.stack.map((item) => (
                          <span
                            key={item}
                            className="text-xs font-mono px-2.5 py-1 rounded-[3px] bg-[#ffffff] text-[#0f2331] border border-[#d7d5ca]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 flex flex-wrap items-center justify-between border-t border-[#d7d5ca] text-xs gap-2">
                      {!activeVessel.isAmbient && getStageMeta(activeVessel.stage).nextStage ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleAdvanceVessel(
                              activeVessel,
                              getStageMeta(activeVessel.stage).nextStage!
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#b3381c] hover:bg-[#992d14] text-white font-bold transition-colors cursor-pointer btn-tactile"
                        >
                          {activeVessel.stage === "building" ? (
                            <Paintbrush className="h-3.5 w-3.5" />
                          ) : (
                            <Ship className="h-3.5 w-3.5" />
                          )}
                          <span>{getStageMeta(activeVessel.stage).nextActionLabel}</span>
                        </button>
                      ) : !activeVessel.isAmbient ? (
                        <Link
                          href={`/medlemmar?q=${encodeURIComponent(activeVessel.authorName)}`}
                          onClick={() => setActiveVesselId(null)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white font-bold transition-colors btn-tactile"
                        >
                          <span>Se byggaren</span>
                          <IconArrowUpRight size={14} />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveVesselId(null);
                            setShipStage("building");
                            setShowBuildModal(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white font-bold transition-colors cursor-pointer btn-tactile"
                        >
                          <Hammer className="h-3.5 w-3.5" />
                          <span>Bygg ditt eget skepp</span>
                        </button>
                      )}

                      <Dialog.Close asChild>
                        <button
                          type="button"
                          className="px-4 py-2 rounded-full bg-transparent border border-[#d7d5ca] hover:border-[#0f2331] text-[#0f2331] font-semibold transition-colors cursor-pointer"
                        >
                          Stäng
                        </button>
                      </Dialog.Close>
                    </div>
                  </motion.div>
                </Dialog.Content>
              </div>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>

      {/* Harbor Island Interactive Modal (Smögen / Sandhamn / Marstrand / Vaxholm) */}
      <Dialog.Root
        open={Boolean(activeHarbor)}
        onOpenChange={(open) => {
          if (!open) setActiveHarbor(null);
        }}
      >
        <AnimatePresence>
          {activeHarbor && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 bg-[#0f2331]/65 backdrop-blur-sm"
                />
              </Dialog.Overlay>

              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
                <Dialog.Content asChild>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 10 }}
                    className="pointer-events-auto relative w-full max-w-lg rounded-[7px] bg-[#f6f4ed] border border-[#d7d5ca] p-6 shadow-[0_24px_56px_-18px_rgba(15,35,49,0.45)] space-y-4 focus:outline-none text-[#0f2331]"
                  >
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="absolute top-4 right-4 p-1.5 rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] text-[#4d5c66] hover:text-[#0f2331] hover:border-[#0f2331] transition-colors cursor-pointer"
                        aria-label="Stäng"
                      >
                        <IconX size={16} />
                      </button>
                    </Dialog.Close>

                    <div className="space-y-1 pr-8">
                      <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#b3381c]">
                        <Radio className="h-3.5 w-3.5" />
                        <span>{activeHarbor.vhfChannel} · FYR {activeHarbor.beaconCode}</span>
                      </div>
                      <Dialog.Title className="font-sans text-2xl font-bold text-[#0f2331] tracking-[-0.03em]">
                        {activeHarbor.name}{" "}
                        <span className="font-display italic font-normal text-[#4d5c66] text-xl">
                          · {activeHarbor.region}
                        </span>
                      </Dialog.Title>
                      <Dialog.Description className="text-[13.5px] text-[#23333f] leading-relaxed pt-1">
                        {activeHarbor.summary}
                      </Dialog.Description>
                    </div>

                    {/* Builds currently docked / launched in this harbor */}
                    <div className="rounded-[5px] bg-[#ffffff] border border-[#d7d5ca] p-4 space-y-2.5">
                      <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.11em] text-[#6c7982]">
                        <span className="flex items-center gap-1.5">
                          <Hammer className="h-3.5 w-3.5 text-[#b3381c]" />
                          <span>Båtar i {activeHarbor.name} ({harborInspection.buildsInHarbor.length})</span>
                        </span>
                        <span>{activeHarbor.coordinates}</span>
                      </div>

                      {harborInspection.buildsInHarbor.length === 0 ? (
                        <p className="text-xs text-[#4d5c66]">
                          Varvsbädden i {activeHarbor.name} står ledig — bli först att lägga kölen för ditt nästa projekt här.
                        </p>
                      ) : (
                        <div className="divide-y divide-[#d7d5ca]/70">
                          {harborInspection.buildsInHarbor.map((b) => {
                            const meta = getStageMeta(b.stage);
                            return (
                              <button
                                key={b.id}
                                type="button"
                                onClick={() => {
                                  setActiveHarbor(null);
                                  setActiveVesselId(b.id);
                                }}
                                className="w-full py-2 flex items-center justify-between gap-3 hover:bg-[#f6f4ed] px-1.5 rounded-[3px] transition-colors text-left cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#0f2331] truncate">
                                    {b.name} · <span className="font-normal text-[#4d5c66]">{b.authorName}</span>
                                  </p>
                                  <p className="text-[11px] font-mono text-[#6c7982] truncate">
                                    {meta.title}
                                  </p>
                                </div>
                                <span
                                  className="px-2 py-0.5 rounded-[2px] font-mono text-[9.5px] uppercase shrink-0"
                                  style={{ backgroundColor: meta.badgeBg, color: meta.badgeText }}
                                >
                                  {meta.shortLabel}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Registered Builders nearby */}
                    <div className="rounded-[5px] bg-[#ffffff] border border-[#d7d5ca] p-4 space-y-2">
                      <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.11em] text-[#6c7982]">
                        <span className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-[#1f6b53]" />
                          <span>Anslutna byggare i hamnen ({harborInspection.builders.length})</span>
                        </span>
                      </div>
                      {harborInspection.builders.length === 0 ? (
                        <p className="text-xs text-[#4d5c66]">
                          Inga registrerade byggare i {activeHarbor.name} ännu.{" "}
                          <Link
                            href="/sign-in"
                            onClick={() => setActiveHarbor(null)}
                            className="text-[#b3381c] font-semibold hover:underline"
                          >
                            Mönstra på här →
                          </Link>
                        </p>
                      ) : (
                        <div className="divide-y divide-[#d7d5ca]/70">
                          {harborInspection.builders.map((b) => (
                            <Link
                              key={b.id}
                              href={`/u/${b.discordUsername}`}
                              onClick={() => setActiveHarbor(null)}
                              className="py-2 flex items-center justify-between gap-3 hover:bg-[#f6f4ed] px-1.5 rounded-[3px] transition-colors"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[#0f2331] truncate">
                                  {b.displayName} <span className="font-normal text-[#4d5c66]">· {b.location}</span>
                                </p>
                                <p className="text-[11px] font-mono text-[#6c7982] truncate">
                                  {b.skills.slice(0, 3).join(" · ")}
                                </p>
                              </div>
                              <IconArrowUpRight size={14} className="text-[#b3381c] shrink-0" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#d7d5ca]">
                      <button
                        type="button"
                        onClick={() => handleDockAtHarbor(activeHarbor)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#b3381c] hover:bg-[#992d14] text-white text-xs font-bold transition-colors cursor-pointer btn-tactile"
                      >
                        <Hammer className="h-3.5 w-3.5" />
                        <span>
                          {currentMember ? "Sätt som min hemmahamn" : `Påbörja bygge i ${activeHarbor.name}`}
                        </span>
                      </button>

                      <Link
                        href={`/medlemmar?q=${encodeURIComponent(activeHarbor.name)}`}
                        onClick={() => setActiveHarbor(null)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#d7d5ca] hover:border-[#0f2331] bg-[#ffffff] text-[#0f2331] text-xs font-bold transition-colors"
                      >
                        <span>Visa hamnens besättning</span>
                        <IconArrowUpRight size={14} />
                      </Link>
                    </div>
                  </motion.div>
                </Dialog.Content>
              </div>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>

      {/* Start a Boat Build Modal (Stage 1 -> Stage 2 -> Skippat) */}
      <Dialog.Root open={showBuildModal} onOpenChange={setShowBuildModal}>
        <AnimatePresence>
          {showBuildModal && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 bg-[#0f2331]/65 backdrop-blur-sm"
                />
              </Dialog.Overlay>

              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
                <Dialog.Content asChild>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 10 }}
                    className="pointer-events-auto relative w-full max-w-lg rounded-[7px] bg-[#f6f4ed] border border-[#d7d5ca] p-6 shadow-[0_24px_56px_-18px_rgba(15,35,49,0.45)] space-y-4 focus:outline-none text-[#0f2331]"
                  >
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="absolute top-4 right-4 p-1.5 rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] text-[#4d5c66] hover:text-[#0f2331] hover:border-[#0f2331] transition-colors cursor-pointer"
                        aria-label="Stäng"
                      >
                        <IconX size={16} />
                      </button>
                    </Dialog.Close>

                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#b3381c]">
                        Varvets Evolutionsstadier
                      </span>
                      <Dialog.Title className="font-sans text-xl font-bold text-[#0f2331] mt-0.5">
                        Påbörja eller sjösätt ett bygge i 3D
                      </Dialog.Title>
                      <Dialog.Description className="text-xs text-[#4d5c66] mt-1">
                        Välj hemmahamn, målarfärg och stadium: börja från kölen i hamn eller skippa färdig båt till havs.
                      </Dialog.Description>
                    </div>

                    <form onSubmit={handleCreateBuild} className="space-y-3.5 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#4d5c66] mb-1">
                            Båtens / Projektets namn *
                          </label>
                          <input
                            type="text"
                            value={shipName}
                            onChange={(e) => setShipName(e.target.value)}
                            placeholder="t.ex. S/Y Gryning"
                            required
                            className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#ffffff] px-3 py-2 text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
                          />
                        </div>

                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#4d5c66] mb-1">
                            Byggare / Skeppare
                          </label>
                          <input
                            type="text"
                            value={authorNameInput}
                            onChange={(e) => setAuthorNameInput(e.target.value)}
                            placeholder={currentMember?.displayName || "Ditt namn"}
                            className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#ffffff] px-3 py-2 text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
                          />
                        </div>
                      </div>

                      {/* Evolution Stage Picker */}
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#4d5c66] mb-1.5">
                          Evolutionsstadium just nu
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          {VESSEL_STAGE_ORDER.map((st) => {
                            const meta = VESSEL_STAGES[st];
                            const selected = shipStage === st;
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() => setShipStage(st)}
                                className={`p-2 rounded-[4px] border text-left transition-colors cursor-pointer ${
                                  selected
                                    ? "bg-[#0f2331] border-[#0f2331] text-white"
                                    : "bg-[#ffffff] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
                                }`}
                              >
                                <span className="block font-mono text-[9px] uppercase tracking-[0.08em] opacity-80">
                                  Steg {meta.step}/3
                                </span>
                                <span className="block font-bold text-[11px] truncate">
                                  {meta.shortLabel}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#4d5c66] mb-1">
                            Skeppsklass
                          </label>
                          <select
                            value={shipType}
                            onChange={(e) => setShipType(e.target.value as VesselType)}
                            className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#ffffff] px-2.5 py-2 text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
                          >
                            <option value="sloop">Slup (Solo)</option>
                            <option value="schooner">Skonare (Team)</option>
                            <option value="galleon">Galeon (Plattform)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#4d5c66] mb-1">
                            Hemmahamn
                          </label>
                          <select
                            value={shipHarbor}
                            onChange={(e) => setShipHarbor(e.target.value)}
                            className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#ffffff] px-2.5 py-2 text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
                          >
                            {ARCHIPELAGO_HARBORS.map((h) => (
                              <option key={h.id} value={h.name}>
                                {h.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Paint Color Picker */}
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#4d5c66] mb-1.5">
                          Skrovets målarfärg (läggs på i steg 2)
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {VESSEL_PAINT_LIST.map((paint) => (
                            <button
                              key={paint.id}
                              type="button"
                              onClick={() => setShipPaint(paint.id)}
                              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[4px] border transition-colors cursor-pointer ${
                                shipPaint === paint.id
                                  ? "border-[#0f2331] bg-[#ffffff] font-bold text-[#0f2331]"
                                  : "border-[#d7d5ca] bg-[#ffffff]/60 text-[#4d5c66] hover:border-[#0f2331]"
                              }`}
                            >
                              <span
                                className="h-3 w-3 rounded-full shrink-0"
                                style={{ backgroundColor: paint.hex }}
                              />
                              <span className="truncate text-[11px]">{paint.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#4d5c66] mb-1">
                            Huvud-LLM
                          </label>
                          <select
                            value={shipLlm}
                            onChange={(e) => setShipLlm(e.target.value)}
                            className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#ffffff] px-2.5 py-2 font-mono text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
                          >
                            {CANONICAL_LLMS.map((llm) => (
                              <option key={llm} value={llm}>
                                {llm}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#4d5c66] mb-1">
                            Teknikstack
                          </label>
                          <input
                            type="text"
                            value={shipStackText}
                            onChange={(e) => setShipStackText(e.target.value)}
                            className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#ffffff] px-3 py-2 font-mono text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#4d5c66] mb-1">
                          Kort skeppslogg
                        </label>
                        <textarea
                          rows={2}
                          value={shipDescription}
                          onChange={(e) => setShipDescription(e.target.value)}
                          placeholder="Vad bygger du på just nu?"
                          className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#ffffff] px-3 py-2 text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
                        />
                      </div>

                      <div className="pt-2 flex justify-end gap-2 border-t border-[#d7d5ca]">
                        <button
                          type="button"
                          onClick={() => setShowBuildModal(false)}
                          className="px-4 py-2 rounded-full border border-[#d7d5ca] text-[#4d5c66] hover:text-[#0f2331] font-semibold cursor-pointer"
                        >
                          Avbryt
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-full bg-[#b3381c] hover:bg-[#992d14] text-white font-bold cursor-pointer btn-tactile"
                        >
                          {shipStage === "shipped"
                            ? "Skippa skeppet ut på havet →"
                            : `Lägg båten i ${shipHarbor} →`}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                </Dialog.Content>
              </div>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </div>
  );
}
