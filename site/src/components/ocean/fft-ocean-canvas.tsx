"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { ShippedVessel } from "@/types/member";
import { loadLand } from "./load-land";
import {
  buildOcean,
  OCEAN_CAMERA,
  type DirectorFrame,
  type OceanScene,
  type OceanWeatherPreset,
  type ProjectedLandmarkAnchor,
  type ProjectedShipAnchor,
} from "./fft-ocean-scene";

const WebglHarborFallback = dynamic(
  () => import("./webgl-harbor-fallback").then((m) => m.WebglHarborFallback),
  { ssr: false }
);

const MAX_PIXELS = 2560 * 1440;

interface FftOceanCanvasProps {
  className?: string;
  intensity?: number;
  vessels?: readonly ShippedVessel[];
  weatherPreset?: OceanWeatherPreset;
  onAnchorsUpdate?: (anchors: ProjectedShipAnchor[]) => void;
  onLandmarksUpdate?: (landmarks: ProjectedLandmarkAnchor[]) => void;
  onSelectVessel?: (vessel: ShippedVessel) => void;
  onSelectHarborIsland?: (islandId: string) => void;
  /** Takes over camera, light and ships every frame. */
  director?: (dt: number) => DirectorFrame;
  bare?: boolean;
  /** Shown while the scene loads, and instead of it where WebGPU is missing. */
  stills?: React.ReactNode;
}

