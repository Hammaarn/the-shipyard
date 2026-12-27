"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { ShippedVessel } from "@/types/member";
import {
  buildOcean,
  OCEAN_CAMERA,
  type OceanScene,
  type OceanWeatherPreset,
  type ProjectedLandmarkAnchor,
  type ProjectedShipAnchor,
} from "./fft-ocean-scene";

const WebglHarborFallback = dynamic(
  () => import("./webgl-harbor-fallback").then((m) => m.WebglHarborFallback),
  { ssr: false }
);

interface FftOceanCanvasProps {
  className?: string;
  intensity?: number;
  vessels?: readonly ShippedVessel[];
  weatherPreset?: OceanWeatherPreset;
  onAnchorsUpdate?: (anchors: ProjectedShipAnchor[]) => void;
  onLandmarksUpdate?: (landmarks: ProjectedLandmarkAnchor[]) => void;
  onSelectVessel?: (vessel: ShippedVessel) => void;
  onSelectHarborIsland?: (islandId: string) => void;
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
}: FftOceanCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<OceanScene | null>(null);
  const vesselsRef = useRef(vessels);
  const anchorsCallbackRef = useRef(onAnchorsUpdate);
  const landmarksCallbackRef = useRef(onLandmarksUpdate);
  const [hasWebGpu, setHasWebGpu] = useState<boolean | null>(null);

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
        if (!adapter || disposed) {
          setHasWebGpu(false);
          return;
        }

        const { clock, frameLoop, surface, init } = await import("vgpu");
        const { perspectiveCamera } = await import("vgpu/scene");
        if (disposed || !canvasRef.current) return;

        const gpu = await init();
        if (disposed) {
          gpu.dispose();
          return;
        }

        const canvas = canvasRef.current;
        const output = surface(gpu, canvas, { dpr: [1, 1.5] });
        const scene = buildOcean(gpu, output.size);
        sceneRef.current = scene;
        scene.setShips(vesselsRef.current);

        const camera = perspectiveCamera({
          ...OCEAN_CAMERA,
          aspect: output.size[0] / output.size[1],
        });

        const resize = () => {
          if (disposed || !scene || !camera || !output) return;
          scene.resize(output.size);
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

        const time = clock(gpu);
        const loop = frameLoop(gpu, (currentFrame) => {
          if (disposed || !output || !scene || !camera) return;
          const dt = Math.min(time.deltaTime, 0.05);

          camera.set({
            position: [
              OCEAN_CAMERA.position[0] + mouseX,
              OCEAN_CAMERA.position[1] + mouseY,
              OCEAN_CAMERA.position[2],
            ],
          });

          scene.simulate(dt);
          scene.updateCamera(camera.viewProjection, camera.worldPosition);

          currentFrame.pass(
            { target: scene.hdr, clear: scene.clear, clearDepth: 1 },
            (pass) => {
              pass.draw(scene.skydome);
              pass.draw(scene.ocean);
              for (const shipDraw of scene.shipDraws) {
                pass.draw(shipDraw);
              }
            }
          );
          currentFrame.pass(output, scene.composite);

          const cssW = canvas.clientWidth || output.size[0];
          const cssH = canvas.clientHeight || output.size[1];
          const anchors = scene.projectShipAnchors(camera.viewProjection, cssW, cssH);
          anchorsCallbackRef.current?.(anchors);
          const landmarks = scene.projectLandmarkAnchors(camera.viewProjection, cssW, cssH);
          landmarksCallbackRef.current?.(landmarks);
        });

        setHasWebGpu(true);

        cleanup = () => {
          window.removeEventListener("mousemove", handleMouseMove);
          unsubResize();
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
      {hasWebGpu === false ? (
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
          className={`block h-full w-full touch-none transition-opacity duration-700 ${
            hasWebGpu ? "opacity-100" : "opacity-0"
          }`}
          style={{ opacity: hasWebGpu ? intensity : 0 }}
        />
      )}

      {/* Atmospheric Edge Vignette & Seamless Baltic Midnight Navy #0f2331 Blend */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0f2331] via-[#0f2331]/75 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#0f2331]/55 to-transparent" />
    </div>
  );
}
