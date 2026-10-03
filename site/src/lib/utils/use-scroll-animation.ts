"use client";

/**
 * useScrollAnimation
 *
 * Exposes scroll-progress-based motion values that other components can use
 * to tie their appearance and behavior to where the user is on the page.
 *
 * Mental model: You're sailing into a harbor.
 * - scrollProgress (0→1) = how far into the harbor you've sailed.
 * - heroProgress (0→1) = how much of the hero section you've passed.
 * - Each value is a Framer Motion MotionValue — it updates live without
 *   causing React re-renders, which keeps the harbor at 60fps.
 *
 * Usage:
 *   const { scrollProgress, waveIntensity, parallaxDepth } = useScrollAnimation();
 *   <motion.div style={{ y: parallaxDepth }} />
 */

import { useEffect, useRef } from "react";
import {
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  MotionValue,
} from "framer-motion";

// ─────────────────────────────────────────────────────────
// Return shape
// ─────────────────────────────────────────────────────────
export interface ScrollAnimationValues {
  /** Raw scroll progress across the entire page: 0 at top, 1 at bottom. */
  scrollProgress: MotionValue<number>;

  /** Spring-smoothed scroll progress — good for slow-responding UI like orbs. */
  smoothScrollProgress: MotionValue<number>;

  /** How far through the hero section (0vh–45vh): 0→1. */
  heroProgress: MotionValue<number>;

  /** Ocean wave intensity: 0 (flat) → 1 (deep water). Use as a Three.js uniform. */
  waveIntensity: MotionValue<number>;

  /** Parallax depth value in pixels. Pass as y offset to background layers. */
  parallaxDepth: MotionValue<number>;

  /** Compass scale: 1 → 1.05 as user scrolls past hero. 4s cycle handled in CSS. */
  compassScale: MotionValue<number>;

  /**
   * Section-level progress values.
   * Each is a MotionValue<number> from 0→1 as that section enters/exits view.
   * Use with useTransform to build section-specific entrance values.
   */
  sections: {
    hero: MotionValue<number>;       // 0–45vh
    trust: MotionValue<number>;      // 45–55vh
    howItWorks: MotionValue<number>; // 55–75vh
    featuredJobs: MotionValue<number>; // 75–100vh
    pirates: MotionValue<number>;    // 100–130vh
    cta: MotionValue<number>;        // 130vh+
  };

  /**
   * Raw scrollY in pixels — for consumers who need it directly
   * (e.g., Three.js canvas shader uniforms).
   */
  scrollY: MotionValue<number>;
}

// ─────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────
export function useScrollAnimation(): ScrollAnimationValues {
  // Framer Motion's useScroll gives us the page scroll.
  // scrollYProgress is 0 at top, 1 at bottom of the page.
  // scrollY is raw pixels.
  const { scrollY, scrollYProgress } = useScroll();

  // Spring-smooth the raw progress. This is what ambient elements
  // (orbs, compass scale) should follow — it lags behind real scroll,
  // which makes background elements feel physically heavy.
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 20,
    mass: 0.8,
  });

  // ── Section-level progress ──────────────────────────────
  // We use viewport-height units as anchor points.
  // These values are *rough* anchors — actual section heights vary.
  // Components should prefer Framer's whileInView for precise control;
  // these are for cross-component scroll-linkage (e.g., the ocean canvas).

  // Hero: 0–45vh
  const heroProgress = useTransform(scrollYProgress, [0, 0.45], [0, 1]);

  // Trust stats: 45–55vh
  const trustProgress = useTransform(scrollYProgress, [0.45, 0.55], [0, 1]);

  // How It Works: 55–75vh
  const howItWorksProgress = useTransform(scrollYProgress, [0.55, 0.75], [0, 1]);

  // Featured Jobs: 75–100vh
  const featuredJobsProgress = useTransform(scrollYProgress, [0.75, 1.0], [0, 1]);

  // Pirates: 100–130vh (overflow from page, clamped)
  const piratesProgress = useTransform(scrollYProgress, [0.85, 1.0], [0, 1]);

  // CTA: 130vh+ (late-page)
  const ctaProgress = useTransform(scrollYProgress, [0.9, 1.0], [0, 1]);

  // ── Ocean wave intensity ────────────────────────────────
  // 0 (top of page) → 1 (after hero).
  // Maps to a Three.js uniform that raises wave height + frequency.
  // Communicates: "You're moving into deeper water."
  const waveIntensity = useTransform(scrollYProgress, [0, 0.4], [0, 1]);

  // ── Parallax depth ─────────────────────────────────────
  // Background layers shift backward as you scroll forward.
  // 0px at top → 120px at bottom. GPU-composited (transform: translateY).
  const parallaxDepth = useTransform(scrollY, [0, 2000], [0, 120]);

  // ── Compass scale ──────────────────────────────────────
  // Subtle scale-up as user enters deeper water (past hero).
  // 1.0 at top → 1.05 at 30vh scroll.
  // The CSS animation handles the breathing cycle on top of this.
  const compassScale = useTransform(scrollYProgress, [0, 0.3], [1, 1.05]);

  return {
    scrollProgress: scrollYProgress,
    smoothScrollProgress,
    heroProgress,
    waveIntensity,
    parallaxDepth,
    compassScale,
    sections: {
      hero: heroProgress,
      trust: trustProgress,
      howItWorks: howItWorksProgress,
      featuredJobs: featuredJobsProgress,
      pirates: piratesProgress,
      cta: ctaProgress,
    },
    scrollY,
  };
}

