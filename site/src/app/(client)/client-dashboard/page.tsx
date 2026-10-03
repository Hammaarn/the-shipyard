"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useShipyardStore, JobStatus } from "@/lib/store";
import { cn } from "@/lib/utils/cn";
import {
  Briefcase,
  Users,
  Compass,
  DollarSign,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  ShieldAlert,
  Loader2,
} from "lucide-react";

export default function ClientDashboard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const user = useShipyardStore((state) => state.user);
  const jobs = useShipyardStore((state) => state.jobs);
  const applications = useShipyardStore((state) => state.applications);
  const approveMilestone = useShipyardStore((state) => state.approveMilestone);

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

  // Redirect if guest or wrong role
  if (!user) {
    router.push("/sign-in");
    return null;
  }

  const clientJobs = jobs.filter((j) => j.clientId === user.id);
  const activeJobs = clientJobs.filter((j) => j.status === "in_progress");
  const openJobs = clientJobs.filter((j) => j.status === "open");
  const completedJobs = clientJobs.filter((j) => j.status === "completed");

  // Calculate stats
  const totalBids = clientJobs.reduce((acc, job) => {
    const jobApps = applications.filter((a) => a.jobId === job.id);
    return acc + jobApps.length;
  }, 0);

  const totalSpent = clientJobs.reduce((acc, job) => {
    // Sum of all approved milestones
    const approvedSum = job.milestones
      .filter((m) => m.status === "approved")
      .reduce((sum, m) => sum + m.amountRaw, 0);
    return acc + approvedSum;
  }, 0);

  // Find milestones requiring approval (status === 'submitted')
  const pendingApprovals = clientJobs.flatMap((job) =>
    job.milestones
      .filter((m) => m.status === "submitted")
      .map((m) => ({
        jobId: job.id,
        jobTitle: job.title,
        hiredBuilderId: job.hiredBuilderId,
        ...m,
      }))
  );

  const handleApprove = async (jobId: string, milestoneId: string) => {
    setApprovingId(milestoneId);
    // Simulate minor network delay
    await new Promise((r) => setTimeout(r, 1000));
    approveMilestone(jobId, milestoneId);
    setApprovingId(null);
    // Redirect to scan upsell
    router.push(`/purchase/${jobId}`);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] py-12 pt-24 px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white font-heading">
              Captain&apos;s Deck
            </h1>
            <p className="text-[var(--text-secondary)] mt-1">
              Welcome back, Captain {user.name}. Chart new voyages and inspect your crew&apos;s work.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/post-job"
              className={cn(
                "inline-flex items-center gap-2 rounded-[var(--radius-md)]",
                "bg-[var(--gold)] text-[var(--text-inverse)] px-5 py-2.5 text-sm font-semibold shadow-md",
                "transition-all duration-150 hover:bg-[var(--gold-muted)] hover:shadow-lg hover:-translate-y-px active:translate-y-0"
              )}
            >
              <Compass className="h-4 w-4" />
              Chart a Course
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={<Briefcase className="text-[var(--gold)]" />}
            title="Active Voyages"
            value={activeJobs.length}
            description="Ships under construction"
          />
          <StatCard
            icon={<Users className="text-[var(--teal)]" />}
            title="Open Bids"
            value={openJobs.length}
            description="Awaiting crew selection"
          />
          <StatCard
            icon={<DollarSign className="text-[var(--green)]" />}
            title="Bounties Paid"
            value={`$${totalSpent.toLocaleString()}`}
            description="Released from escrow"
          />
          <StatCard
            icon={<CheckCircle className="text-[var(--ocean)]" />}
            title="Completed Ships"
            value={completedJobs.length}
            description="Safely in harbor"
          />
        </div>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Action Required & Active Jobs Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Action Required */}
            <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2 font-heading">
                <AlertCircle className="text-[var(--gold)] h-5 w-5" />
                Action Required
              </h2>

              <AnimatePresence mode="wait">
                {pendingApprovals.length > 0 ? (
                  <div className="space-y-4">
                    {pendingApprovals.map((m) => (
                      <motion.div
                        key={m.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="border border-[var(--border)] rounded-lg p-4 bg-white/5 space-y-3"
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <span className="text-[10px] uppercase tracking-wider text-[var(--teal)] font-bold">
                              Milestone Delivery
                            </span>
                            <h3 className="font-bold text-white text-base mt-0.5">{m.title}</h3>
                            <p className="text-xs text-[var(--text-secondary)] mt-1">
                              Voyage: <span className="text-[var(--text-primary)] font-medium">{m.jobTitle}</span>
                            </p>
                          </div>
                          <span className="text-sm font-bold text-[var(--gold)]">
                            ${m.amountRaw.toLocaleString()}
                          </span>
                        </div>

                        {m.deliveryNotes && (
                          <div className="text-xs text-[var(--text-secondary)] bg-black/20 p-2.5 rounded border border-[var(--border-subtle)]">
                            <span className="font-semibold text-white block mb-1">Builder Notes:</span>
                            {m.deliveryNotes}
                          </div>
                        )}

                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            onClick={() => handleApprove(m.jobId, m.id)}
                            disabled={approvingId === m.id}
                            className={cn(
                              "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer text-white",
                              "bg-[var(--teal)] hover:bg-[var(--teal-muted)] disabled:bg-[var(--border)] disabled:cursor-not-allowed",
                              "transition-all hover:-translate-y-px active:translate-y-0"
                            )}
                          >
                            {approvingId === m.id ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Releasing Escrow...
                              </>
                            ) : (
                              <>
                                <CheckCircle className="h-3.5 w-3.5" />
                                Approve & Release Escrow
                              </>
                            )}
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 text-center text-[var(--text-tertiary)] border border-dashed border-[var(--border)] rounded-lg">
                    <span className="text-4xl">🌊</span>
                    <h3 className="font-bold text-white mt-3">Calm Seas</h3>
                    <p className="text-xs text-[var(--text-secondary)] max-w-xs mt-1">
                      No milestones are awaiting your approval. Your crew is hard at work!
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* My Voyages */}
            <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6">
              <h2 className="text-xl font-bold text-white mb-4 font-heading">My Voyages</h2>

              {clientJobs.length > 0 ? (
                <div className="divide-y divide-[var(--border-subtle)]">
                  {clientJobs.map((job) => {
                    const bidsCount = applications.filter((a) => a.jobId === job.id).length;
                    return (
                      <div key={job.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-white hover:text-[var(--gold)] transition-colors">
                              <Link href={`/job-detail/${job.id}`}>{job.title}</Link>
                            </h3>
                            <StatusBadge status={job.status} />
                          </div>
                          <div className="flex items-center gap-3 text-xs text-[var(--text-tertiary)]">
                            <span>{job.category}</span>
                            <span>•</span>
                            <span>{job.budget}</span>
                            {job.status === "open" && (
                              <>
                                <span>•</span>
                                <span className="text-[var(--teal)] font-semibold">{bidsCount} bids</span>
                              </>
                            )}
                          </div>
                        </div>
                        <Link
                          href={`/job-detail/${job.id}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] hover:bg-[var(--hover)] hover:text-white transition-colors"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Briefcase className="h-8 w-8 text-[var(--text-tertiary)]" />
                  <h3 className="font-bold text-white mt-3">No Voyages Charted</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-sm">
                    You haven&apos;t posted any job listings yet. Chart your first course to hire a developer!
                  </p>
                  <Link
                    href="/post-job"
                    className="mt-4 px-4 py-2 rounded-lg bg-[var(--gold)] text-[var(--text-inverse)] text-xs font-semibold"
                  >
                    Chart a Course
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions & Tips Column */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-white font-heading">Quick Actions</h2>
              <div className="flex flex-col gap-2">
                <QuickLinkButton href="/post-job" label="Post a New Job" desc="Chart a new voyage for builders" />
                <QuickLinkButton href="/builders" label="Browse Builders" desc="Inspect verified builder profiles" />
                <QuickLinkButton href="/scans" label="Raid Scans pricing" desc="Review scan packages details" />
              </div>
            </div>

            {/* Pirate QA tips */}
            <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 bg-gradient-to-br from-[var(--surface)] to-[var(--gold-subtle)]/5 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="text-[var(--gold)] h-5 w-5" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-white">Adversarial Inspection</h2>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Before letting a completed ship sail, it is best to dispatch the pirate crew to inspect the code.
                Raid scans look for security vulnerabilities, memory leak rot, compliance issues, and key leaks.
              </p>
              <div className="text-[11px] text-[var(--gold-muted)] italic font-semibold">
                &ldquo;A ship that survives Blackbeard is a ship that survives the ocean.&rdquo;
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, description }: { icon: React.ReactNode; title: string; value: string | number; description: string }) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-5 flex items-start gap-4">
      <div className="p-3 bg-white/5 rounded-lg text-lg flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">{title}</p>
        <p className="text-2xl font-bold text-white mt-1 leading-tight font-heading">{value}</p>
        <p className="text-xs text-[var(--text-secondary)] mt-1">{description}</p>
      </div>
    </div>
  );
}

function QuickLinkButton({ href, label, desc }: { href: string; label: string; desc: string }) {
  return (
    <Link
      href={href}
      className="block p-3 rounded-lg border border-[var(--border)] bg-white/5 hover:bg-white/10 hover:border-[var(--gold)]/30 transition-all text-left group"
    >
      <div className="flex items-center justify-between">
        <span className="font-semibold text-sm text-white group-hover:text-[var(--gold)] transition-colors">{label}</span>
        <ArrowRight className="h-3.5 w-3.5 text-[var(--text-tertiary)] group-hover:text-white transition-colors" />
      </div>
      <p className="text-xs text-[var(--text-secondary)] mt-0.5">{desc}</p>
    </Link>
  );
}

function StatusBadge({ status }: { status: JobStatus }) {
  const styles: Record<JobStatus, string> = {
    open: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    in_progress: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    completed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
    expired: "bg-gray-500/10 text-gray-400 border-gray-500/20",
  };

  return (
    <span
      className={cn(
        "text-[10px] font-bold px-2 py-0.5 rounded-full border leading-none capitalize",
        styles[status]
      )}
    >
      {status === "in_progress" ? "in progress" : status}
    </span>
  );
}
