"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useShipyardStore, PirateFinding } from "@/lib/store";
import { cn } from "@/lib/utils/cn";
import {
  FileText,
  ShieldCheck,
  ChevronDown,
  ArrowLeft,
  Calendar,
  AlertOctagon,
  AlertTriangle,
  Info,
  Layers,
  Copy,
  Check,
  Loader2,
} from "lucide-react";

export default function ScanReportPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();

  const scanId = params.id as string;
  const jobId = searchParams.get("jobId");

  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState<"all" | "critical" | "warning" | "info">("all");
  const [expandedFindingId, setExpandedFindingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const jobs = useShipyardStore((state) => state.jobs);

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

  // Find job and corresponding scan
  const job = jobs.find((j) => j.id === jobId);
  const scan = job?.scan && job.scan.id === scanId ? job.scan : null;

  if (!job || !scan) {
    return (
      <div className="min-h-screen bg-[var(--background)] pt-24 px-6 flex flex-col items-center justify-center text-center">
        <span className="text-5xl">☠️</span>
        <h1 className="text-2xl font-bold text-white mt-4 font-heading">Report Adrift</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          This inspection report has been lost in the depths of the ocean.
        </p>
        <Link href={jobId ? `/job-detail/${jobId}` : "/"} className="mt-5 text-sm text-[var(--gold)] font-bold hover:underline">
          Return
        </Link>
      </div>
    );
  }

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Filtered findings
  const filteredFindings = scan.findings.filter((f) => {
    if (filter === "all") return true;
    return f.severity === filter;
  });

  const criticalCount = scan.findings.filter((f) => f.severity === "critical").length;
  const warningCount = scan.findings.filter((f) => f.severity === "warning").length;
  const infoCount = scan.findings.filter((f) => f.severity === "info").length;

  // Grade color map
  const gradeColors: { [key: string]: string } = {
    A: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-emerald-500/5",
    "A-": "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-emerald-500/5",
    B: "bg-blue-500/10 text-blue-400 border-blue-500/30 shadow-blue-500/5",
    "B+": "bg-blue-500/10 text-blue-400 border-blue-500/30 shadow-blue-500/5",
    "B-": "bg-blue-500/10 text-blue-400 border-blue-500/30 shadow-blue-500/5",
    C: "bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-amber-500/5",
    D: "bg-orange-500/10 text-orange-400 border-orange-500/30 shadow-orange-500/5",
    F: "bg-red-500/10 text-red-400 border-red-500/30 shadow-red-500/5",
  };

  const activeGradeColor = gradeColors[scan.overallGrade || "B"] || "bg-slate-500/10 border-slate-500/20 text-slate-400";

  return (
    <div className="min-h-screen bg-[var(--background)] py-12 pt-24 px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Link */}
        <Link
          href={`/job-detail/${job.id}`}
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Voyage details
        </Link>

        {/* Report Overview Panel */}
        <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 md:p-8 space-y-6 relative overflow-hidden">
          {/* Subtle waves water texture */}
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='30' viewBox='0 0 100 30' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0,15 C20,30 30,0 50,15 C70,30 80,0 100,15' fill='none' stroke='%23ffffff' stroke-width='1.5'/%3E%3C/svg%3E")`
          }} />

          {/* Heading meta */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b border-[var(--border-subtle)] pb-6 relative z-10">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--teal)]">
                Raid Report
              </span>
              <h1 className="text-2xl md:text-3xl font-bold text-white font-heading mt-0.5">
                Ship Inspection Report
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)] pt-1">
                <span>Vessel: <span className="text-white font-semibold">{job.title}</span></span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[var(--text-tertiary)]" /> {scan.date}
                </span>
                <span>•</span>
                <span className="capitalize">{scan.tier} scan</span>
              </div>
            </div>

            {/* Health Score display */}
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[10px] text-[var(--text-tertiary)] uppercase font-semibold block">Overall Health</span>
                <span className="text-xs text-[var(--text-secondary)] mt-0.5 block">Letter Grade</span>
              </div>
              <div className={cn(
                "w-16 h-16 rounded-xl border flex items-center justify-center font-heading font-bold text-3xl shadow-xl",
                activeGradeColor
              )}>
                {scan.overallGrade}
              </div>
            </div>
          </div>

          {/* Crew Grades Breakdown */}
          <div className="space-y-3 relative z-10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Crew Inspector Ledger</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {Object.entries(scan.scores).map(([name, grade]) => (
                <div key={name} className="border border-[var(--border)] bg-black/20 rounded-lg p-3 text-center space-y-1">
                  <div className="w-7 h-7 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-xs font-bold text-[var(--gold)] mx-auto">
                    {name.slice(0, 1)}
                  </div>
                  <p className="text-[10px] font-bold text-white leading-none mt-1.5">{name}</p>
                  <p className="text-xs font-black text-[var(--teal)] mt-1">{grade}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Filters and List */}
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
            <div className="flex gap-2">
              <FilterTab active={filter === "all"} label={`All (${scan.findings.length})`} onClick={() => setFilter("all")} />
              <FilterTab active={filter === "critical"} label={`Critical (${criticalCount})`} onClick={() => setFilter("critical")} />
              <FilterTab active={filter === "warning"} label={`Warnings (${warningCount})`} onClick={() => setFilter("warning")} />
              <FilterTab active={filter === "info"} label={`Info (${infoCount})`} onClick={() => setFilter("info")} />
            </div>
            <p className="text-xs text-[var(--text-tertiary)]">
              Showing {filteredFindings.length} of {scan.findings.length} findings
            </p>
          </div>

          {/* Findings cards */}
          <div className="space-y-4">
            {filteredFindings.length > 0 ? (
              filteredFindings.map((f) => {
                const expanded = expandedFindingId === f.id;
                const isCopied = copiedId === f.id;

                return (
                  <div
                    key={f.id}
                    className={cn(
                      "bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden transition-all",
                      f.severity === "critical" ? "border-l-4 border-l-red-500" :
                      f.severity === "warning" ? "border-l-4 border-l-amber-500" :
                      "border-l-4 border-l-blue-500"
                    )}
                  >
                    {/* Collapsed Header */}
                    <div
                      onClick={() => setExpandedFindingId(expanded ? null : f.id)}
                      className="p-5 flex justify-between items-start gap-4 cursor-pointer select-none hover:bg-white/5 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <SeverityIcon severity={f.severity} />
                          <h3 className="font-bold text-white text-base">{f.title}</h3>
                        </div>
                        <p className="text-[10px] text-[var(--text-tertiary)] flex items-center gap-1.5 pt-0.5">
                          <span>Inspector: <span className="text-[var(--gold)] font-bold">{f.pirateName}</span></span>
                          <span>•</span>
                          <span className="font-mono">{f.filePath}</span>
                        </p>
                      </div>
                      <ChevronDown className={cn("h-4 w-4 text-[var(--text-tertiary)] mt-1.5 transition-transform duration-200", expanded && "rotate-180")} />
                    </div>

                    {/* Expanded Detail Body */}
                    <AnimatePresence>
                      {expanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="px-5 pb-5 border-t border-[var(--border-subtle)] pt-4 space-y-4 text-xs overflow-hidden"
                        >
                          {/* Pirate Voice Character Quote */}
                          <div className="bg-black/25 p-3 rounded-lg border border-[var(--border)] flex gap-3 italic text-[var(--text-secondary)]">
                            <div className="w-8 h-8 rounded-full bg-[var(--surface-elevated)] border border-[var(--border-subtle)] flex items-center justify-center font-bold text-xs text-[var(--gold)] flex-shrink-0">
                              {f.pirateName.slice(0, 1)}
                            </div>
                            <div className="space-y-1">
                              <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--gold-muted)] not-italic block">{f.pirateName} says:</span>
                              &ldquo;{f.voiceQuote}&rdquo;
                            </div>
                          </div>

                          {/* Technical details */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Impact Statement</span>
                              <p className="text-[var(--text-secondary)] leading-relaxed bg-black/10 p-3 rounded border border-[var(--border-subtle)]">
                                {f.impact}
                              </p>
                            </div>
                            <div className="space-y-1.5">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Remediation Guide</span>
                              <p className="text-[var(--text-secondary)] leading-relaxed bg-black/10 p-3 rounded border border-[var(--border-subtle)]">
                                {f.fix}
                              </p>
                            </div>
                          </div>

                          {/* Monospace Code reference */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">File Reference</span>
                              <button
                                onClick={() => handleCopy(f.id, f.filePath)}
                                className="text-[10px] text-[var(--teal)] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="h-3 w-3" /> Copied!
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" /> Copy Path
                                  </>
                                )}
                              </button>
                            </div>
                            <div className="bg-black/35 rounded-lg border border-[var(--border)] p-3 font-mono text-[10px] text-white">
                              {f.filePath}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-10 text-[var(--text-tertiary)] border border-dashed border-[var(--border)] rounded-lg bg-[var(--surface)]/50">
                <Info className="h-6 w-6 mx-auto text-[var(--text-tertiary)]" />
                <p className="text-sm font-bold text-white mt-2">No Findings Found</p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Adjust your filters to display warning types.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterTab({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "py-1.5 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer",
        active
          ? "bg-[var(--gold)] text-[var(--text-inverse)] shadow-sm"
          : "text-[var(--text-secondary)] hover:text-white hover:bg-white/5"
      )}
    >
      {label}
    </button>
  );
}

function SeverityIcon({ severity }: { severity: "critical" | "warning" | "info" }) {
  if (severity === "critical") return <AlertOctagon className="h-4 w-4 text-red-400 flex-shrink-0" />;
  if (severity === "warning") return <AlertTriangle className="h-4 w-4 text-amber-400 flex-shrink-0" />;
  return <Info className="h-4 w-4 text-blue-400 flex-shrink-0" />;
}