// ─────────────────────────────────────────────────────────
// useStaggerDelay
//
// Returns an inline-style object with the correct transition-delay
// for a staggered list item at index `i`.
//
// Usage:
//   {items.map((item, i) => (
//     <div className="scroll-hidden scroll-visible" style={useStaggerDelay(i)}>
//   ))}
//
// Note: hooks can't be called inside loops — use the helper function below instead.
// ─────────────────────────────────────────────────────────
export function staggerDelay(
  index: number,
  baseDelay = 0,
  stepMs = 80
): React.CSSProperties {
  return {
    transitionDelay: `${baseDelay + index * stepMs}ms`,
  };
}

// ─────────────────────────────────────────────────────────
// useInViewAnimation
//
// Lightweight hook for a single element. Returns a ref to attach
// and an `isVisible` boolean.
//
// Uses IntersectionObserver directly — no Framer dependency.
// Good for stat counters, where you only need a one-shot trigger
// to start the number animation.
//
// Usage:
//   const { ref, isVisible } = useInViewAnimation({ threshold: 0.3 });
//   useEffect(() => { if (isVisible) startCounter(); }, [isVisible]);
// ─────────────────────────────────────────────────────────
export interface InViewOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

export function useInViewAnimation<T extends Element = HTMLDivElement>(
  options: InViewOptions = {}
): { ref: React.RefObject<T | null>; isVisible: boolean } {
  const { threshold = 0.2, rootMargin = "0px", triggerOnce = true } = options;
  const ref = useRef<T | null>(null);
  const isVisibleValue = useMotionValue(false);

  // We return a plain boolean via a tiny subscription.
  // This is intentionally a simple boolean, not a MotionValue,
  // because component render decisions should go through React state.
  const [isVisible, setIsVisible] = require("react").useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (triggerOnce) observer.unobserve(el);
        } else if (!triggerOnce) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin, triggerOnce]);

  return { ref, isVisible };
}

// ─────────────────────────────────────────────────────────
// useNumberCounter
//
// Drives the stat counter animation.
// Returns the current display value (0 → target over `duration`ms).
// Only starts when `start` is true — tie this to `useInViewAnimation`.
//
// Usage:
//   const { ref, isVisible } = useInViewAnimation({ threshold: 0.4 });
//   const count = useNumberCounter({ target: 443, start: isVisible });
//   return <span ref={ref}>{count}+</span>
// ─────────────────────────────────────────────────────────
export interface NumberCounterOptions {
  target: number;
  start: boolean;
  duration?: number; // ms
  easing?: (t: number) => number;
}

export function useNumberCounter({
  target,
  start,
  duration = 800,
  easing = easeOut,
}: NumberCounterOptions): number {
  const { useState, useEffect } = require("react");
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easing(progress);
      setCount(Math.round(easedProgress * target));

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    const rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [start, target, duration]);

  return count;
}

// ─────────────────────────────────────────────────────────
// Easing functions
// ─────────────────────────────────────────────────────────

/** easeOut: fast start, slow end. Numbers appear to rush in. */
export function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/** easeInOut: symmetric. Good for ambient elements. */
export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * springEase: approximates spring overshoot in a single-pass function.
 * Not as accurate as Framer's actual spring physics — use this only
 * for pure-CSS contexts where Framer isn't available.
 *
 * c = damping coefficient (0.5 = gentle overshoot, 1.0 = no overshoot)
 */
export function springEase(t: number, c = 0.5): number {
  return 1 - Math.cos(t * Math.PI * (2 - c)) * Math.exp(-t * 4);
}
