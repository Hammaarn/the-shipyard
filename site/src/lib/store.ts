"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Types ────────────────────────────────────────────────────────────────────

export type UserRole = "client" | "builder" | "admin";
export type KycStatus = "none" | "pending" | "verified" | "rejected";
export type JobStatus = "open" | "in_progress" | "completed" | "cancelled" | "expired";
export type ApplicationStatus = "pending" | "shortlisted" | "accepted" | "rejected" | "withdrawn";
export type MilestoneStatus = "pending" | "submitted" | "approved";
export type ScanTier = "quick" | "deep" | "pass";
export type ScanStatus = "none" | "running" | "completed";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole | "both";
  currentRole: UserRole;
  kycStatus: KycStatus;
  stripeConnected: boolean;
  skills: string[];
}

export interface Milestone {
  id: string;
  title: string;
  amountRaw: number;
  status: MilestoneStatus;
  deliveryNotes?: string;
  deliveryFiles?: string[];
}

export interface PirateFinding {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  pirateName: string;
  voiceQuote: string;
  filePath: string;
  impact: string;
  fix: string;
}

export interface ScanReport {
  id: string;
  jobId: string;
  tier: ScanTier;
  status: ScanStatus;
  overallGrade?: "A" | "A-" | "B+" | "B" | "B-" | "C+" | "C" | "D" | "F";
  date: string;
  findings: PirateFinding[];
  scores: {
    [pirateName: string]: string; // grade letter
  };
}

export interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  budgetRaw: number;
  budget: string;
  skills: string[];
  deadlineRaw: number; // days remaining
  deadline: string;
  postedAgo: string;
  postedTimestamp: number;
  status: JobStatus;
  clientName: string;
  clientId: string;
  hiredBuilderId?: string;
  acceptedApplicationId?: string;
  milestones: Milestone[];
  scan?: ScanReport;
}

export interface Application {
  id: string;
  jobId: string;
  builderId: string;
  builderName: string;
  builderAvatar?: string;
  builderSkills: string[];
  coverLetter: string;
  proposedPrice: number; // USD
  proposedTimeline: string;
  status: ApplicationStatus;
  createdAgo: string;
}

export interface KycDraft {
  entityType: "individual" | "sole_trader" | "company";
  firstName: string;
  lastName: string;
  dob: string;
  taxId: string;
  addressStreet: string;
  addressCity: string;
  addressPostal: string;
  addressCountry: string;
  documentUploaded: boolean;
}

// ─── Initial Mock Data ────────────────────────────────────────────────────────

