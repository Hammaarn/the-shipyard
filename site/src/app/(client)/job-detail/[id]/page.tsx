"use client";

import { useEffect, useState, use } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useShipyardStore } from "@/lib/store";
import { cn } from "@/lib/utils/cn";
import {
  Briefcase,
  Calendar,
  DollarSign,
  User,
  CheckCircle,
  XCircle,
  FileText,
  Anchor,
  ArrowLeft,
  Users,
  Loader2,
  Lock,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function JobDetailPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;

  const [mounted, setMounted] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [acceptTimer, setAcceptTimer] = useState(1.5);
  const [acceptEnabled, setAcceptEnabled] = useState(false);

  const user = useShipyardStore((state) => state.user);
  const jobs = useShipyardStore((state) => state.jobs);
  const applications = useShipyardStore((state) => state.applications);
  const shortlistApp = useShipyardStore((state) => state.shortlistApplication);
  const rejectApp = useShipyardStore((state) => state.rejectApplication);
  const acceptApp = useShipyardStore((state) => state.acceptApplication);
  const approveMilestone = useShipyardStore((state) => state.approveMilestone);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Accept timer countdown logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (showAcceptModal && !acceptEnabled) {
      interval = setInterval(() => {
        setAcceptTimer((t) => {
          if (t <= 0.1) {
            setAcceptEnabled(true);
            clearInterval(interval);
            return 0;
          }
          return parseFloat((t - 0.1).toFixed(1));
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [showAcceptModal, acceptEnabled]);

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
          This listing could not be found in the harbor records.
        </p>
        <Link href="/client-dashboard" className="mt-5 text-sm text-[var(--gold)] font-bold hover:underline">
          Return to Deck
        </Link>
      </div>
    );
  }

  // Find applications for this job
  const jobApps = applications.filter((a) => a.jobId === jobId);
  const acceptedApp = jobApps.find((a) => a.status === "accepted");
  const activeBuilder = acceptedApp ? acceptedApp.builderName : null;

  const handleOpenAcceptModal = (appId: string) => {
    setSelectedAppId(appId);
    setAcceptTimer(1.5);
    setAcceptEnabled(false);
    setShowAcceptModal(true);
  };

  const handleConfirmAccept = () => {
    if (!selectedAppId) return;
    acceptApp(selectedAppId);
    setShowAcceptModal(false);
  };

  const handleMilestoneApproval = (milestoneId: string) => {
    approveMilestone(jobId, milestoneId);
    router.push(`/purchase/${jobId}`);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] py-12 pt-24 px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Back Link */}
        <Link
          href={user?.currentRole === "builder" ? "/builder-dashboard" : "/client-dashboard"}
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>

        {/* Job Header */}
        <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 md:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--teal)] bg-[var(--teal-subtle)]/15 px-2.5 py-0.5 rounded-full border border-[var(--teal)]/20">
                  {job.category}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--gold)] bg-[var(--gold-subtle)]/10 px-2.5 py-0.5 rounded-full border border-[var(--gold)]/20">
                  {job.status === "in_progress" ? "In Progress" : job.status}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-white font-heading mt-1">
                {job.title}
              </h1>
              <p className="text-xs text-[var(--text-tertiary)]">
                Voyage Client: <span className="text-[var(--text-secondary)] font-semibold">{job.clientName}</span>
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-[var(--text-tertiary)] block uppercase tracking-wider font-semibold">Bounty Budget</span>
              <span className="text-2xl font-bold text-[var(--gold)] font-heading leading-tight block">
                {job.budget}
              </span>
              <span className="text-[10px] text-[var(--text-tertiary)] block mt-0.5">{job.deadline}</span>
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Log & Scope</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
              {job.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-2">
            {job.skills.map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 rounded bg-white/5 border border-[var(--border)] text-[10px] text-[var(--text-secondary)] font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Dynamic Section based on Job Status */}
        {job.status === "open" && (
          <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <h2 className="text-xl font-bold text-white font-heading flex items-center gap-2">
                <Users className="text-[var(--gold)] h-5 w-5" />
                Crew Proposals ({jobApps.length})
              </h2>
            </div>

            {jobApps.length > 0 ? (
              <div className="space-y-4">
                {jobApps.map((app) => (
                  <div
                    key={app.id}
                    className="border border-[var(--border)] rounded-lg p-5 bg-white/5 space-y-4 transition-all hover:border-[var(--gold)]/30"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[var(--teal-subtle)] flex items-center justify-center border border-[var(--teal)] font-bold text-sm text-[var(--teal)] flex-shrink-0">
                          {app.builderName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-bold text-white text-base">{app.builderName}</h3>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {app.builderSkills.slice(0, 3).map((s) => (
                              <span key={s} className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-[var(--text-tertiary)] border border-[var(--border-subtle)]">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start sm:items-end flex-col gap-1">
                        <div className="text-sm">
                          <span className="text-[var(--text-secondary)] font-semibold text-white">${app.proposedPrice.toLocaleString()}</span>
                          <span className="text-[10px] text-[var(--text-tertiary)] ml-1">bid price</span>
                        </div>
                        <div className="text-[10px] text-[var(--text-tertiary)]">
                          Timeline: <span className="text-white font-medium">{app.proposedTimeline}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-[var(--text-secondary)] leading-relaxed whitespace-pre-line bg-black/10 p-3 rounded border border-[var(--border-subtle)]">
                      <span className="font-semibold text-white block mb-1">Proposal Pitch:</span>
                      {app.coverLetter}
                    </div>

                    <div className="flex justify-end items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
                      {app.status === "shortlisted" && (
                        <span className="text-[10px] text-[var(--teal)] font-bold mr-auto uppercase tracking-wider flex items-center gap-1">
                          <ShieldCheck className="h-3.5 w-3.5" /> Shortlisted
                        </span>
                      )}
                      
                      {app.status !== "rejected" ? (
                        <>
                          {app.status !== "shortlisted" && (
                            <button
                              onClick={() => shortlistApp(app.id)}
                              className="px-3 py-1.5 rounded bg-white/5 border border-[var(--border)] text-xs text-[var(--text-secondary)] hover:text-white hover:bg-white/10 cursor-pointer"
                            >
                              Shortlist
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (confirm("Are you sure you want to dismiss this crew member? This cannot be undone.")) {
                                rejectApp(app.id);
                              }
                            }}
                            className="px-3 py-1.5 rounded bg-red-950/10 border border-red-900/30 text-xs text-red-400 hover:bg-red-950/20 cursor-pointer"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleOpenAcceptModal(app.id)}
                            className="px-4 py-1.5 rounded bg-[var(--teal)] hover:bg-[var(--teal-muted)] text-xs font-bold text-white cursor-pointer"
                          >
                            Accept & Commission
                          </button>
                        </>
                      ) : (
                        <span className="text-xs text-red-400 font-semibold uppercase tracking-wider">Rejected</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-[var(--text-tertiary)] border border-dashed border-[var(--border)] rounded-lg">
                <span className="text-4xl">⚓</span>
                <p className="text-sm font-bold text-white mt-3">Calm Harbor</p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  No builders have applied to this voyage yet.
                </p>
              </div>
            )}
          </div>
        )}

        {(job.status === "in_progress" || job.status === "completed") && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Milestones Tracker */}
            <div className="lg:col-span-2 bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-4">
              <h2 className="text-xl font-bold text-white font-heading">Milestone Tracker</h2>
              <div className="space-y-3">
                {job.milestones.map((m, idx) => (
                  <div
                    key={m.id}
                    className="border border-[var(--border)] rounded-lg p-4 bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <span className="text-[10px] text-[var(--text-tertiary)] font-bold">
                        MILESTONE {idx + 1}
                      </span>
                      <h3 className="font-bold text-white text-sm mt-0.5">{m.title}</h3>
                      {m.deliveryNotes && m.status === "submitted" && (
                        <p className="text-xs text-[var(--teal)] mt-1 font-medium">
                          Delivery submitted: review notes below
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-bold text-[var(--gold)] text-sm">${m.amountRaw.toLocaleString()}</span>
                      <div className="flex items-center gap-2">
                        {m.status === "pending" && (
                          <span className="text-xs text-[var(--text-tertiary)] border border-[var(--border-subtle)] px-2.5 py-0.5 rounded-full uppercase tracking-wider font-semibold">
                            Pending Build
                          </span>
                        )}
                        {m.status === "submitted" && (
                          <button
                            onClick={() => handleMilestoneApproval(m.id)}
                            className="px-3 py-1 text-xs font-bold bg-[var(--teal)] text-white hover:bg-[var(--teal-muted)] rounded transition-all cursor-pointer"
                          >
                            Approve & Release
                          </button>
                        )}
                        {m.status === "approved" && (
                          <span className="text-xs text-[var(--green)] border border-[var(--green)]/20 bg-emerald-500/5 px-2.5 py-0.5 rounded-full uppercase tracking-wider font-semibold flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" /> Paid
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Builder Info & Scans */}
            <div className="space-y-6">
              {/* Active Builder Card */}
              <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Hired Builder</h2>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--teal-subtle)] flex items-center justify-center font-bold text-sm text-[var(--teal)]">
                    {activeBuilder?.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">{activeBuilder}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">Master Shipbuilder</p>
                  </div>
                </div>
              </div>

              {/* Scans Card */}
              <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Raid Inspections</h2>
                {job.scan ? (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center bg-black/20 p-3 rounded-lg border border-[var(--border)]">
                      <div>
                        <span className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider font-bold">Raid Scan Status</span>
                        <p className="font-bold text-sm text-white mt-0.5 capitalize">{job.scan.tier} Scan</p>
                      </div>
                      <span className="w-8 h-8 rounded-full bg-blue-950 flex items-center justify-center font-bold text-blue-400 border border-blue-800">
                        {job.scan.overallGrade}
                      </span>
                    </div>
                    <Link
                      href={`/report/${job.scan.id}`}
                      className="block text-center px-4 py-2.5 rounded-lg bg-blue-950/20 text-blue-400 border border-blue-900/30 text-xs font-bold hover:bg-blue-950/40"
                    >
                      Browse Raid Report
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3 text-center py-4 border border-dashed border-[var(--border)] rounded-lg">
                    <span className="text-3xl">⚔️</span>
                    <p className="text-xs text-[var(--text-secondary)] max-w-xs mx-auto">
                      No raid scans have been run on this ship yet.
                    </p>
                    {job.status === "completed" && (
                      <Link
                        href={`/purchase/${job.id}`}
                        className="inline-block px-4 py-2 rounded-lg bg-[var(--gold)] text-[var(--text-inverse)] text-xs font-semibold"
                      >
                        Order Scan
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Accept Builder Confirmation Modal with 1.5s delay */}
      <AnimatePresence>
        {showAcceptModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowAcceptModal(false)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative max-w-md w-full bg-[var(--surface-elevated)] border border-[var(--border-subtle)] rounded-xl shadow-2xl p-6 space-y-4 z-10"
            >
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                  <Anchor className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white font-heading">Enlist Builder Crew</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                    You are accepting <span className="text-white font-semibold">
                      {jobApps.find((a) => a.id === selectedAppId)?.builderName}
                    </span> to build your vessel.
                  </p>
                </div>
              </div>

              <div className="bg-black/35 p-3 rounded-lg border border-[var(--border-subtle)] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--text-tertiary)]">Job:</span>
                  <span className="font-semibold text-white line-clamp-1 max-w-[200px]">{job.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-tertiary)]">Total Bounty:</span>
                  <span className="font-bold text-[var(--gold)]">
                    ${jobApps.find((a) => a.id === selectedAppId)?.proposedPrice.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-tertiary)]">Estimated Timeline:</span>
                  <span className="font-semibold text-white">
                    {jobApps.find((a) => a.id === selectedAppId)?.proposedTimeline}
                  </span>
                </div>
              </div>

              <p className="text-[10px] text-amber-400 leading-relaxed">
                * Escrow funds will be held securely. Payment is only released to the builder crew upon your explicit milestone approval.
              </p>

              <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <button
                  onClick={() => setShowAcceptModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-[var(--text-secondary)] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmAccept}
                  disabled={!acceptEnabled}
                  className={cn(
                    "px-4 py-2 rounded-lg text-xs font-bold text-white transition-all cursor-pointer",
                    acceptEnabled
                      ? "bg-[var(--teal)] hover:bg-[var(--teal-muted)]"
                      : "bg-[var(--border)] text-[var(--text-tertiary)] cursor-not-allowed"
                  )}
                >
                  {acceptEnabled ? "Yes, Accept Crew" : `Confirm in ${acceptTimer}s...`}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
