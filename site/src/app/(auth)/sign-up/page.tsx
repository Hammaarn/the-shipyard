"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";
import { useShipyardStore } from "@/lib/store";
import {
  Mail,
  Lock,
  User,
  Shield,
  ArrowRight,
  Eye,
  EyeOff,
  Anchor,
} from "lucide-react";

// ─── Role Card ────────────────────────────────────────────────────────────────

type Role = "builder" | "client" | "both";

interface RoleCardProps {
  value: Role;
  label: string;
  description: string;
  selected: boolean;
  onSelect: (v: Role) => void;
}

function RoleCard({ value, label, description, selected, onSelect }: RoleCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={cn(
        "w-full text-left px-5 py-4 rounded-xl border-2 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        selected
          ? "border-[var(--ocean)] bg-[var(--teal-subtle)] shadow-[var(--shadow-ocean)]"
          : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--teal)] hover:bg-[var(--teal-subtle)]"
      )}
      style={{ focusRingColor: "var(--border-focus)" } as React.CSSProperties}
      aria-pressed={selected}
    >
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "font-semibold text-sm transition-colors",
            selected ? "text-[var(--ocean-deep)]" : "text-[var(--text-primary)]"
          )}
          style={{ fontFamily: "var(--font-heading)" }}
        >
          {label}
        </span>
        {/* Radio indicator */}
        <span
          className={cn(
            "w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all",
            selected
              ? "border-[var(--ocean)] bg-[var(--ocean)]"
              : "border-[var(--border)]"
          )}
        >
          {selected && (
            <span className="w-1.5 h-1.5 rounded-full bg-white block" />
          )}
        </span>
      </div>
      <p className="mt-1 text-xs text-[var(--text-secondary)]">{description}</p>
    </button>
  );
}

// ─── Password Strength ────────────────────────────────────────────────────────