const INITIAL_JOBS: Job[] = [
  {
    id: "j01",
    title: "B2B SaaS Dashboard for Fleet Management",
    description: "Looking for an expert to rebuild our legacy fleet management dashboard. Needs real-time tracking graphs, map integration, and CSV reports. Must be clean React & TypeScript code.",
    category: "Web App",
    budgetRaw: 4800,
    budget: "$4,800",
    skills: ["React", "TypeScript", "Recharts", "REST API"],
    deadlineRaw: 21,
    deadline: "21 days left",
    postedAgo: "2h ago",
    postedTimestamp: Date.now() - 2 * 60 * 60 * 1000,
    status: "open",
    clientName: "Andersson Logistik AB",
    clientId: "c01",
    milestones: [
      { id: "m01-1", title: "API Integration & Map Views", amountRaw: 2400, status: "pending" },
      { id: "m01-2", title: "Interactive Dashboards & CSV Export", amountRaw: 2400, status: "pending" }
    ]
  },
  {
    id: "j02",
    title: "iOS + Android Fitness Tracker with AI Coach",
    description: "Build a cross-platform mobile application that connects via Bluetooth to standard heart rate monitors, tracks workout routines, and utilizes GPT-4 to provide voice-guided coaching comments based on user performance.",
    category: "Mobile App",
    budgetRaw: 9500,
    budget: "$9,500",
    skills: ["React Native", "Expo", "OpenAI", "Supabase"],
    deadlineRaw: 45,
    deadline: "45 days left",
    postedAgo: "5h ago",
    postedTimestamp: Date.now() - 5 * 60 * 60 * 1000,
    status: "open",
    clientName: "Lars Johansson",
    clientId: "c02",
    milestones: [
      { id: "m02-1", title: "Bluetooth & Local Tracking Engine", amountRaw: 4000, status: "pending" },
      { id: "m02-2", title: "AI OpenAI Integration & Sync to Supabase", amountRaw: 5500, status: "pending" }
    ]
  },
  {
    id: "j03",
    title: "Product Launch Landing Page — Skincare Brand",
    description: "High-end product showcase page for our new organic skincare oil. Needs beautiful scroll interactions, premium typography, and an email newsletter form connected to Mailchimp.",
    category: "Landing Page",
    budgetRaw: 1200,
    budget: "$1,200",
    skills: ["Next.js", "Tailwind CSS", "Framer Motion", "Figma"],
    deadlineRaw: 7,
    deadline: "7 days left",
    postedAgo: "1d ago",
    postedTimestamp: Date.now() - 24 * 60 * 60 * 1000,
    status: "open",
    clientName: "NaturSkön Sweden",
    clientId: "c03",
    milestones: [
      { id: "m03-1", title: "Visual Layout & Animations", amountRaw: 600, status: "pending" },
      { id: "m03-2", title: "Form Integration & Mobile Optimization", amountRaw: 600, status: "pending" }
    ]
  },
  {
    id: "j04",
    title: "Headless Shopify Store with Custom Filtering",
    description: "Build a headless e-commerce store connected to Shopify. Needs ultra-fast load times, faceted search with Algolia, and custom cart drawers.",
    category: "E-commerce",
    budgetRaw: 6200,
    budget: "$6,200",
    skills: ["Next.js", "Shopify API", "Algolia", "Stripe"],
    deadlineRaw: 30,
    deadline: "30 days left",
    postedAgo: "3h ago",
    postedTimestamp: Date.now() - 3 * 60 * 60 * 1000,
    status: "open",
    clientName: "Svea Mode AB",
    clientId: "c04",
    milestones: [
      { id: "m04-1", title: "Shopify Sync & Basic Storefront", amountRaw: 3000, status: "pending" },
      { id: "m04-2", title: "Algolia Search & Checkout Integration", amountRaw: 3200, status: "pending" }
    ]
  }
];

const INITIAL_APPLICATIONS: Application[] = [
  {
    id: "a01",
    jobId: "j01",
    builderId: "b02",
    builderName: "Linus Carlsson",
    builderAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=120&h=120&q=80",
    builderSkills: ["React", "TypeScript", "D3.js", "Tailwind CSS"],
    coverLetter: "Hej! I've built dashboard solutions for logistics teams in Sweden. I write strict, well-documented React code. I can get this fleet dashboard set up in 2 weeks easily.",
    proposedPrice: 4500,
    proposedTimeline: "14 days",
    status: "pending",
    createdAgo: "1h ago"
  },
  {
    id: "a02",
    jobId: "j01",
    builderId: "b03",
    builderName: "Sofie Bergqvist",
    builderAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80",
    builderSkills: ["React", "TypeScript", "Recharts", "Node.js"],
    coverLetter: "This dashboard fits my exact skill set. I recently finished a dashboard for a warehousing company. Happy to share designs and review your specifications.",
    proposedPrice: 4800,
    proposedTimeline: "20 days",
    status: "pending",
    createdAgo: "30m ago"
  }
];

const DEFAULT_KYC_DRAFT: KycDraft = {
  entityType: "individual",
  firstName: "",
  lastName: "",
  dob: "",
  taxId: "",
  addressStreet: "",
  addressCity: "",
  addressPostal: "",
  addressCountry: "SE",
  documentUploaded: false
};

