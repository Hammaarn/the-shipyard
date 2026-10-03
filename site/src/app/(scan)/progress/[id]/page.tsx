"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useShipyardStore } from "@/lib/store";
import { cn } from "@/lib/utils/cn";
import { Loader2, Ship, Anchor, AlertCircle, Compass } from "lucide-react";

const PROGRESS_LOGS = [
  { time: 500, voice: "System", text: "Initializing code sandbox environment..." },
  { time: 1000, voice: "Blackbeard", text: "Boarding code files... Probing SQL queries and environment variables for loose planks!" },
  { time: 2000, voice: "Anne Bonny", text: "Inspecting structural rigging. Checking class bounds and service dependencies..." },
  { time: 2800, voice: "Calico Jack", text: "Running speed checks! Loading canvas redraw loops and testing bundle weights..." },
  { time: 3500, voice: "Bartholomew Roberts", text: "Assembling final raid ledger. Reviewing findings and preparing reports..." },
];

export default function ScanProgressPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  
  const scanId = params.id as string;
  const jobId = searchParams.get("jobId");

  const [mounted, setMounted] = useState(false);
  const [percent, setPercent] = useState(0);
  const [activeLogs, setActiveLogs] = useState<string[]>([]);

  const jobs = useShipyardStore((state) => state.jobs);
  const runScanSimulation = useShipyardStore((state) => state.runScanSimulation);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !jobId || !scanId) return;

    // Start store simulation (which completes in 4 seconds)
    runScanSimulation(jobId, scanId, () => {
      router.push(`/report/${scanId}?jobId=${jobId}`);
    });

    // 1. Progress Bar Tick
    const percentInterval = setInterval(() => {
      setPercent((p) => {
        if (p >= 100) {
          clearInterval(percentInterval);
          return 100;
        }
        return p + 2.5; // reaches 100% in 4 seconds
      });
    }, 100);

    // 2. Logs Staggered Reveal
    const timeouts = PROGRESS_LOGS.map((log) => {
      return setTimeout(() => {
        setActiveLogs((prev) => [...prev, `[${log.voice}]: ${log.text}`]);
      }, log.time);
    });

    return () => {
      clearInterval(percentInterval);
      timeouts.forEach(clearTimeout);
    };
  }, [mounted, jobId, scanId, runScanSimulation, router]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-[var(--gold)] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0f16] py-12 pt-24 px-6 flex items-center justify-center relative overflow-hidden">
      {/* Ocean atmosphere background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,184,166,0.08)_0%,transparent_75%)]" aria-hidden="true" />
      
      {/* Main card panel */}
      <div className="max-w-xl w-full bg-[var(--surface)]/90 border border-teal-900/40 rounded-xl shadow-2xl shadow-black p-6 md:p-8 space-y-8 relative z-10 backdrop-blur-md">
        
        {/* Spinner Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex relative">
            {/* Spinning Compass frame */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 text-[var(--teal)]/20 pointer-events-none"
            >
              <Compass className="h-16 w-16 -m-2" />
            </motion.div>
            
            {/* Bobbing Ship in center */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-12 h-12 rounded-full bg-teal-950/40 border border-[var(--teal)]/30 flex items-center justify-center text-[var(--teal)] z-10"
            >
              <Ship className="h-5 w-5" />
            </motion.div>
          </div>

          <div className="space-y-1">
            <h1 className="text-xl md:text-2xl font-bold text-white font-heading tracking-wide">
              Raid in Progress...
            </h1>
            <p className="text-xs text-[var(--teal)] opacity-90 italic">
              &ldquo;Your crew is inspecting the hull for rot.&rdquo;
            </p>
          </div>
        </div>

        {/* Progress bar container */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] text-[var(--text-tertiary)] uppercase font-semibold">
            <span>Raid progress</span>
            <span>{Math.round(percent)}%</span>
          </div>
          <div className="w-full h-2 bg-black/45 rounded-full overflow-hidden border border-[var(--border)] p-0.5">
            <motion.div
              className="h-full bg-gradient-to-r from-[var(--teal)] to-[var(--gold)] rounded-full"
              style={{ width: `${percent}%` }}
              transition={{ ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Diagnostic Logs console */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Diagnostic Logs</span>
          <div className="h-44 rounded-lg bg-black/40 border border-teal-950/50 p-4 font-mono text-[10px] leading-relaxed text-[var(--text-secondary)] overflow-y-auto space-y-2">
            <AnimatePresence>
              {activeLogs.map((log, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={cn(
                    "border-l-2 pl-2",
                    log.includes("[System]") ? "border-slate-500 text-slate-400" :
                    log.includes("[Blackbeard]") ? "border-red-500 text-red-300" :
                    log.includes("[Anne Bonny]") ? "border-orange-500 text-orange-300" :
                    log.includes("[Calico Jack]") ? "border-amber-500 text-amber-300" :
                    "border-yellow-500 text-yellow-300"
                  )}
                >
                  {log}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
