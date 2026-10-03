"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useShipyardStore } from "@/lib/store";
import { cn } from "@/lib/utils/cn";
import {
  Compass,
  ArrowRight,
  ArrowLeft,
  DollarSign,
  Plus,
  Trash2,
  FileCheck,
  CheckCircle,
  HelpCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";

// Categories metadata matching the database categories
const CATEGORIES = [
  { id: "landing_page", label: "Landing Page", icon: "🚀", desc: "Showcase a single product or campaign" },
  { id: "mvp", label: "MVP / Prototype", icon: "🧪", desc: "Build an early functional product build" },
  { id: "web_app", label: "Web Application", icon: "🌐", desc: "Interactive dashboards, portals, and tools" },
  { id: "mobile_app", label: "Mobile App", icon: "📱", desc: "iOS and Android responsive builds" },
  { id: "automation", label: "Automation / Scripts", icon: "🤖", desc: "Scrapers, crawlers, integration pipelines" },
  { id: "api_backend", label: "API / Backend", icon: "⚙️", desc: "Database architecture and server endpoints" },
  { id: "design_to_code", label: "Design to Code", icon: "🎨", desc: "Convert Figma/Sketch designs to clean markup" },
  { id: "bug_fix", label: "Bug Fix / Debugging", icon: "🔧", desc: "Resolve errors, linting issues, and rot" },
  { id: "other", label: "Other", icon: "📦", desc: "Niche voyages or custom developments" },
];

const PRE_DEFINED_SKILLS = [
  "React", "TypeScript", "Next.js", "Node.js", "Python",
  "Tailwind CSS", "Supabase", "PostgreSQL", "Stripe", "Framer Motion",
  "GraphQL", "Docker", "FastAPI", "Shopify", "React Native", "Expo"
];

interface FormMilestone {
  title: string;
  amount: number;
}

export default function PostJobPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(1);
  const [publishing, setPublishing] = useState(false);

  // Form State
  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [budgetType, setBudgetType] = useState<"fixed" | "hourly" | "negotiable">("fixed");
  const [budgetMin, setBudgetMin] = useState(1000);
  const [budgetMax, setBudgetMax] = useState(3000);
  const [deadlineDays, setDeadlineDays] = useState(30);
  const [skills, setSkills] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState("");
  const [milestones, setMilestones] = useState<FormMilestone[]>([
    { title: "First Deliverable Draft", amount: 1500 },
    { title: "Final Ship & Launch", amount: 1500 },
  ]);

  const user = useShipyardStore((state) => state.user);
  const postJob = useShipyardStore((state) => state.postJob);

  // Load draft from localStorage on mount
  useEffect(() => {
    setMounted(true);
    const savedDraft = localStorage.getItem("shipyard-post-job-draft");
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        setCategory(draft.category || "");
        setTitle(draft.title || "");
        setDescription(draft.description || "");
        setBudgetType(draft.budgetType || "fixed");
        setBudgetMin(draft.budgetMin || 1000);
        setBudgetMax(draft.budgetMax || 3000);
        setDeadlineDays(draft.deadlineDays || 30);
        setSkills(draft.skills || []);
        setMilestones(draft.milestones || [
          { title: "First Deliverable Draft", amount: 1500 },
          { title: "Final Ship & Launch", amount: 1500 },
        ]);
        setStep(draft.step || 1);
      } catch (e) {
        console.error("Failed to parse saved draft", e);
      }
    }
  }, []);

  // Save draft to localStorage on change
  useEffect(() => {
    if (!mounted) return;
    const draft = {
      category,
      title,
      description,
      budgetType,
      budgetMin,
      budgetMax,
      deadlineDays,
      skills,
      milestones,
      step,
    };
    localStorage.setItem("shipyard-post-job-draft", JSON.stringify(draft));
  }, [category, title, description, budgetType, budgetMin, budgetMax, deadlineDays, skills, milestones, step, mounted]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-[var(--gold)] animate-spin" />
      </div>
    );
  }

  // Redirect if wrong role
  if (!user || user.currentRole !== "client") {
    router.push("/sign-in");
    return null;
  }

  const handleNext = () => setStep((s) => Math.min(s + 1, 5));
  const handlePrev = () => setStep((s) => Math.max(s - 1, 1));

  // Milestones Helpers
  const addMilestone = () => {
    setMilestones([...milestones, { title: "", amount: 500 }]);
  };

  const removeMilestone = (idx: number) => {
    setMilestones(milestones.filter((_, i) => i !== idx));
  };

  const updateMilestone = (idx: number, fields: Partial<FormMilestone>) => {
    setMilestones(
      milestones.map((m, i) => (i === idx ? { ...m, ...fields } : m))
    );
  };

  // Balance milestones to match budget
  const balanceMilestones = () => {
    const total = budgetMax;
    if (milestones.length === 0) return;
    const splitVal = Math.round(total / milestones.length);
    setMilestones(
      milestones.map((m) => ({ ...m, amount: splitVal }))
    );
  };

  const totalMilestoneBudget = milestones.reduce((sum, m) => sum + m.amount, 0);

  // Skills Helpers
  const toggleSkill = (skill: string) => {
    if (skills.includes(skill)) {
      setSkills(skills.filter((s) => s !== skill));
    } else {
      setSkills([...skills, skill]);
    }
  };

  const handleAddCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (customSkill.trim() && !skills.includes(customSkill.trim())) {
      setSkills([...skills, customSkill.trim()]);
      setCustomSkill("");
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    // Simulate API delay
    await new Promise((r) => setTimeout(r, 1500));

    const selectedCategoryObj = CATEGORIES.find((c) => c.id === category);
    const categoryLabel = selectedCategoryObj ? selectedCategoryObj.label : "Other";

    postJob(
      {
        title,
        description,
        category: categoryLabel,
        budgetRaw: budgetMax,
        budget: budgetType === "negotiable" ? "Open to proposals" : `$${budgetMin.toLocaleString()}\u2013$${budgetMax.toLocaleString()}`,
        skills,
        deadlineRaw: deadlineDays,
        deadline: `${deadlineDays} days left`,
      },
      milestones.map((m) => ({
        title: m.title,
        amountRaw: m.amount,
      }))
    );

    // Clear draft
    localStorage.removeItem("shipyard-post-job-draft");
    setPublishing(false);
    
    // Redirect to confirmation
    router.push("/client-dashboard");
  };

  const isStep1Valid = !!category;
  const isStep2Valid = title.trim().length >= 10 && description.trim().length >= 50;
  const isStep3Valid = budgetType === "negotiable" || (budgetMax >= budgetMin && totalMilestoneBudget === budgetMax);
  const isStep4Valid = skills.length >= 2;

  const getStepHeader = () => {
    switch (step) {
      case 1: return { title: "Select Voyage Class", desc: "Choose the category that best matches the digital vessel you need built." };
      case 2: return { title: "Log the Details", desc: "Write a descriptive title and log a thorough description of your ship." };
      case 3: return { title: "Bounty & Milestones", desc: "Set your budget bounty, project timeline, and split payments securely across milestones." };
      case 4: return { title: "Enlist Skills Required", desc: "Tag the technical skills required from the builder crew." };
      case 5: return { title: "Review & Chart Course", desc: "Verify your voyage manifest before publishing it to the harbor registry." };
      default: return { title: "", desc: "" };
    }
  };

  const header = getStepHeader();

  return (
    <div className="min-h-screen bg-[var(--background)] py-12 pt-24 px-6 flex justify-center items-start">
      <div className="max-w-3xl w-full bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl shadow-xl p-6 md:p-8 space-y-6">
        {/* Step Indicator */}
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[var(--gold-subtle)] border border-[var(--gold)]/30 flex items-center justify-center text-[var(--gold)]">
              <Compass className="h-4 w-4 animate-spin-slow" />
            </div>
            <div>
              <h1 className="font-heading text-lg font-bold text-white leading-none">Chart a Course</h1>
              <p className="text-xs text-[var(--text-tertiary)] mt-1">Voyage Creator Wizard</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  s === step
                    ? "w-8 bg-[var(--gold)]"
                    : s < step
                    ? "w-4 bg-[var(--teal)]"
                    : "w-2 bg-[var(--border)]"
                )}
              />
            ))}
          </div>
        </div>

        {/* Form Heading */}
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white font-heading">{header.title}</h2>
          <p className="text-xs text-[var(--text-secondary)]">{header.desc}</p>
        </div>

        {/* Wizard Steps */}
        <div className="min-h-[300px]">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3"
              >
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={cn(
                      "p-4 rounded-xl border text-left flex flex-col items-start gap-2 transition-all cursor-pointer",
                      category === cat.id
                        ? "border-[var(--gold)] bg-[var(--gold-subtle)]/30 shadow-[var(--shadow-gold)]"
                        : "border-[var(--border)] bg-white/5 hover:border-[var(--teal)]/40 hover:bg-white/10"
                    )}
                  >
                    <span className="text-2xl">{cat.icon}</span>
                    <span className="font-bold text-sm text-white">{cat.label}</span>
                    <span className="text-xs text-[var(--text-secondary)] leading-tight">{cat.desc}</span>
                  </button>
                ))}
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label htmlFor="title" className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                    Voyage Title
                  </label>
                  <input
                    id="title"
                    type="text"
                    placeholder="e.g. Next.js 15 E-commerce Rebuild with Stripe integration"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={cn(
                      "w-full px-4 py-3 rounded-lg border text-sm text-white",
                      "bg-[var(--surface)] border-[var(--border)]",
                      "focus:outline-none focus:ring-2 focus:border-[var(--ocean)]"
                    )}
                  />
                  <p className="text-[10px] text-[var(--text-tertiary)] flex justify-between">
                    <span>Be specific to attract the right builders.</span>
                    <span className={cn(title.length >= 10 ? "text-[var(--teal)]" : "text-red-400")}>
                      {title.length}/10 min chars
                    </span>
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="desc" className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                    Voyage Log & Specifications
                  </label>
                  <textarea
                    id="desc"
                    rows={8}
                    placeholder="Provide a detailed log of the task, system requirements, stack details, integrations, and expectations..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className={cn(
                      "w-full px-4 py-3 rounded-lg border text-sm text-white",
                      "bg-[var(--surface)] border-[var(--border)]",
                      "focus:outline-none focus:ring-2 focus:border-[var(--ocean)]"
                    )}
                  />
                  <p className="text-[10px] text-[var(--text-tertiary)] flex justify-between">
                    <span>Enter system files, pages, and flow instructions.</span>
                    <span className={cn(description.length >= 50 ? "text-[var(--teal)]" : "text-red-400")}>
                      {description.length}/50 min chars
                    </span>
                  </p>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                {/* Budget Type Toggle */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                    Bounty Type
                  </span>
                  <div className="flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
                    {(["fixed", "hourly", "negotiable"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setBudgetType(t)}
                        className={cn(
                          "flex-1 py-2 text-xs font-semibold rounded-md transition-all cursor-pointer capitalize",
                          budgetType === t
                            ? "bg-[var(--gold)] text-[var(--text-inverse)]"
                            : "text-[var(--text-secondary)] hover:text-white"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {budgetType !== "negotiable" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="bMin" className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                        Min Bounty ($)
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-tertiary)]" />
                        <input
                          id="bMin"
                          type="number"
                          value={budgetMin}
                          onChange={(e) => setBudgetMin(parseInt(e.target.value) || 0)}
                          className="w-full pl-9 pr-4 py-3 rounded-lg border text-sm text-white bg-[var(--surface)] border-[var(--border)] focus:outline-none focus:ring-2 focus:border-[var(--ocean)]"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="bMax" className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                        Max Bounty ($)
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-tertiary)]" />
                        <input
                          id="bMax"
                          type="number"
                          value={budgetMax}
                          onChange={(e) => setBudgetMax(parseInt(e.target.value) || 0)}
                          className="w-full pl-9 pr-4 py-3 rounded-lg border text-sm text-white bg-[var(--surface)] border-[var(--border)] focus:outline-none focus:ring-2 focus:border-[var(--ocean)]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Timeline slider */}
                <div className="space-y-2">
                  <label htmlFor="timeline" className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                    Voyage Timeline: <span className="text-[var(--gold)] font-bold">{deadlineDays} days</span>
                  </label>
                  <input
                    id="timeline"
                    type="range"
                    min="3"
                    max="90"
                    value={deadlineDays}
                    onChange={(e) => setDeadlineDays(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-[var(--border)] rounded-lg appearance-none cursor-pointer accent-[var(--gold)]"
                  />
                  <div className="flex justify-between text-[10px] text-[var(--text-tertiary)]">
                    <span>Fast Cruise (3 days)</span>
                    <span>Long Journey (90 days)</span>
                  </div>
                </div>

                {/* Milestones Splits */}
                {budgetType === "fixed" && (
                  <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                        Milestone Payment Breakdown
                      </span>
                      <button
                        type="button"
                        onClick={addMilestone}
                        className="inline-flex items-center gap-1 text-[11px] text-[var(--teal)] font-bold hover:underline"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Milestone
                      </button>
                    </div>

                    <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                      {milestones.map((m, idx) => (
                        <div key={idx} className="flex gap-2 items-center">
                          <input
                            type="text"
                            placeholder="Milestone description..."
                            value={m.title}
                            onChange={(e) => updateMilestone(idx, { title: e.target.value })}
                            className="flex-1 px-3 py-2 text-xs rounded border border-[var(--border)] bg-black/20 text-white focus:outline-none focus:ring-1 focus:ring-[var(--ocean)]"
                          />
                          <div className="relative w-28">
                            <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-tertiary)]" />
                            <input
                              type="number"
                              value={m.amount}
                              onChange={(e) => updateMilestone(idx, { amount: parseInt(e.target.value) || 0 })}
                              className="w-full pl-6 pr-2 py-2 text-xs rounded border border-[var(--border)] bg-black/20 text-white focus:outline-none focus:ring-1 focus:ring-[var(--ocean)]"
                            />
                          </div>
                          {milestones.length > 1 && (
                            <button
                              onClick={() => removeMilestone(idx)}
                              className="p-2 text-red-400 hover:text-red-300"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Balance Check */}
                    <div className="flex justify-between items-center bg-black/30 p-3 rounded-lg border border-[var(--border-subtle)]">
                      <div className="text-[11px]">
                        <span className="text-[var(--text-tertiary)] block">Total milestones split:</span>
                        <span className={cn("font-bold text-xs", totalMilestoneBudget === budgetMax ? "text-[var(--green)]" : "text-red-400")}>
                          ${totalMilestoneBudget.toLocaleString()} of ${budgetMax.toLocaleString()}
                        </span>
                      </div>
                      {totalMilestoneBudget !== budgetMax && (
                        <button
                          type="button"
                          onClick={balanceMilestones}
                          className="px-2.5 py-1 rounded bg-[var(--gold)] text-[var(--text-inverse)] text-[10px] font-bold"
                        >
                          Balance Splits
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-6"
              >
                {/* Popular skills click grid */}
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                    Popular Skills
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {PRE_DEFINED_SKILLS.map((skill) => {
                      const selected = skills.includes(skill);
                      return (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => toggleSkill(skill)}
                          className={cn(
                            "px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer",
                            selected
                              ? "bg-[var(--teal-subtle)] text-[var(--teal)] border-[var(--teal)]/40"
                              : "bg-white/5 border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--text-tertiary)]"
                          )}
                        >
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom skill add */}
                <form onSubmit={handleAddCustomSkill} className="space-y-1.5 border-t border-[var(--border-subtle)] pt-4">
                  <label htmlFor="customSkill" className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                    Custom Skill Tag
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="customSkill"
                      type="text"
                      placeholder="e.g. PyTorch, Rust, WebGL..."
                      value={customSkill}
                      onChange={(e) => setCustomSkill(e.target.value)}
                      className="flex-1 px-4 py-2.5 rounded-lg border text-sm text-white bg-[var(--surface)] border-[var(--border)] focus:outline-none focus:ring-2 focus:border-[var(--ocean)]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-lg bg-white/5 border border-[var(--border)] text-sm font-semibold hover:bg-white/10"
                    >
                      Add
                    </button>
                  </div>
                </form>

                {/* Selected skills summary */}
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                    Voyage Tag List ({skills.length})
                  </span>
                  {skills.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 p-3 bg-black/20 rounded-lg border border-[var(--border)]">
                      {skills.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-1 rounded bg-[var(--surface-elevated)] border border-[var(--border)] text-xs text-white flex items-center gap-1.5"
                        >
                          {s}
                          <button
                            type="button"
                            onClick={() => toggleSkill(s)}
                            className="text-[var(--text-tertiary)] hover:text-red-400 font-bold"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-[var(--text-tertiary)] p-3 text-center border border-dashed border-[var(--border)] rounded-lg">
                      Select at least 2 skills to catalog your voyage.
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-5"
              >
                {/* Summary Box */}
                <div className="border border-[var(--border)] bg-black/20 rounded-xl p-5 space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--teal)]">
                        {CATEGORIES.find((c) => c.id === category)?.label}
                      </span>
                      <h3 className="font-heading text-lg font-bold text-white mt-0.5">{title}</h3>
                    </div>
                    <span className="text-base font-bold text-[var(--gold)]">
                      {budgetType === "negotiable" ? "Negotiable" : `$${budgetMax.toLocaleString()}`}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] line-clamp-3 leading-relaxed border-t border-[var(--border-subtle)] pt-3">
                    {description}
                  </p>

                  <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                      Skill Manifest
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {skills.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded bg-white/5 border border-[var(--border)] text-[10px] text-[var(--text-secondary)]">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  {budgetType === "fixed" && (
                    <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">
                        Milestones List
                      </p>
                      <div className="space-y-1.5">
                        {milestones.map((m, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs">
                            <span className="text-[var(--text-secondary)]">
                              {idx + 1}. {m.title || `Milestone ${idx + 1}`}
                            </span>
                            <span className="font-semibold text-white">${m.amount.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-400">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <p>
                    Publishing this voyage records it in the harbor registry. Builders matching the skill manifest will be notified.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-6">
          <button
            type="button"
            onClick={handlePrev}
            className={cn(
              "inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg text-[var(--text-secondary)] hover:text-white cursor-pointer",
              step === 1 && "opacity-0 pointer-events-none"
            )}
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={
                (step === 1 && !isStep1Valid) ||
                (step === 2 && !isStep2Valid) ||
                (step === 3 && !isStep3Valid) ||
                (step === 4 && !isStep4Valid)
              }
              className={cn(
                "inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold rounded-lg text-[var(--text-inverse)]",
                "bg-[var(--gold)] hover:bg-[var(--gold-muted)] disabled:bg-[var(--border)] disabled:text-[var(--text-tertiary)] disabled:cursor-not-allowed",
                "transition-all cursor-pointer shadow-md hover:shadow-lg"
              )}
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className={cn(
                "inline-flex items-center gap-1.5 px-6 py-3 text-sm font-bold rounded-lg text-[var(--text-inverse)]",
                "bg-[var(--teal)] hover:bg-[var(--teal-muted)] disabled:bg-[var(--border)] disabled:cursor-not-allowed",
                "transition-all cursor-pointer shadow-[0_4px_16px_rgba(45,212,191,0.2)]"
              )}
            >
              {publishing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Registering Voyage...
                </>
              ) : (
                <>
                  <FileCheck className="h-4 w-4" />
                  Publish Voyage
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
