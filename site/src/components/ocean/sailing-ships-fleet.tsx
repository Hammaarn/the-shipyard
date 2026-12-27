"use client";

import { useState, useRef, useCallback } from "react";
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
import { useCommunityStore } from "@/lib/store";
import { INITIAL_SHIPPED_VESSELS } from "@/lib/data/community-data";
import { useHasHydrated } from "@/lib/utils/use-has-hydrated";
import type { ShippedVessel } from "@/types/member";
import type { ProjectedShipAnchor } from "./fft-ocean-scene";

const FftOceanCanvas = dynamic(
  () => import("./fft-ocean-canvas").then((m) => m.FftOceanCanvas),
  { ssr: false }
);

const VESSEL_HARBOR_ISLAND: Record<string, string> = {
  "ves-001": "Smögen",
  "ves-002": "Sandhamn",
  "ves-003": "Marstrand",
  "ves-004": "Vaxholm",
};

export function SailingShipsFleet() {
  const hydrated = useHasHydrated();
  const storeVessels = useCommunityStore((state) => state.shippedVessels);
  const shippedVessels = hydrated ? storeVessels : INITIAL_SHIPPED_VESSELS;
  const [activeVessel, setActiveVessel] = useState<ShippedVessel | null>(null);

  const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hullHitRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleAnchorsUpdate = useCallback((anchors: ProjectedShipAnchor[]) => {
    for (const a of anchors) {
      const pinEl = pinRefs.current[a.id];
      if (pinEl) {
        if (a.visible) {
          pinEl.style.opacity = "1";
          pinEl.style.pointerEvents = "auto";
          if (a.isForeground) {
            pinEl.style.transform = `translate3d(${a.hullX.toFixed(1)}px, ${(a.hullY + 24).toFixed(1)}px, 0) translate(-50%, 0)`;
          } else {
            pinEl.style.transform = `translate3d(${a.mastX.toFixed(1)}px, ${a.mastY.toFixed(1)}px, 0) translate(-50%, -145%)`;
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

  return (
    <div className="relative w-full h-[390px] sm:h-[460px] lg:h-[510px] overflow-hidden select-none bg-[#0f2331]">
      {/* Real 3D WebGPU FFT Ocean + Swedish Archipelago Islands + Falu Sjöbodar + Lighthouse + Ships */}
      <FftOceanCanvas
        className="h-full w-full"
        intensity={0.94}
        vessels={shippedVessels}
        onAnchorsUpdate={handleAnchorsUpdate}
        onSelectVessel={setActiveVessel}
      />

      {/* Svenska Skärgården Telemetry Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 px-[var(--gut,20px)] pt-4 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0f2331]/85 border border-white/15 backdrop-blur-md text-[10.5px] font-mono tracking-[0.15em] text-[#f6f4ed] uppercase shadow-sm">
          <span className="os-pulse" />
          <span>Svenska Skärgården · Farled ({shippedVessels.length} skepp)</span>
        </div>
        <span className="hidden sm:inline font-mono text-[10.5px] text-[#f6f4ed]/90 tracking-[0.12em] uppercase bg-[#0f2331]/75 px-3 py-1 rounded-full border border-white/10 backdrop-blur-md">
          Smögen · Sandhamn · Klicka på ett skepp
        </span>
      </div>

      {/* Archipelago Island Landmarks Subtle Corner Tags */}
      <div className="pointer-events-none absolute bottom-3 inset-x-0 z-10 px-[var(--gut,20px)] hidden sm:flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase text-[#f6f4ed]/85">
        <span className="bg-[#0f2331]/75 px-2.5 py-1 rounded-[3px] border border-white/10 backdrop-blur-sm">
          ◀ Västra kobben · Sjöbod &amp; brygga
        </span>
        <span className="bg-[#0f2331]/75 px-2.5 py-1 rounded-[3px] border border-white/10 backdrop-blur-sm">
          Ytterskär · Svensk kustfyr ▶
        </span>
      </div>

      {/* Projected Masthead Plaques (OpenSverige floating .qc card style) */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {shippedVessels.map((vessel) => (
          <div key={vessel.id}>
            <button
              type="button"
              ref={(el) => {
                hullHitRefs.current[vessel.id] = el;
              }}
              onClick={() => setActiveVessel(vessel)}
              style={{ opacity: 0, pointerEvents: "none" }}
              className="absolute top-0 left-0 w-20 h-14 rounded-full cursor-pointer focus:outline-none"
              aria-label={`Inspektera 3D-skeppet ${vessel.name}`}
            />

            <button
              type="button"
              ref={(el) => {
                pinRefs.current[vessel.id] = el;
              }}
              onClick={() => setActiveVessel(vessel)}
              style={{ opacity: 0, pointerEvents: "none" }}
              className="absolute top-0 left-0 group flex flex-col items-center cursor-pointer transition-opacity duration-300 focus:outline-none"
            >
              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-[5px] bg-[#f6f4ed]/95 border border-[#d7d5ca] group-hover:border-[#0f2331] shadow-[0_14px_28px_-14px_rgba(15,35,49,0.42)] transition-colors">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1f6b53] shrink-0" />
                <span className="font-sans text-[11px] font-bold text-[#0f2331] tracking-[-0.015em] whitespace-nowrap">
                  {vessel.name}
                </span>
                {vessel.llmsUsed?.[0] && (
                  <span className="hidden md:inline font-mono text-[9px] uppercase tracking-[0.05em] px-1.5 py-0.5 rounded-[2px] bg-[#f7e5df] text-[#b3381c] whitespace-nowrap">
                    {vessel.llmsUsed[0]}
                  </span>
                )}
              </span>
              <span className="w-px h-3 bg-gradient-to-b from-white/70 to-transparent" />
            </button>
          </div>
        ))}
      </div>

      {/* Radix Portal Inspection Modal (OpenSverige Editorial Paper Surface) */}
      <Dialog.Root
        open={Boolean(activeVessel)}
        onOpenChange={(open) => {
          if (!open) setActiveVessel(null);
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
                    className="pointer-events-auto relative w-full max-w-md rounded-[7px] bg-[#f6f4ed] border border-[#d7d5ca] p-6 shadow-[0_24px_56px_-18px_rgba(15,35,49,0.4)] space-y-4 focus:outline-none text-[#0f2331]"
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

                    <div className="flex items-center gap-3">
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
                          <span className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.11em] px-2 py-0.5 rounded-[2px] bg-[#dcefe2] text-[#1f6b53]">
                            Sjösatt {VESSEL_HARBOR_ISLAND[activeVessel.id] ? `· ${VESSEL_HARBOR_ISLAND[activeVessel.id]}` : ""}
                          </span>
                        </div>
                        <Dialog.Description className="text-xs text-[#4d5c66] mt-0.5">
                          Skeppare: <span className="text-[#0f2331] font-semibold">{activeVessel.authorName}</span> · {activeVessel.shippedAgo}
                        </Dialog.Description>
                      </div>
                    </div>

                    <p className="text-[14px] text-[#23333f] leading-relaxed font-sans bg-[#ffffff] p-3.5 rounded-[4px] border border-[#d7d5ca]">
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

                    <div className="pt-3 flex items-center justify-between border-t border-[#d7d5ca] text-xs gap-2">
                      <Link
                        href={`/medlemmar?q=${encodeURIComponent(activeVessel.authorName)}`}
                        onClick={() => setActiveVessel(null)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white font-bold transition-colors btn-tactile"
                      >
                        <span>Kontakta {activeVessel.authorName.split(" ")[0]}</span>
                        <IconArrowUpRight size={14} />
                      </Link>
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
    </div>
  );
}
