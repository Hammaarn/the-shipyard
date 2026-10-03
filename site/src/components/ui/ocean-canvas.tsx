"use client";

import { Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { useReducedMotion, useMotionValueEvent, MotionValue } from "framer-motion";
import * as THREE from "three";
import { cn } from "@/lib/utils/cn";
import { OceanScene } from "./ocean-scene";

/**
 * 3D canvas wrapper for the ocean scene.
 * Renders behind page content as a background layer.
 * Suspense boundary prevents flash — shows nothing until the scene loads.
 *
 * Respects prefers-reduced-motion: animations disabled, static scene shown.
 *
 * scrollProgress: a Framer Motion MotionValue<number> (0–1) OR a plain number.
 * Driven by the parent page's useScroll().scrollYProgress.
 * At 0: hero / calm arrival. At 1: deep scroll / active harbor.
 *
 * Usage:
 *   const { scrollYProgress } = useScroll();
 *   <OceanCanvas scrollProgress={scrollYProgress} />
 */

interface OceanCanvasProps {
  className?: string;
  /** 0 = top of page, 1 = bottom. Controls wave intensity + camera arc. */
  scrollProgress?: MotionValue<number> | number;
}

export function OceanCanvas({ className, scrollProgress = 0 }: OceanCanvasProps) {
  const reduced = useReducedMotion() ?? false;

  // Unwrap MotionValue into a plain ref so the Canvas/OceanScene read a number
  // without triggering React re-renders on every scroll tick.
  const scrollRef = useRef<number>(
    typeof scrollProgress === "number" ? scrollProgress : 0
  );

  useMotionValueEvent(
    // If it's a plain number we wrap it in a no-op; the hook only fires when
    // the value is an actual MotionValue
    typeof scrollProgress === "number" ? { on: () => () => {} } as unknown as MotionValue<number> : scrollProgress,
    "change",
    (v: number) => {
      scrollRef.current = v;
    }
  );

  return (
    <div
      className={cn("pointer-events-none absolute inset-0", className)}
      aria-hidden="true"
    >
      <Canvas
        shadows
        camera={{
          // Dock POV: eye-level, standing on the pier looking out at the harbor.
          // Y=1.8 is human eye height standing on dock planks.
          // Z=8 is near the dock edge, just before the water.
          position: [2, 1.8, 8],
          // Wider FOV: harbor panorama, not telephoto. 65° feels like standing
          // on a dock looking out — peripheral vision catches the full scene.
          fov: 65,
          near: 0.1,
          far: 200,
        }}
        dpr={[1, 1.5]} // Cap pixel ratio for performance
        gl={{
          antialias: true,
          alpha: true, // Transparent background — blends with CSS gradient
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
      >
        <Suspense fallback={null}>
          {/*
            We pass scrollRef (not scrollRef.current) so the scene can read
            the latest value on every frame in useFrame, without re-renders.
          */}
          <OceanScene reduced={reduced} scrollRef={scrollRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}
