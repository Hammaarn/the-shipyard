"use client";

import React, { useEffect, useRef, useState } from "react";
import { buildOcean, OCEAN_CAMERA } from "./fft-ocean-scene";

interface FftOceanCanvasProps {
  className?: string;
  intensity?: number;
}

export function FftOceanCanvas({ className = "", intensity = 0.85 }: FftOceanCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasWebGpu, setHasWebGpu] = useState<boolean | null>(null);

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

        // Subtle mouse parallax
        let mouseX = 0;
        let mouseY = 0;
        const handleMouseMove = (e: MouseEvent) => {
          const rect = canvas.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          mouseX = x * 15;
          mouseY = y * 5;
        };
        window.addEventListener("mousemove", handleMouseMove, { passive: true });

        const time = clock(gpu);
        const loop = frameLoop(gpu, (currentFrame) => {
          if (disposed || !output || !scene || !camera) return;
          const dt = time.deltaTime;

          camera.set({
            position: [
              OCEAN_CAMERA.position[0] + mouseX,
              OCEAN_CAMERA.position[1] + mouseY,
              OCEAN_CAMERA.position[2],
            ],
          });

          scene.simulate(dt);
          scene.updateCamera(camera.viewProjection, camera.worldPosition);

          currentFrame.pass({ target: scene.hdr, clear: scene.clear }, (pass) => {
            pass.draw(scene!.skydome);
            pass.draw(scene!.ocean);
          });
          currentFrame.pass(output, scene.composite);
        });

        setHasWebGpu(true);

        cleanup = () => {
          window.removeEventListener("mousemove", handleMouseMove);
          unsubResize();
          loop.stop();
          scene.destroy();
          gpu.dispose();
        };
      } catch (err) {
        console.warn("WebGPU initialization failed, falling back to ambient canvas:", err);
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
    <div className={`relative h-full w-full overflow-hidden bg-[#04070d] ${className}`}>
      {/* Real WebGPU Canvas */}
      <canvas
        ref={canvasRef}
        className={`block h-full w-full touch-none transition-opacity duration-1000 ${
          hasWebGpu ? "opacity-100" : "opacity-0"
        }`}
        style={{ opacity: hasWebGpu ? intensity : 0 }}
      />

      {/* Atmospheric Nordic Sky & Ocean Vignette Gradients */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05080e] via-transparent to-[#05080e]/80" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-transparent via-[#05080e]/40 to-[#05080e]" />
    </div>
  );
}
