"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useShipyardStore } from "@/lib/store";
import { cn } from "@/lib/utils/cn";
import {
  Compass,
  DollarSign,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  FileCheck,
  Globe,
  Upload,
  AlertTriangle,
  Loader2,
} from "lucide-react";

// Pirate specialist definitions
const PIRATE_CREW = [
  { name: "Blackbeard", domain: "Security", tagline: "I've seen ships sink from a single loose plank.", specialties: ["Auth", "Injection", "Secrets", "OWASP"], color: "border-red-950 bg-red-950/10 text-red-400" },
  { name: "Anne Bonny", domain: "Architecture", tagline: "A well-built ship survives any storm.", specialties: ["Structure", " DRY Patterns", "Coupling"], color: "border-orange-950 bg-orange-950/10 text-orange-400" },
  { name: "Calico Jack", domain: "Performance", tagline: "Speed wins battles. Always.", specialties: ["Load Times", "Memory", "Bundle Size"], color: "border-amber-950 bg-amber-950/10 text-amber-400" },
  { name: "Grace O'Malley", domain: "Accessibility", tagline: "No crew member left behind.", specialties: ["WCAG 2.1", "Screen Readers", "Aria Nav"], color: "border-emerald-950 bg-emerald-950/10 text-emerald-400" },
  { name: "Henry Morgan", domain: "Maintainability", tagline: "Plan the voyage for the captain who sails next.", specialties: ["Naming", "Docs", "Tech Debt"], color: "border-blue-950 bg-blue-950/10 text-blue-400" },
  { name: "Mary Read", domain: "Compliance", tagline: "Know the rules before you break them.", specialties: ["GDPR", "Licenses", "Data Logs"], color: "border-purple-950 bg-purple-950/10 text-purple-400" },
  { name: "Bartholomew Roberts", domain: "Synthesis Lead", tagline: "The whole is greater than its parts.", specialties: ["Coordination", "Health Grades"], color: "border-yellow-950 bg-yellow-950/10 text-yellow-400" },
];

const SCAN_TIERS = [
  {
    id: "quick",
    title: "Quick Scan",
    price: 49,
    crewNames: ["Blackbeard", "Anne Bonny"],
    desc: "Scout Party. Core security & basic architecture code audit.",
    time: "~3 min"
  },
  {
    id: "deep",
    title: "Deep Scan",
    price: 149,
    crewNames: ["Blackbeard", "Anne Bonny", "Calico Jack", "Grace O'Malley", "Henry Morgan", "Mary Read"],
    desc: "War Party. Comprehensive audit covering security, speed, accessibility, and GDPR.",
    time: "~15 min"
  },
  {
    id: "pass",
    title: "Scan Pass",
    price: 299,
    crewNames: ["Blackbeard", "Anne Bonny", "Calico Jack", "Grace O'Malley", "Henry Morgan", "Mary Read", "Bartholomew Roberts"],
    desc: "The Black Flag. All hands on deck. Cross-domain coordinated attack reports.",
    time: "~25 min"
  }
];

