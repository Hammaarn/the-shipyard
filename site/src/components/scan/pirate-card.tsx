"use client";

import { motion, useReducedMotion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { Shield, Blocks, Zap, Accessibility, BookOpen, Scale, Sparkles, Swords, Crosshair } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { ComponentType, SVGProps } from "react";
import Image from "next/image";
import { useState } from "react";

const avatarPaths: Record<string, string> = {
  "Blackbeard": "/pirates/blackbeard.png",
  "Anne Bonny": "/pirates/anne_bonny.png",
  "Calico Jack": "/pirates/calico_jack.png",
  "Grace O'Malley": "/pirates/grace_omalley.png",
  "Henry Morgan": "/pirates/henry_morgan.png",
  "Mary Read": "/pirates/mary_read.png",
  "Bartholomew Roberts": "/pirates/bartholomew_roberts.png",
};

const domainIcons: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  Security: Shield,
  Architecture: Blocks,
  Performance: Zap,
  Accessibility: Accessibility,
  Maintainability: BookOpen,
  Compliance: Scale,
  "Synthesis Lead": Sparkles,
};

interface PirateCardProps {
  name: string;
  domain: string;
  tagline: string;
  specialties: string[];
  index?: number;
  featured?: boolean;
}

export function PirateCard({
  name,
  domain,
  tagline,
  specialties,
  index = 0,
  featured = false,
}: PirateCardProps) {
  const Icon = domainIcons[domain] || Shield;
  const shouldReduce = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  // 3D Tilt Effect State
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  const glowX = useTransform(x, [-0.5, 0.5], [-40, 40]);
  const glowY = useTransform(y, [-0.5, 0.5], [-40, 40]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    if (shouldReduce) return;
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      style={{ 
        ...(shouldReduce ? {} : { rotateX, rotateY, transformStyle: "preserve-3d" as const }),
        perspective: "1200px" 
      }}
      initial={shouldReduce ? {} : { opacity: 0, y: 40, scale: 0.95, filter: "blur(8px)" }}
      whileInView={shouldReduce ? {} : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: shouldReduce ? 0 : 0.7,
        delay: shouldReduce ? 0 : index * 0.15,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "group relative rounded-[var(--radius-xl)] w-full",
      )}
    >
      <div 
        className={cn(
          "relative overflow-hidden w-full h-full rounded-[var(--radius-xl)]",
          "border bg-[#0a0f16]/90 backdrop-blur-xl", // Darker nautical background
          "transition-[border-color,box-shadow] duration-500 ease-out",
          featured
            ? "border-[var(--gold)]/40 p-8 shadow-[0_12px_40px_rgba(212,168,83,0.2),inset_0_0_40px_rgba(212,168,83,0.05)]"
            : "border-[var(--border)] p-6 shadow-[0_8px_32px_rgba(0,0,0,0.6)]"
        )}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Holographic Scanner Overlay */}
        <div 
          className={cn(
            "pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300",
            isHovered && "opacity-100"
          )}
          style={{
            background: "linear-gradient(to bottom, transparent 0%, rgba(20, 184, 166, 0.1) 48%, rgba(20, 184, 166, 0.5) 50%, rgba(20, 184, 166, 0.1) 52%, transparent 100%)",
            backgroundSize: "100% 200%",
            animation: "scan 2s linear infinite"
          }}
          aria-hidden="true"
        />

        {/* Dynamic Lantern Glow */}
        <motion.div
          className={cn(
            "pointer-events-none absolute -top-20 -right-20 rounded-full blur-[60px] z-0",
            "bg-[var(--gold)]"
          )}
          style={{ x: glowX, y: glowY }}
          animate={{
            opacity: isHovered ? (featured ? 0.25 : 0.15) : (featured ? 0.08 : 0.04),
            scale: isHovered ? 1.4 : 1,
          }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          aria-hidden="true"
        />

        {/* Crossed-swords / Crosshair badge */}
        <div
          className={cn(
            "pointer-events-none absolute top-4 right-4 z-10",
            "flex items-center gap-1",
            "text-[var(--gold)] opacity-40 transition-all duration-500 group-hover:opacity-100 group-hover:scale-125 group-hover:rotate-[360deg]"
          )}
          aria-hidden="true"
          style={{ transform: "translateZ(30px)" }}
        >
          {isHovered ? (
            <Crosshair className={cn(featured ? "h-6 w-6 text-[var(--teal)] animate-pulse" : "h-5 w-5 text-[var(--teal)] animate-pulse")} />
          ) : (
            <Swords className={cn(featured ? "h-6 w-6" : "h-5 w-5")} />
          )}
        </div>

        {/* High-Fidelity Avatar with Pop-Out Effect */}
        <div
          className={cn(
            "relative mb-8 mt-4 z-10",
            featured ? "h-48 w-full" : "h-36 w-full",
          )}
          style={{ transform: "translateZ(60px)", transformStyle: "preserve-3d" }}
        >
           {/* Backdrop for the avatar */}
          <div className="absolute bottom-0 left-0 right-0 h-[70%] rounded-[var(--radius-lg)] border border-[var(--gold)]/20 bg-[var(--surface-elevated)]/60 shadow-[0_8px_24px_rgba(0,0,0,0.8)] overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,168,83,0.2)_0%,transparent_70%)]" />
          </div>
          
          {/* The character image itself - absolutely positioned to break the top bound */}
          <div className="absolute inset-0 -top-8 overflow-visible">
            <Image
              src={avatarPaths[name] || "/pirates/blackbeard.png"}
              alt={`${name} portrait`}
              fill
              sizes="(max-width: 768px) 100vw, 300px"
              className={cn(
                "object-contain object-bottom drop-shadow-[0_15px_25px_rgba(0,0,0,0.8)]",
                "transition-transform duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                "group-hover:scale-[1.12] group-hover:-translate-y-6"
              )}
            />
          </div>
        </div>

        {/* Identity & Content Container - Pushed forward in 3D space */}
        <div style={{ transform: "translateZ(40px)" }} className="relative z-10">
          <h3
            className={cn(
              "font-heading font-bold text-white drop-shadow-lg",
              featured ? "text-3xl" : "text-2xl"
            )}
          >
            {name}
          </h3>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium tracking-widest uppercase text-[var(--teal)] opacity-100">
            <Icon className="h-4 w-4 drop-shadow-[0_0_8px_rgba(20,184,166,0.6)]" />
            <span className="text-[var(--gold)]/70 normal-case tracking-normal font-normal">raid specialty · </span>
            {domain}
          </p>

          {/* Tagline */}
          <blockquote
            className={cn(
              "mt-5 italic leading-relaxed font-serif",
              "transition-all duration-300",
              featured
                ? "border-l-[4px] border-[var(--gold)]/70 pl-5 text-[1.1rem] text-white/85 group-hover:border-[var(--gold)] group-hover:text-white"
                : "border-l-[3px] border-[var(--gold)]/50 pl-4 text-sm text-white/70 group-hover:border-[var(--gold)]/90 group-hover:text-white/95"
            )}
          >
            &ldquo;{tagline}&rdquo;
          </blockquote>

          {/* Attack Vectors */}
          <p className="mt-8 mb-3 text-[0.65rem] font-bold tracking-[0.25em] uppercase text-white/50 group-hover:text-white/70 transition-colors">
            Known Attack Vectors
          </p>
          <div className="flex flex-wrap gap-2">
            {specialties.map((spec) => (
              <span
                key={spec}
                className={cn(
                  "rounded-[var(--radius-sm)] px-3 py-1.5",
                  "text-xs font-bold uppercase tracking-wider backdrop-blur-md border",
                  "transition-all duration-300",
                  featured
                    ? "bg-[var(--gold)]/15 text-[var(--gold)] border-[var(--gold)]/40 shadow-[0_0_15px_rgba(212,168,83,0.1)] group-hover:bg-[var(--gold)]/25 group-hover:border-[var(--gold)]/60 group-hover:shadow-[0_0_20px_rgba(212,168,83,0.3)]"
                    : "bg-white/5 text-white/70 border-white/10 group-hover:bg-[var(--gold)]/15 group-hover:text-[var(--gold)] group-hover:border-[var(--gold)]/40"
                )}
              >
                {spec}
              </span>
            ))}
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes scan {
          0% { background-position: 0 -100%; }
          100% { background-position: 0 200%; }
        }
      `}</style>
    </motion.div>
  );
}