// ─── Store State & Actions ────────────────────────────────────────────────────

interface ShipyardState {
  user: User | null;
  jobs: Job[];
  applications: Application[];
  kycDraft: KycDraft;
  
  // Actions
  signUp: (email: string, name: string, role: UserRole | "both") => void;
  signIn: (email: string, role: UserRole) => void;
  signOut: () => void;
  switchRole: () => void;
  setKycStatus: (status: KycStatus) => void;
  saveKycDraft: (draft: Partial<KycDraft>) => void;
  connectStripe: () => void;
  
  postJob: (job: Omit<Job, "id" | "clientId" | "clientName" | "postedAgo" | "postedTimestamp" | "status" | "milestones">, milestones: Omit<Milestone, "id" | "status">[]) => void;
  applyToJob: (application: Omit<Application, "id" | "builderId" | "builderName" | "builderAvatar" | "builderSkills" | "status" | "createdAgo">) => void;
  shortlistApplication: (appId: string) => void;
  rejectApplication: (appId: string) => void;
  acceptApplication: (appId: string) => void;
  
  submitMilestone: (jobId: string, milestoneId: string, notes: string, files: string[]) => void;
  approveMilestone: (jobId: string, milestoneId: string) => void;
  
  purchaseScan: (jobId: string, tier: ScanTier) => string; // Returns scanId
  runScanSimulation: (jobId: string, scanId: string, callback: () => void) => void;
}

