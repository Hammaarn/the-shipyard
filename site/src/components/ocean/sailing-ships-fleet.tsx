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
    <div className="relative w-full h-[360px] sm:h-[430px] lg:h-[470px] overflow-hidden select-none">
      {/* Real 3D WebGPU FFT Ocean + Sculpted 3D Sailing Ships (with 3D WebGL fallback) */}
      <FftOceanCanvas
        className="h-full w-full"
        intensity={0.94}
        vessels={shippedVessels}
        onAnchorsUpdate={handleAnchorsUpdate}
        onSelectVessel={setActiveVessel}
      />

      {/* Horizon Fleet Telemetry Strip */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-4 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#050912]/75 border border-emerald-500/25 backdrop-blur-md text-[10px] font-mono tracking-[0.18em] text-emerald-300 uppercase shadow-lg">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>3D-flotta till havs ({shippedVessels.length})</span>
        </div>
        <span className="hidden sm:inline font-mono text-[10px] text-slate-300/85 tracking-wider uppercase bg-[#050912]/65 px-3 py-1 rounded-full border border-white/[0.08] backdrop-blur-md">
          Klicka på ett 3D-skepp för att inspektera stack &amp; skeppare
        </span>
      </div>

      {/* 3D World-to-Screen Projected Masthead Pins & Hull Hit Targets */}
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
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#060c18]/85 border border-white/15 group-hover:border-emerald-400/60 backdrop-blur-md shadow-xl transition-colors">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
                <span className="font-sans text-[11px] font-semibold text-white tracking-tight whitespace-nowrap">
                  {vessel.name}
                </span>
                {vessel.llmsUsed?.[0] && (
                  <span className="hidden md:inline font-mono text-[9px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200 border border-sky-400/25 whitespace-nowrap">
                    {vessel.llmsUsed[0]}
                  </span>
                )}
              </span>
              <span className="w-px h-3 bg-gradient-to-b from-white/40 to-transparent" />
            </button>
          </div>
        ))}
      </div>

      {/* Radix Portal Inspection Modal (Always renders above page stacking contexts) */}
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
                  className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
                />
              </Dialog.Overlay>

              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
                <Dialog.Content asChild>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="pointer-events-auto relative w-full max-w-md rounded-3xl bg-[#09101d] border border-emerald-500/30 p-6 shadow-2xl space-y-4 focus:outline-none"
                  >
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="absolute top-4 right-4 p-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white transition-colors cursor-pointer"
                        aria-label="Stäng"
                      >
                        <IconX size={16} />
                      </button>
                    </Dialog.Close>

                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                        {activeVessel.type === "sloop" && <IconSailboat size={24} />}
                        {activeVessel.type === "schooner" && <IconShip size={24} />}
                        {activeVessel.type === "galleon" && <IconAnchor size={24} />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <Dialog.Title className="font-heading text-lg font-bold text-white uppercase tracking-tight">
                            {activeVessel.name}
                          </Dialog.Title>
                          <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            <span>Sjösatt</span>
                          </span>
                        </div>
                        <Dialog.Description className="text-xs text-slate-400">
                          Skeppare: <span className="text-white font-medium">{activeVessel.authorName}</span> • {activeVessel.shippedAgo}
                        </Dialog.Description>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans bg-white/[0.02] p-3.5 rounded-2xl border border-white/[0.06]">
                      {activeVessel.description}
                    </p>

                    {activeVessel.llmsUsed && activeVessel.llmsUsed.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                          <IconCpu size={12} className="text-sky-400" />
                          <span>LLM &amp; AI-Modeller</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {activeVessel.llmsUsed.map((llm) => (
                            <span
                              key={llm}
                              className="text-xs font-mono px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/25"
                            >
                              {llm}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">
                        Teknisk Last &amp; Stack
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {activeVessel.stack.map((item) => (
                          <span
                            key={item}
                            className="text-xs font-mono px-2.5 py-1 rounded-lg bg-white/[0.05] text-slate-200 border border-white/10"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 flex items-center justify-between border-t border-white/[0.06] text-xs gap-2">
                      <Link
                        href={`/medlemmar?q=${encodeURIComponent(activeVessel.authorName)}`}
                        onClick={() => setActiveVessel(null)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-all btn-tactile"
                      >
                        <span>Kontakta {activeVessel.authorName.split(" ")[0]}</span>
                        <IconArrowUpRight size={14} />
                      </Link>
                      <Dialog.Close asChild>
                        <button
                          type="button"
                          className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-medium transition-all cursor-pointer"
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
