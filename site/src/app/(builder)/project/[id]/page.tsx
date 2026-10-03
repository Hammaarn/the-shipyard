"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useShipyardStore } from "@/lib/store";
import { cn } from "@/lib/utils/cn";
import {
  Briefcase,
  Calendar,
  CheckCircle,
  FileCheck,
  Clock,
  ArrowLeft,
  ArrowRight,
  Upload,
  DollarSign,
  Loader2,
  ShieldCheck,
} from "lucide-react";

export default function ProjectWorkroomPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;

  const [mounted, setMounted] = useState(false);
  const [activeMilestoneId, setActiveMilestoneId] = useState<string | null>(null);
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [docUploaded, setDocUploaded] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const user = useShipyardStore((state) => state.user);
  const jobs = useShipyardStore((state) => state.jobs);
  const submitMilestone = useShipyardStore((state) => state.submitMilestone);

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
        <h1 className="text-2xl font-bold text-white mt-4 font-heading">Voyage Not Found</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          This project could not be found in active ship logs.
        </p>
        <Link href="/builder-dashboard" className="mt-5 text-sm text-[var(--gold)] font-bold hover:underline">
          Return to Workshop
        </Link>
      </div>
    );
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploading(true);
      setTimeout(() => {
        setDocUploaded(true);
        setUploading(false);
      }, 1500);
    }
  };

  const handleSubmitDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMilestoneId || !deliveryNotes.trim()) return;

    setSubmitting(true);
    // Simulate API delay
    await new Promise((r) => setTimeout(r, 1200));

    submitMilestone(jobId, activeMilestoneId, deliveryNotes, docUploaded ? ["delivery_bundle.zip"] : []);
    setDeliveryNotes("");
    setDocUploaded(false);
    setActiveMilestoneId(null);
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] py-12 pt-24 px-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Back Link */}
        <Link
          href="/builder-dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Workshop
        </Link>

        {/* Project Header */}
        <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--teal)] bg-[var(--teal-subtle)]/15 px-2.5 py-0.5 rounded-full border border-[var(--teal)]/20">
              Active Build
            </span>
            <h1 className="text-2xl font-bold text-white font-heading mt-1">{job.title}</h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Client: <span className="text-white font-semibold">{job.clientName}</span>
            </p>
          </div>

          <div className="text-right sm:text-right">
            <span className="text-[10px] text-[var(--text-tertiary)] uppercase font-semibold">Total Contract Value</span>
            <p className="text-xl font-bold text-[var(--gold)] font-heading">{job.budget}</p>
          </div>
        </div>

        {/* Workroom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Milestones and Delivery List */}
          <div className="lg:col-span-2 space-y-6">
            {/* Active Milestones */}
            <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-white font-heading">Contract Milestones</h2>

              <div className="space-y-3">
                {job.milestones.map((m, idx) => (
                  <div
                    key={m.id}
                    className={cn(
                      "border rounded-lg p-4 bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all",
                      activeMilestoneId === m.id ? "border-[var(--gold)] shadow-[var(--shadow-gold)]" : "border-[var(--border)]"
                    )}
                  >
                    <div>
                      <span className="text-[10px] text-[var(--text-tertiary)] font-bold">
                        MILESTONE {idx + 1}
                      </span>
                      <h3 className="font-bold text-white text-sm mt-0.5">{m.title}</h3>
                      <p className="text-xs text-[var(--gold)] font-bold mt-1">
                        ${m.amountRaw.toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {m.status === "pending" && activeMilestoneId !== m.id && (
                        <button
                          onClick={() => {
                            setActiveMilestoneId(m.id);
                            setDeliveryNotes("");
                            setDocUploaded(false);
                          }}
                          className="px-3.5 py-1.5 rounded bg-[var(--gold)] text-[var(--text-inverse)] hover:bg-[var(--gold-muted)] text-xs font-bold transition-all cursor-pointer"
                        >
                          Submit Delivery
                        </button>
                      )}

                      {m.status === "pending" && activeMilestoneId === m.id && (
                        <span className="text-xs text-[var(--gold)] font-bold uppercase tracking-wider">
                          In Progress
                        </span>
                      )}

                      {m.status === "submitted" && (
                        <span className="text-xs text-[var(--teal)] border border-[var(--teal)]/20 bg-[var(--teal-subtle)]/5 px-2.5 py-0.5 rounded-full uppercase tracking-wider font-semibold flex items-center gap-1.5">
                          <Clock className="h-3 w-3" /> Awaiting Review
                        </span>
                      )}

                      {m.status === "approved" && (
                        <span className="text-xs text-[var(--green)] border border-[var(--green)]/20 bg-emerald-500/5 px-2.5 py-0.5 rounded-full uppercase tracking-wider font-semibold flex items-center gap-1.5">
                          <CheckCircle className="h-3 w-3" /> Paid & Cleared
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit Delivery Form Drawer */}
            <AnimatePresence>
              {activeMilestoneId && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 overflow-hidden"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-base font-bold text-white font-heading">
                      Submit Milestone Delivery:{" "}
                      <span className="text-[var(--gold)]">
                        {job.milestones.find((m) => m.id === activeMilestoneId)?.title}
                      </span>
                    </h3>
                    <button
                      onClick={() => setActiveMilestoneId(null)}
                      className="text-xs text-[var(--text-secondary)] hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>

                  <form onSubmit={handleSubmitDelivery} className="space-y-4">
                    <div className="space-y-1.5">
                      <label htmlFor="notes" className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                        Delivery Notes & Instructions
                      </label>
                      <textarea
                        id="notes"
                        rows={4}
                        placeholder="Detail the work accomplished, code repository branches, and instructions for verification..."
                        value={deliveryNotes}
                        onChange={(e) => setDeliveryNotes(e.target.value)}
                        required
                        className="w-full px-3 py-2 text-xs rounded border border-[var(--border)] bg-black/25 text-white focus:outline-none focus:ring-1 focus:ring-[var(--ocean)]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                        Attachments (Repository Zip / Artifacts)
                      </span>
                      <div className="border border-dashed border-[var(--border)] rounded-lg p-4 flex flex-col items-center justify-center text-center bg-black/15 relative hover:border-[var(--teal)]/40 transition-colors">
                        <input
                          type="file"
                          accept=".zip,.rar,.pdf"
                          onChange={handleFileUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                        {uploading ? (
                          <div className="flex items-center gap-2">
                            <Loader2 className="h-4 w-4 text-[var(--teal)] animate-spin" />
                            <span className="text-xs text-white">Uploading zip bundle...</span>
                          </div>
                        ) : docUploaded ? (
                          <div className="flex items-center gap-2">
                            <FileCheck className="h-4 w-4 text-[var(--teal)]" />
                            <span className="text-xs text-white">delivery_bundle.zip linked</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-[var(--text-tertiary)] text-xs">
                            <Upload className="h-4 w-4" />
                            <span>Attach zip bundle (Optional)</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || !deliveryNotes.trim()}
                      className="w-full flex items-center justify-center gap-2 py-2 bg-[var(--teal)] hover:bg-[var(--teal-muted)] text-xs font-bold text-white rounded-lg cursor-pointer transition-all"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Submitting Deliverable...
                        </>
                      ) : (
                        <>
                          <FileCheck className="h-4 w-4" />
                          Confirm Milestone Delivery
                        </>
                      )}
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Scans and Info Column */}
          <div className="space-y-6">
            {/* Standalone Scan Package Promotion */}
            <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 bg-gradient-to-br from-[var(--surface)] to-[var(--teal-subtle)]/5 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="text-[var(--teal)] h-5 w-5" />
                <h3 className="font-bold text-white text-sm font-heading">Standalone Scan</h3>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Order an adversarial inspection on your own code repository. Earn a verified scan badge to boost your marketplace profile ranking.
              </p>
              <Link
                href={`/purchase/${job.id}`}
                className="w-full block text-center px-4 py-2 rounded-lg bg-[var(--teal)] hover:bg-[var(--teal-muted)] text-xs font-bold text-white transition-colors"
              >
                Inspect Code
              </Link>
            </div>

            {/* Swedish Tax details */}
            <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-6 text-xs text-[var(--text-secondary)] space-y-2">
              <h3 className="font-bold text-white">Regulatory Info</h3>
              <p>
                Milestone payments clear directly to your Stripe Connect wallet. Swedish sole traders (enskild firma) undergo automated F-skatt recheck validation quarterly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