export const useShipyardStore = create<ShipyardState>()(
  persist(
    (set, get) => ({
      user: null,
      jobs: INITIAL_JOBS,
      applications: INITIAL_APPLICATIONS,
      kycDraft: DEFAULT_KYC_DRAFT,

      signUp: (email, name, role) => {
        const currentRole = role === "both" ? "client" : role;
        set({
          user: {
            id: `u-${Math.random().toString(36).substr(2, 9)}`,
            email,
            name,
            role,
            currentRole,
            kycStatus: "none",
            stripeConnected: false,
            skills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Supabase"]
          }
        });
      },

      signIn: (email, role) => {
        set({
          user: {
            id: `u-${Math.random().toString(36).substr(2, 9)}`,
            email,
            name: email.split("@")[0].charAt(0).toUpperCase() + email.split("@")[0].slice(1),
            role: "both",
            currentRole: role,
            kycStatus: "verified",
            stripeConnected: true,
            skills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Supabase"]
          }
        });
      },

      signOut: () => {
        set({ user: null, kycDraft: DEFAULT_KYC_DRAFT });
      },

      switchRole: () => {
        const u = get().user;
        if (!u) return;
        set({
          user: {
            ...u,
            currentRole: u.currentRole === "client" ? "builder" : "client"
          }
        });
      },

      setKycStatus: (status) => {
        const u = get().user;
        if (!u) return;
        set({ user: { ...u, kycStatus: status } });
      },

      saveKycDraft: (draft) => {
        set((state) => ({
          kycDraft: { ...state.kycDraft, ...draft }
        }));
      },

      connectStripe: () => {
        const u = get().user;
        if (!u) return;
        set({ user: { ...u, stripeConnected: true } });
      },

      postJob: (jobData, milestoneData) => {
        const u = get().user;
        if (!u) return;
        const newJobId = `j-${Math.random().toString(36).substr(2, 9)}`;
        const newJob: Job = {
          ...jobData,
          id: newJobId,
          clientId: u.id,
          clientName: u.name,
          postedAgo: "Just now",
          postedTimestamp: Date.now(),
          status: "open",
          milestones: milestoneData.map((m, idx) => ({
            id: `m-${newJobId}-${idx}`,
            title: m.title,
            amountRaw: m.amountRaw,
            status: "pending"
          }))
        };

        set((state) => ({
          jobs: [newJob, ...state.jobs]
        }));
      },

      applyToJob: (appData) => {
        const u = get().user;
        if (!u) return;
        const newApp: Application = {
          ...appData,
          id: `a-${Math.random().toString(36).substr(2, 9)}`,
          builderId: u.id,
          builderName: u.name,
          builderAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&h=120&q=80",
          builderSkills: u.skills,
          status: "pending",
          createdAgo: "Just now"
        };

        set((state) => ({
          applications: [newApp, ...state.applications]
        }));
      },

      shortlistApplication: (appId) => {
        set((state) => ({
          applications: state.applications.map((a) =>
            a.id === appId ? { ...a, status: "shortlisted" } : a
          )
        }));
      },

      rejectApplication: (appId) => {
        set((state) => ({
          applications: state.applications.map((a) =>
            a.id === appId ? { ...a, status: "rejected" } : a
          )
        }));
      },

      acceptApplication: (appId) => {
        const app = get().applications.find((a) => a.id === appId);
        if (!app) return;

        set((state) => ({
          // Set accepted app status
          applications: state.applications.map((a) => {
            if (a.id === appId) return { ...a, status: "accepted" };
            if (a.jobId === app.jobId && a.id !== appId) return { ...a, status: "rejected" };
            return a;
          }),
          // Update job to in_progress and assign builder
          jobs: state.jobs.map((j) =>
            j.id === app.jobId
              ? {
                  ...j,
                  status: "in_progress",
                  hiredBuilderId: app.builderId,
                  acceptedApplicationId: appId,
                  budgetRaw: app.proposedPrice,
                  budget: `$${app.proposedPrice.toLocaleString()}`,
                  // Scale milestones to the accepted price split (simulated 50/50 for now)
                  milestones: j.milestones.map((m) => ({
                    ...m,
                    amountRaw: Math.round(app.proposedPrice / j.milestones.length)
                  }))
                }
              : j
          )
        }));
      },

      submitMilestone: (jobId, milestoneId, notes, files) => {
        set((state) => ({
          jobs: state.jobs.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  milestones: j.milestones.map((m) =>
                    m.id === milestoneId
                      ? { ...m, status: "submitted", deliveryNotes: notes, deliveryFiles: files }
                      : m
                  )
                }
              : j
          )
        }));
      },

      approveMilestone: (jobId, milestoneId) => {
        set((state) => {
          const updatedJobs = state.jobs.map((j) => {
            if (j.id !== jobId) return j;

            const updatedMilestones = j.milestones.map((m) =>
              m.id === milestoneId ? { ...m, status: "approved" as MilestoneStatus } : m
            );

            // Check if all milestones are approved. If so, move job to completed.
            const allApproved = updatedMilestones.every((m) => m.status === "approved");

            return {
              ...j,
              milestones: updatedMilestones,
              status: allApproved ? ("completed" as JobStatus) : j.status
            };
          });

          return { jobs: updatedJobs };
        });
      },

      purchaseScan: (jobId, tier) => {
        const scanId = `s-${Math.random().toString(36).substr(2, 9)}`;
        const dateString = new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit"
        });

        // Setup mock findings
        const mockFindings: PirateFinding[] = [];
        const scores: { [pirateName: string]: string } = {};

        if (tier === "quick" || tier === "deep" || tier === "pass") {
          scores["Blackbeard"] = "B+";
          mockFindings.push({
            id: `f-${Math.random().toString(36).substr(2, 5)}`,
            severity: "critical",
            title: "SQL Injection Risk in User Queries",
            pirateName: "Blackbeard",
            voiceQuote: "This query takes user input straight to the database. I've plundered ships with less open doors than this.",
            filePath: "src/api/users.ts:47",
            impact: "Permits external actors to run arbitrary database commands, reading or purging sensitive customer data.",
            fix: "Switch to parametrized queries utilizing prepared statements rather than raw string concatenation."
          });

          scores["Anne Bonny"] = "A-";
          mockFindings.push({
            id: `f-${Math.random().toString(36).substr(2, 5)}`,
            severity: "warning",
            title: "Tight Coupling in Data Services",
            pirateName: "Anne Bonny",
            voiceQuote: "A well-built ship survives any storm, but this controller relies on three database layers directly. One leak drags down the crew.",
            filePath: "src/lib/services/fleet.ts:114",
            impact: "Violates separation of concerns, complicating refactors and testing procedures.",
            fix: "Abstract direct db operations into a repository model layer."
          });
        }

        if (tier === "deep" || tier === "pass") {
          scores["Calico Jack"] = "C";
          mockFindings.push({
            id: `f-${Math.random().toString(36).substr(2, 5)}`,
            severity: "warning",
            title: "Massive Canvas WebGL Redraw Overhead",
            pirateName: "Calico Jack",
            voiceQuote: "Speed wins battles. Always. Redrawing this layout every frame is like dragging a barnacle-covered anchor behind your hull.",
            filePath: "src/components/ui/ocean-scene.tsx:189",
            impact: "Unnecessary layout recalculations drag frame rate down below 30FPS on mobile browsers.",
            fix: "Cache layout bounds and utilize throttle event hooks for mouse coordinates."
          });

          scores["Grace O'Malley"] = "B";
          mockFindings.push({
            id: `f-${Math.random().toString(36).substr(2, 5)}`,
            severity: "info",
            title: "Interactive Elements Missing High-Contrast Ring",
            pirateName: "Grace O'Malley",
            voiceQuote: "No crew member left behind. If a sailor can't see the helm controls in the fog, the voyage is doomed.",
            filePath: "src/components/ui/button.tsx:12",
            impact: "Fails WCAG 2.1 AA keyboard navigation accessibility benchmarks.",
            fix: "Apply a minimum 3px focus-visible ring utilizing the CSS custom variable variables."
          });

          scores["Henry Morgan"] = "A";
          scores["Mary Read"] = "B-";

          mockFindings.push({
            id: `f-${Math.random().toString(36).substr(2, 5)}`,
            severity: "critical",
            title: "GDPR Consent Log Absence",
            pirateName: "Mary Read",
            voiceQuote: "Know the rules before you break them. Collecting sailor coordinates without a registry record violates the royal charter.",
            filePath: "src/app/sign-up/page.tsx:84",
            impact: "Absence of audit trail for Terms of Service acceptance triggers Swedish legal exposure.",
            fix: "Ensure user_consents table is written to during authentication callback."
          });
        }

        if (tier === "pass") {
          scores["Bartholomew Roberts"] = "B";
        }

        const report: ScanReport = {
          id: scanId,
          jobId,
          tier,
          status: "none",
          date: dateString,
          overallGrade: tier === "pass" ? "B" : tier === "deep" ? "B-" : "A-",
          findings: mockFindings,
          scores
        };

        set((state) => ({
          jobs: state.jobs.map((j) =>
            j.id === jobId ? { ...j, scan: report } : j
          )
        }));

        return scanId;
      },

      runScanSimulation: (jobId, scanId, callback) => {
        // Set scan status to running
        set((state) => ({
          jobs: state.jobs.map((j) =>
            j.id === jobId && j.scan?.id === scanId
              ? { ...j, scan: { ...j.scan, status: "running" } }
              : j
          )
        }));

        // Simulate 4 seconds scanning time
        setTimeout(() => {
          set((state) => ({
            jobs: state.jobs.map((j) =>
              j.id === jobId && j.scan?.id === scanId
                ? { ...j, scan: { ...j.scan, status: "completed" } }
                : j
            )
          }));
          callback();
        }, 4000);
      }
    }),
    {
      name: "shipyard-persistent-mock-store",
      // Only run client-side to prevent Next.js hydration issues
      skipHydration: true
    }
  )
);