function passwordStrength(pw: string): { level: number; label: string } {
  if (!pw) return { level: 0, label: "" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { level: 1, label: "Weak" };
  if (score <= 2) return { level: 2, label: "Fair" };
  if (score <= 3) return { level: 3, label: "Good" };
  return { level: 4, label: "Strong" };
}

const strengthColors: Record<number, string> = {
  1: "var(--red)",
  2: "var(--amber)",
  3: "var(--ocean)",
  4: "var(--green)",
};

// ─── Country list (abbreviated) ───────────────────────────────────────────────

const COUNTRIES = [
  "Sweden", "Norway", "Denmark", "Finland",
  "United Kingdom", "United States", "Canada", "Australia",
  "Germany", "France", "Netherlands", "Spain", "Italy",
  "Poland", "Portugal", "Belgium", "Switzerland", "Austria",
  "Japan", "Singapore", "India", "Brazil", "Other",
];

// ─── Animation variants ───────────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] as const } },
} as const;

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SignUpPage() {
  const router = useRouter();
  const signUp = useShipyardStore((state) => state.signUp);
  
  const [role, setRole] = useState<Role | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [country, setCountry] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const strength = passwordStrength(password);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!role || !agreed || !email) return;
    signUp(email, displayName || email.split("@")[0], role);
    
    // Redirect based on role
    if (role === "builder") {
      router.push("/builder-dashboard");
    } else {
      router.push("/client-dashboard");
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Brand mark */}
      <motion.div variants={itemVariants} className="flex flex-col items-center gap-2">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: "var(--teal)", boxShadow: "var(--shadow-ocean)" }}
        >
          <Anchor size={20} color="white" strokeWidth={2.5} />
        </div>
        <h1
          className="text-2xl font-bold text-[var(--text-primary)] tracking-tight"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Join the Shipyard
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Build your crew. Find your next voyage.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Role selection */}
        <motion.fieldset variants={itemVariants} className="space-y-2">
          <legend
            className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] mb-3"
          >
            I am here to
          </legend>
          <div className="space-y-2">
            <RoleCard
              value="builder"
              label="Find Work"
              description="Browse projects and offer your skills as a builder."
              selected={role === "builder"}
              onSelect={setRole}
            />
            <RoleCard
              value="client"
              label="Post Jobs"
              description="Hire skilled builders for your projects and products."
              selected={role === "client"}
              onSelect={setRole}
            />
            <RoleCard
              value="both"
              label="Both"
              description="Switch between hiring and offering work freely."
              selected={role === "both"}
              onSelect={setRole}
            />
          </div>
        </motion.fieldset>

        {/* Display Name */}
        <motion.div variants={itemVariants} className="space-y-1.5">
          <label
            htmlFor="displayName"
            className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]"
          >
            Display Name
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-[var(--text-tertiary)]">
              <User size={16} />
            </span>
            <input
              id="displayName"
              type="text"
              autoComplete="name"
              placeholder="Captain Eriksson"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className={cn(
                "w-full pl-9 pr-4 py-3 rounded-lg border text-sm text-[var(--text-primary)]",
                "bg-[var(--surface)] border-[var(--border)]",
                "placeholder:text-[var(--text-tertiary)]",
                "focus:outline-none focus:ring-2 focus:border-[var(--ocean)]",
                "transition-colors duration-150"
              )}
              style={{ "--tw-ring-color": "var(--border-focus)" } as React.CSSProperties}
            />
          </div>
        </motion.div>

        {/* Email */}
        <motion.div variants={itemVariants} className="space-y-1.5">
          <label
            htmlFor="email"
            className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]"
          >
            Email
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-[var(--text-tertiary)]">
              <Mail size={16} />
            </span>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@shipyard.dev"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={cn(
                "w-full pl-9 pr-4 py-3 rounded-lg border text-sm text-[var(--text-primary)]",
                "bg-[var(--surface)] border-[var(--border)]",
                "placeholder:text-[var(--text-tertiary)]",
                "focus:outline-none focus:ring-2 focus:border-[var(--ocean)]",
                "transition-colors duration-150"
              )}
              style={{ "--tw-ring-color": "var(--border-focus)" } as React.CSSProperties}
            />
          </div>
        </motion.div>

        {/* Password */}
        <motion.div variants={itemVariants} className="space-y-1.5">
          <label
            htmlFor="password"
            className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]"
          >
            Password
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-[var(--text-tertiary)]">
              <Lock size={16} />
            </span>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={cn(
                "w-full pl-9 pr-10 py-3 rounded-lg border text-sm text-[var(--text-primary)]",
                "bg-[var(--surface)] border-[var(--border)]",
                "placeholder:text-[var(--text-tertiary)]",
                "focus:outline-none focus:ring-2 focus:border-[var(--ocean)]",
                "transition-colors duration-150"
              )}
              style={{ "--tw-ring-color": "var(--border-focus)" } as React.CSSProperties}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-3 flex items-center text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {/* Strength bar */}
          {password.length > 0 && (
            <div className="space-y-1 pt-1">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((segment) => (
                  <div
                    key={segment}
                    className="h-1 flex-1 rounded-full transition-all duration-300"
                    style={{
                      background:
                        segment <= strength.level
                          ? strengthColors[strength.level]
                          : "var(--border-subtle)",
                    }}
                  />
                ))}
              </div>
              <p
                className="text-xs transition-colors"
                style={{
                  color: strength.level > 0 ? strengthColors[strength.level] : "var(--text-tertiary)",
                }}
              >
                {strength.label}
              </p>
            </div>
          )}
        </motion.div>

        {/* Country */}
        <motion.div variants={itemVariants} className="space-y-1.5">
          <label
            htmlFor="country"
            className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]"
          >
            Country
          </label>
          <select
            id="country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className={cn(
              "w-full px-4 py-3 rounded-lg border text-sm",
              "bg-[var(--surface)] border-[var(--border)]",
              "focus:outline-none focus:ring-2 focus:border-[var(--ocean)]",
              "transition-colors duration-150 cursor-pointer",
              country ? "text-[var(--text-primary)]" : "text-[var(--text-tertiary)]"
            )}
            style={{ "--tw-ring-color": "var(--border-focus)" } as React.CSSProperties}
          >
            <option value="" disabled>Select your country</option>
            {COUNTRIES.map((c) => (
              <option key={c} value={c} className="text-[var(--text-primary)]">
                {c}
              </option>
            ))}
          </select>
        </motion.div>

        {/* Terms */}
        <motion.div variants={itemVariants} className="flex items-start gap-3">
          <button
            type="button"
            role="checkbox"
            aria-checked={agreed}
            onClick={() => setAgreed((v) => !v)}
            className={cn(
              "mt-0.5 w-4 h-4 rounded flex-shrink-0 border-2 flex items-center justify-center transition-all focus:outline-none focus-visible:ring-2",
              agreed
                ? "bg-[var(--ocean)] border-[var(--ocean)]"
                : "border-[var(--border)] bg-[var(--surface)]"
            )}
          >
            {agreed && (
              <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                <path
                  d="M1 3.5L3.8 6.5L9 1"
                  stroke="white"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
          <p className="text-sm text-[var(--text-secondary)]">
            I agree to the{" "}
            <Link
              href="/terms"
              className="text-[var(--ocean)] hover:text-[var(--teal-muted)] underline underline-offset-2 transition-colors"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              className="text-[var(--ocean)] hover:text-[var(--teal-muted)] underline underline-offset-2 transition-colors"
            >
              Privacy Policy
            </Link>
          </p>
        </motion.div>

        {/* CTA */}
        <motion.button
          variants={itemVariants}
          type="submit"
          className={cn(
            "w-full flex items-center justify-center gap-2",
            "py-3.5 px-6 rounded-xl font-semibold text-sm",
            "transition-all duration-200 focus:outline-none focus-visible:ring-2",
            agreed && role
              ? "bg-[var(--gold)] text-[var(--text-on-gold)] hover:bg-[var(--gold-muted)] shadow-[var(--shadow-gold)] hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
              : "bg-[var(--border-subtle)] text-[var(--text-tertiary)] cursor-not-allowed"
          )}
          disabled={!agreed || !role}
          whileTap={{ scale: 0.98 }}
        >
          Create Account
          <ArrowRight size={16} />
        </motion.button>
      </form>

      {/* Trust signals */}
      <motion.div
        variants={itemVariants}
        className="flex items-center justify-center gap-6 pt-1"
      >
        <TrustBadge icon={<Shield size={12} />} label="Your data is encrypted" />
        <TrustBadge icon={<Shield size={12} />} label="We never share your info" />
      </motion.div>

      {/* Sign in link */}
      <motion.p
        variants={itemVariants}
        className="text-center text-sm text-[var(--text-secondary)]"
      >
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="text-[var(--ocean)] font-semibold hover:text-[var(--teal-muted)] transition-colors"
        >
          Sign in
        </Link>
      </motion.p>
    </motion.div>
  );
}

function TrustBadge({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
      <span className="text-[var(--green)]">{icon}</span>
      {label}
    </span>
  );
}