export default function ScanPurchasePage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;

  const [mounted, setMounted] = useState(false);
  const [selectedTier, setSelectedTier] = useState<"quick" | "deep" | "pass">("deep");
  const [repoUrl, setRepoUrl] = useState("");
  const [coolingOffAgreed, setCoolingOffAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const user = useShipyardStore((state) => state.user);
  const jobs = useShipyardStore((state) => state.jobs);
  const purchaseScan = useShipyardStore((state) => state.purchaseScan);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-[var(--gold)] animate-spin" />
      </div>
    );
  }

  const job = jobs.find((j) => j.id === jobId);

  if (!job) {
    return (
      <div className="min-h-screen bg-[var(--background)] pt-24 px-6 flex flex-col items-center justify-center text-center">
        <span className="text-5xl">🧭</span>
        <h1 className="text-2xl font-bold text-white mt-4 font-heading">Voyage Lost</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          This ship registry could not be found.
        </p>
      </div>
    );
  }

  const activeTier = SCAN_TIERS.find((t) => t.id === selectedTier)!;

  const handlePurchase = async () => {
    if (!repoUrl.trim() || !coolingOffAgreed) return;
    setSubmitting(true);

    // Call store to create scan report record
    const scanId = purchaseScan(jobId, selectedTier);

    // Simulate minor payment escrow API delay
    await new Promise((r) => setTimeout(r, 1200));
    setSubmitting(false);

    // Redirect to scanning progress screen
    router.push(`/progress/${scanId}?jobId=${jobId}`);
  };

  const isFormValid = repoUrl.trim().length > 5 && coolingOffAgreed;

  return (
    <div className="min-h-screen bg-[var(--background)] py-12 pt-24 px-6 flex justify-center items-start">
      <div className="max-w-5xl w-full space-y-6">
        {/* Back Link */}
        <Link
          href={`/job-detail/${jobId}`}
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Voyage Details
        </Link>

        {/* Header Title */}
        <div className="border-b border-[var(--border-subtle)] pb-4 space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold text-white font-heading">Dispatch Pirate Inspection Crew</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Ship: <span className="text-white font-semibold">{job.title}</span> • Protect your vessel before launch.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main forms column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tiers Selection */}
            <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-4">
              <h2 className="text-base font-bold text-white font-heading">Choose Inspection Tier</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {SCAN_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    onClick={() => setSelectedTier(tier.id as "quick" | "deep" | "pass")}
                    className={cn(
                      "p-4 rounded-xl border text-left flex flex-col justify-between h-40 transition-all cursor-pointer",
                      selectedTier === tier.id
                        ? "border-[var(--gold)] bg-[var(--gold-subtle)]/30 shadow-[var(--shadow-gold)]"
                        : "border-[var(--border)] bg-black/10 hover:bg-black/20 hover:border-[var(--border-subtle)]"
                    )}
                  >
                    <div>
                      <h3 className="font-bold text-sm text-white capitalize">{tier.title}</h3>
                      <p className="text-[10px] text-[var(--text-secondary)] mt-1.5 leading-snug">{tier.desc}</p>
                    </div>
                    <div className="pt-2 border-t border-[var(--border-subtle)] w-full flex justify-between items-center mt-2">
                      <span className="text-[10px] text-[var(--text-tertiary)]">{tier.time}</span>
                      <span className="text-sm font-bold text-[var(--gold)] font-heading">${tier.price}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Code Repository */}
            <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-4">
              <h2 className="text-base font-bold text-white font-heading">Link Code Repository</h2>
              <div className="space-y-3">
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-tertiary)]" />
                  <input
                    type="url"
                    placeholder="e.g. https://github.com/vibe-coder/ship-rebuild"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    required
                    className="w-full pl-9 pr-4 py-3 rounded-lg border text-sm text-white bg-black/20 border-[var(--border)] focus:outline-none focus:ring-2 focus:border-[var(--ocean)]"
                  />
                </div>
                <p className="text-[10px] text-[var(--text-tertiary)]">
                  Input your GitHub/GitLab repository branch URL or zip bundle download link. Our scanners pull files in sandbox environments.
                </p>
              </div>
            </div>

            {/* Sweden legal cooling off consent */}
            <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-3 bg-gradient-to-br from-[var(--surface)] to-amber-950/5">
              <div className="flex gap-2">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={coolingOffAgreed}
                  onClick={() => setCoolingOffAgreed((v) => !v)}
                  className={cn(
                    "mt-0.5 w-4 h-4 rounded flex-shrink-0 border-2 flex items-center justify-center transition-all focus:outline-none",
                    coolingOffAgreed
                      ? "bg-[var(--gold)] border-[var(--gold)] text-[var(--text-inverse)]"
                      : "border-[var(--border)] bg-black/25"
                  )}
                >
                  {coolingOffAgreed && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-inverse)]" />
                  )}
                </button>
                <div className="text-xs text-[var(--text-secondary)] leading-normal space-y-1">
                  <p className="font-bold text-white">Waiver of Cooling-Off Period (Sweden compliance)</p>
                  <p>
                    I consent to start the adversarial inspection scan immediately. I acknowledge and agree that I waive my 14-day statutory right of withdrawal (cooling-off period under *Distansavtalslagen*) once the digital scan process starts.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right sidebar column showing active crew */}
          <div className="space-y-6">
            {/* Active crew preview */}
            <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-heading">Inspection Crew</h2>
              <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
                {PIRATE_CREW.map((pirate) => {
                  const isActive = activeTier.crewNames.includes(pirate.name);
                  return (
                    <div
                      key={pirate.name}
                      className={cn(
                        "p-3 rounded-lg border text-xs flex items-center gap-3 transition-opacity",
                        isActive ? pirate.color : "border-[var(--border-subtle)] bg-black/10 opacity-30"
                      )}
                    >
                      <div className="w-8 h-8 rounded-full border border-current flex items-center justify-center font-bold font-heading">
                        {pirate.name.slice(0, 1)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white">{pirate.name}</span>
                          <span className="text-[9px] uppercase tracking-wider font-semibold opacity-80">{pirate.domain}</span>
                        </div>
                        <p className="text-[10px] text-[var(--text-secondary)] line-clamp-1 italic mt-0.5">&ldquo;{pirate.tagline}&rdquo;</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Checkout Bounty */}
              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--text-secondary)]">Raid Scan Cost:</span>
                  <span className="font-bold text-white">${activeTier.price}</span>
                </div>
                <button
                  onClick={handlePurchase}
                  disabled={submitting || !isFormValid}
                  className={cn(
                    "w-full flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-bold text-white transition-all cursor-pointer",
                    isFormValid && !submitting
                      ? "bg-[var(--teal)] hover:bg-[var(--teal-muted)] shadow-[0_4px_16px_rgba(45,212,191,0.2)]"
                      : "bg-[var(--border)] text-[var(--text-tertiary)] cursor-not-allowed"
                  )}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                      Authorizing Escrow Payout...
                    </>
                  ) : (
                    <>
                      Escrow Bounty & Launch Scan
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