export function FftOceanCanvas({
  className = "",
  intensity = 0.92,
  vessels = [],
  weatherPreset = "golden",
  onAnchorsUpdate,
  onLandmarksUpdate,
  onSelectVessel,
  onSelectHarborIsland,
  director,
  bare = false,
  stills,
}: FftOceanCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<OceanScene | null>(null);
  const vesselsRef = useRef(vessels);
  const anchorsCallbackRef = useRef(onAnchorsUpdate);
  const landmarksCallbackRef = useRef(onLandmarksUpdate);
  const directorRef = useRef(director);
  useEffect(() => {
    directorRef.current = director;
  }, [director]);
  const [hasWebGpu, setHasWebGpu] = useState<boolean | null>(null);
  const [covered, setCovered] = useState(false);
  useEffect(() => {
    if (!hasWebGpu) return;
    const t = window.setTimeout(() => setCovered(true), 1100);
    return () => window.clearTimeout(t);
  }, [hasWebGpu]);

  useEffect(() => {
    vesselsRef.current = vessels;
    sceneRef.current?.setShips(vessels);
  }, [vessels]);

  useEffect(() => {
    sceneRef.current?.setConditionsPreset(weatherPreset);
  }, [weatherPreset]);

  useEffect(() => {
    anchorsCallbackRef.current = onAnchorsUpdate;
  }, [onAnchorsUpdate]);

  useEffect(() => {
    landmarksCallbackRef.current = onLandmarksUpdate;
  }, [onLandmarksUpdate]);

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;

    async function initGpu() {
      if (typeof window === "undefined" || !("gpu" in navigator)) {
        setHasWebGpu(false);
        return;
      }

      try {
        const adapter = await navigator.gpu.requestAdapter();
        if (disposed) return;
        if (!adapter) {
          setHasWebGpu(false);
          return;
        }

        const slipway = Boolean(directorRef.current);
        const landReady = loadLand(slipway);
        const { frameLoop, surface, init } = await import("vgpu");
        const { perspectiveCamera } = await import("vgpu/scene");
        const land = await landReady;
        if (disposed || !canvasRef.current) return;

        const gpu = await init();
        if (disposed) {
          gpu.dispose();
          return;
        }

        const canvas = canvasRef.current;
        const output = surface(gpu, canvas, { dpr: [1, 2] });
        const scene = buildOcean(gpu, output.size, { slipway, land });
        sceneRef.current = scene;
        scene.setShips(vesselsRef.current);

        const camera = perspectiveCamera({
          ...OCEAN_CAMERA,
          aspect: output.size[0] / output.size[1],
        });

        // Internal resolution: at most about 2560x1440, lowered in steps if frames come late
        let quality = /intel|qualcomm|arm/i.test(adapter.info?.vendor ?? "") ? 0.72 : 1;
        const renderSize = (): [number, number] => {
          const [w, h] = output.size;
          const k = quality * Math.min(1, Math.sqrt(MAX_PIXELS / (w * h)));
          return [Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k))];
        };
        scene.resize(renderSize());

        const resize = () => {
          if (disposed || !scene || !camera || !output) return;
          scene.resize(renderSize());
          camera.set({ aspect: output.size[0] / output.size[1] });
        };
        const unsubResize = output.onResize(resize);

        let mouseX = 0;
        let mouseY = 0;
        const handleMouseMove = (e: MouseEvent) => {
          const rect = canvas.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          mouseX = x * 10;
          mouseY = y * 3.5;
        };
        window.addEventListener("mousemove", handleMouseMove, { passive: true });

        // ?perf=1 lifts the cap so the real cost of a frame can be measured
        const uncapped = new URLSearchParams(window.location.search).has("perf");
        let onScreen = true;
        const watcher = new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting;
        });
        watcher.observe(canvas);
        let last = performance.now();
        let late = 0;
        let odd = false;
        let drawn = performance.now();
        let counted = 0;

        const loop = frameLoop(gpu, (currentFrame) => {
          if (disposed || !output || !scene || !camera) return;
          const now = performance.now();
          const gap = now - last;
          last = now;
          if (!onScreen || document.hidden) return;
          // Half rate while the visitor works in another window
          odd = !odd;
          if (!uncapped && odd && !document.hasFocus()) return;
          // Time since the last drawn frame, so skipped frames never slow the scene down
          const dt = Math.min((now - drawn) / 1000, 0.1);
          drawn = now;

          // Judge a second and a half at a time, ignoring long pauses such as a switched tab
          if (gap < 250) {
            counted++;
            if (gap > 24) late++;
            if (counted >= 90) {
              if (late > 45 && quality > 0.55) {
                quality *= 0.84;
                scene.resize(renderSize());
              }
              late = 0;
              counted = 0;
            }
          }

          const shot = directorRef.current?.(dt);
          if (shot) {
            scene.direct(shot);
            camera.set({
              position: [shot.position[0] + mouseX * 0.18, shot.position[1] - mouseY * 0.25, shot.position[2]],
            });
            camera.lookAt([...shot.target]);
          } else {
            camera.set({
              position: [
                OCEAN_CAMERA.position[0] + mouseX,
                OCEAN_CAMERA.position[1] + mouseY,
                OCEAN_CAMERA.position[2],
              ],
            });
          }

          scene.simulate(dt);
          scene.updateCamera(camera.viewProjection, camera.worldPosition);

          currentFrame.pass(
            { target: scene.hdr, clear: scene.clear, clearDepth: 1 },
            (pass) => {
              // Front to back: hidden sea and sky cost nothing
              for (const shipDraw of scene.shipDraws) {
                pass.draw(shipDraw);
              }
              pass.draw(scene.ocean);
              pass.draw(scene.skydome);
              if (scene.spray) pass.draw(scene.spray);
            }
          );
          currentFrame.pass(output, scene.composite);

          const cssW = canvas.clientWidth || output.size[0];
          const cssH = canvas.clientHeight || output.size[1];
          const anchors = scene.projectShipAnchors(camera.viewProjection, cssW, cssH);
          anchorsCallbackRef.current?.(anchors);
          const landmarks = scene.projectLandmarkAnchors(camera.viewProjection, cssW, cssH);
          landmarksCallbackRef.current?.(landmarks);
        }, uncapped ? {} : { fps: 60 });

        setHasWebGpu(true);

        cleanup = () => {
          window.removeEventListener("mousemove", handleMouseMove);
          unsubResize();
          watcher.disconnect();
          loop.stop();
          sceneRef.current = null;
          scene.destroy();
          gpu.dispose();
        };
      } catch (err) {
        console.warn("WebGPU initialization failed, using WebGL 3D harbor fallback:", err);
        if (!disposed) setHasWebGpu(false);
      }
    }

    initGpu();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#0f2331] ${className}`}>
      {!covered && stills}
      {hasWebGpu === false && stills !== undefined ? null : hasWebGpu === false ? (
        <WebglHarborFallback
          vessels={vessels}
          weatherPreset={weatherPreset}
          onAnchorsUpdate={onAnchorsUpdate}
          onLandmarksUpdate={onLandmarksUpdate}
          onSelectVessel={onSelectVessel}
          onSelectHarborIsland={onSelectHarborIsland}
        />
      ) : (
        <canvas
          ref={canvasRef}
          data-renderer={hasWebGpu ? "webgpu" : "initializing"}
          className={`relative block h-full w-full touch-none transition-opacity duration-700 ${
            hasWebGpu ? "opacity-100" : "opacity-0"
          }`}
          style={{ opacity: hasWebGpu ? intensity : 0 }}
        />
      )}

      {/* Atmospheric Edge Vignette & Seamless Baltic Midnight Navy #0f2331 Blend */}
      {!bare && (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0f2331] via-[#0f2331]/75 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#0f2331]/55 to-transparent" />
        </>
      )}
    </div>
  );
}
