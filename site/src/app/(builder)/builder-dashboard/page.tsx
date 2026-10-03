"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useShipyardStore, ApplicationStatus } from "@/lib/store";
import { cn } from "@/lib/utils/cn";
import {
  Briefcase,
  AlertTriangle,
  FileCheck,
  CheckCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  DollarSign,
  Loader2,
  Settings,
  ShieldCheck,
  Zap,
} from "lucide-react";

type Tab = "voyages" | "applications" | "earnings" | "discover";

export default function BuilderDashboard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("voyages");

  const user = useShipyardStore((state) => state.user);
  const jobs = useShipyardStore((state) => state.jobs);
  const applications = useShipyardStore((state) => state.applications);

  useEffect(() => {
    setMounted(true);
    
    // Read URL hash on mount
    const hash = window.location.hash.replace("#", "");
    if (hash === "applications" || hash === "earnings" || hash === "discover") {
      setActiveTab(hash as Tab);
    }
  }, []);

  // Listen to hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash === "applications" || hash === "earnings" || hash === "discover") {
        setActiveTab(hash as Tab);
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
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

  // Filter jobs & applications
  const myVoyages = jobs.filter((j) => j.hiredBuilderId === user.id);
  const activeVoyages = myVoyages.filter((j) => j.status === "in_progress");
  const completedVoyages = myVoyages.filter((j) => j.status === "completed");

  const myProposals = applications.filter((a) => a.builderId === user.id);
  const activeProposals = myProposals.filter((a) => a.status === "pending" || a.status === "shortlisted");

  // Calculate earnings
  const totalEarnings = myVoyages.reduce((acc, job) => {
    const approvedMilestonesSum = job.milestones
      .filter((m) => m.status === "approved")
      .reduce((sum, m) => sum + m.amountRaw, 0);
    return acc + approvedMilestonesSum;
  }, 0);

  const pendingEarnings = myVoyages.reduce((acc, job) => {
    const pendingMilestonesSum = job.milestones
      .filter((m) => m.status === "submitted" || m.status === "pending")
      .reduce((sum, m) => sum + m.amountRaw, 0);
    return acc + pendingMilestonesSum;
  }, 0);

  // Discover matching voyages: not posted by self, is open, and intersects with user skills
  const discoverVoyages = jobs.filter(
    (j) => j.clientId !== user.id && j.status === "open" && j.skills.some((s) => user.skills.includes(s))
  );

  return (
    <div className="min-h-screen bg-[var(--background)] py-12 pt-24 px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* KYC Alert Banner */}
        {user.kycStatus !== "verified" && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 flex-shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">KYC Profile Verification Required</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5 max-w-2xl leading-relaxed">
                  Swedish regulations (DAC7 & F-skatt) require verification before accepting contract payouts. 
                  Complete your tax onboarding to activate application permissions.
                </p>
              </div>
            </div>
            <Link
              href="/kyc"
              className="px-4 py-2 text-xs font-bold bg-[var(--gold)] hover:bg-[var(--gold-muted)] text-[var(--text-inverse)] rounded-lg transition-all text-center whitespace-nowrap self-start sm:self-center"
            >
              Verify Tax Profile
            </Link>
          </div>
        )}

        {/* Dashboard Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white font-heading">
              Builder&apos;s Workshop
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Welcome back to your workbench, {user.name}. Build software and track your voyages.
            </p>
          </div>
          <div className="text-xs text-[var(--text-tertiary)] flex items-center gap-2 border border-[var(--border)] px-3 py-1.5 rounded-lg bg-white/5">
            <span className="h-2 w-2 rounded-full bg-[var(--green)] animate-pulse" />
            <span>Station active</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            icon={<Briefcase className="text-[var(--gold)]" />}
            title="Active Voyages"
            value={activeVoyages.length}
            description="Projects currently in build"
          />
          <StatCard
            icon={<FileCheck className="text-[var(--teal)]" />}
            title="Active Proposals"
            value={activeProposals.length}
            description="Submitted bids awaiting crew hire"
          />
          <StatCard
            icon={<DollarSign className="text-[var(--green)]" />}
            title="Total Earned"
            value={`$${totalEarnings.toLocaleString()}`}
            description="Cleared payouts"
          />
        </div>

        {/* Tabs switcher */}
        <div className="border-b border-[var(--border-subtle)] flex gap-4 overflow-x-auto">
          <TabButton active={activeTab === "voyages"} label="My Voyages" onClick={() => setActiveTab("voyages")} />
          <TabButton active={activeTab === "applications"} label="Applications" onClick={() => setActiveTab("applications")} />
          <TabButton active={activeTab === "earnings"} label="Earnings & Payouts" onClick={() => setActiveTab("earnings")} />
          <TabButton active={activeTab === "discover"} label="Discover Voyages" onClick={() => setActiveTab("discover")} />
        </div>

        {/* Tab Panels */}
        <div className="min-h-[300px]">
          <AnimatePresence mode="wait">
            {activeTab === "voyages" && (
              <motion.div
                key="voyages"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-4"
              >
                <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6">
                  <h2 className="text-lg font-bold text-white mb-4 font-heading">Active Construction Projects</h2>
                  
                  {activeVoyages.length > 0 ? (
                    <div className="divide-y divide-[var(--border-subtle)]">
                      {activeVoyages.map((job) => {
                        const nextMilestone = job.milestones.find((m) => m.status === "pending" || m.status === "submitted");
                        return (
                          <div key={job.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                              <h3 className="font-bold text-white text-base">
                                <Link href={`/project/${job.id}`} className="hover:text-[var(--gold)] transition-colors">{job.title}</Link>
                              </h3>
                              <p className="text-xs text-[var(--text-secondary)]">
                                Client: <span className="text-[var(--text-primary)] font-medium">{job.clientName}</span>
                              </p>
                              {nextMilestone && (
                                <p className="text-[11px] text-[var(--text-tertiary)] flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  Next Milestone: <span className="text-white font-medium">{nextMilestone.title} (${nextMilestone.amountRaw})</span>
                                </p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Link
                                href={`/project/${job.id}`}
                                className="px-4 py-2 rounded-lg bg-[var(--surface-elevated)] hover:bg-[var(--hover)] border border-[var(--border)] text-xs font-semibold text-white transition-colors"
                              >
                                Workroom
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-[var(--text-tertiary)]">
                      <span className="text-4xl">🛠️</span>
                      <h3 className="font-bold text-white mt-3">Workbench Empty</h3>
                      <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-sm mx-auto">
                        You are not currently hired on any active voyages. Discover and apply to open jobs to get started!
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "applications" && (
              <motion.div
                key="applications"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-4"
              >
                <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6">
                  <h2 className="text-lg font-bold text-white mb-4 font-heading">My Proposals & Bids</h2>
                  
                  {myProposals.length > 0 ? (
                    <div className="divide-y divide-[var(--border-subtle)]">
                      {myProposals.map((app) => {
                        const jobRef = jobs.find((j) => j.id === app.jobId);
                        return (
                          <div key={app.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                            <div className="space-y-1">
                              <h3 className="font-bold text-white text-base">{jobRef?.title || "Unknown Voyage"}</h3>
                              <div className="flex items-center gap-3 text-xs text-[var(--text-tertiary)]">
                                <span>Proposed Bounty: ${app.proposedPrice.toLocaleString()}</span>
                                <span>•</span>
                                <span>Timeline: {app.proposedTimeline}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <ApplicationBadge status={app.status} />
                              {app.status === "accepted" && (
                                <Link
                                  href={`/project/${app.jobId}`}
                                  className="p-1 text-[var(--teal)] hover:text-white"
                                >
                                  <ArrowRight className="h-4 w-4" />
                                </Link>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-[var(--text-tertiary)]">
                      <FileCheck className="h-8 w-8 mx-auto" />
                      <h3 className="font-bold text-white mt-3">No Active Proposals</h3>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">
                        You haven&apos;t submitted any bids. Check the job discover boards!
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "earnings" && (
              <motion.div
                key="earnings"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                {/* Payout status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-5">
                    <p className="text-xs uppercase tracking-wider text-[var(--text-tertiary)] font-semibold">Cleared for Payout</p>
                    <p className="text-2xl font-bold text-[var(--green)] mt-1 font-heading">${totalEarnings.toLocaleString()}</p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">Funds released to Stripe Connect Express wallet.</p>
                  </div>
                  <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-5">
                    <p className="text-xs uppercase tracking-wider text-[var(--text-tertiary)] font-semibold">Escrow Held / Pending</p>
                    <p className="text-2xl font-bold text-[var(--gold)] mt-1 font-heading">${pendingEarnings.toLocaleString()}</p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">Held securely in project vaults.</p>
                  </div>
                </div>

                {/* Stripe info */}
                <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-bold text-white text-base">Stripe Connect Express Wallet</h3>
                    <p className="text-xs text-[var(--text-secondary)] max-w-xl">
                      Your payouts are managed securely through Stripe Connect. Set your payout schedule, verify bank details, and review annual DAC7 tax files.
                    </p>
                  </div>
                  {user.stripeConnected ? (
                    <button className="px-4 py-2 border border-[var(--border)] bg-white/5 rounded-lg text-xs font-semibold text-white flex items-center gap-2 hover:bg-white/10">
                      <Settings className="h-4 w-4" />
                      Manage Payout Wallet
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        useShipyardStore.getState().connectStripe();
                        alert("Simulating redirect to Stripe Connect Express onboarding flow... Bank details linked!");
                      }}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-xs font-bold text-white"
                    >
                      Connect Stripe Express
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "discover" && (
              <motion.div
                key="discover"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-4"
              >
                <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-white font-heading">Recommended Voyages</h2>
                    <span className="text-[10px] text-[var(--gold)] font-bold flex items-center gap-1 bg-[var(--gold-subtle)]/10 border border-[var(--gold)]/20 px-2 py-0.5 rounded-full">
                      <Zap className="h-3 w-3" /> Skill Matched
                    </span>
                  </div>

                  {discoverVoyages.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {discoverVoyages.map((job) => (
                        <div
                          key={job.id}
                          className="border border-[var(--border)] rounded-lg p-4 bg-white/5 space-y-3 flex flex-col justify-between"
                        >
                          <div>
                            <span className="text-[10px] text-[var(--teal)] font-bold">{job.category}</span>
                            <h3 className="font-bold text-white text-sm mt-0.5 line-clamp-1">{job.title}</h3>
                            <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2 leading-relaxed">
                              {job.description}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                            <span className="font-bold text-[var(--gold)] text-xs">{job.budget}</span>
                            
                            {user.kycStatus === "verified" ? (
                              <button
                                onClick={() => {
                                  // Pre-fill mock apply form
                                  const text = prompt("Enter cover letter proposal:");
                                  if (text) {
                                    useShipyardStore.getState().applyToJob({
                                      jobId: job.id,
                                      coverLetter: text,
                                      proposedPrice: job.budgetRaw,
                                      proposedTimeline: "14 days",
                                    });
                                    alert("Application proposal sent successfully!");
                                    setActiveTab("applications");
                                  }
                                }}
                                className="px-3 py-1 rounded bg-[var(--teal)] text-white text-xs font-bold hover:bg-[var(--teal-muted)]"
                              >
                                Quick Apply
                              </button>
                            ) : (
                              <Link
                                href="/kyc"
                                className="text-xs text-amber-400 font-semibold hover:underline"
                              >
                                Verify to Apply
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-[var(--text-tertiary)]">
                      <span className="text-4xl">🧭</span>
                      <h3 className="font-bold text-white mt-3">No Matching Voyages</h3>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">
                        Try adding more skills in settings to trigger search matches.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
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

function TabButton({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "py-3 px-1 text-sm font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap",
        active
          ? "border-[var(--gold)] text-white"
          : "border-transparent text-[var(--text-secondary)] hover:text-white"
      )}
    >
      {label}
    </button>
  );
}

function ApplicationBadge({ status }: { status: ApplicationStatus }) {
  const styles: Record<ApplicationStatus, string> = {
    pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    shortlisted: "bg-teal-500/10 text-teal-400 border-teal-500/20",
    accepted: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    rejected: "bg-red-500/10 text-red-400 border-red-500/20",
    withdrawn: "bg-gray-500/10 text-gray-400 border-gray-500/20",
  };

  return (
    <span
      className={cn(
        "text-[10px] font-bold px-2 py-0.5 rounded-full border leading-none capitalize",
        styles[status]
      )}
    >
      {status}
    </span>
  );
}
