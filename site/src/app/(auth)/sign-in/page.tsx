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
  ArrowRight,
  Eye,
  EyeOff,
  Anchor,
} from "lucide-react";

// ─── Animation variants ───────────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] as const } },
} as const;

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SignInPage() {
  const router = useRouter();
  const signIn = useShipyardStore((state) => state.signIn);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"client" | "builder">("client");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    signIn(email, role);
    
    if (role === "builder") {
      router.push("/builder-dashboard");
    } else {
      router.push("/client-dashboard");
    }
  };

  const isReady = email.length > 0 && password.length > 0;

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
          Welcome Back, Captain
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Your crew is waiting. Sign in to continue.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Role Toggle Selector */}
        <motion.div variants={itemVariants} className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            Log In As
          </label>
          <div className="flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
            <button
              type="button"
              onClick={() => setRole("client")}
              className={cn(
                "flex-1 py-2 text-xs font-semibold rounded-md transition-all cursor-pointer",
                role === "client"
                  ? "bg-[var(--gold)] text-[var(--text-inverse)] shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              Captain (Client)
            </button>
            <button
              type="button"
              onClick={() => setRole("builder")}
              className={cn(
                "flex-1 py-2 text-xs font-semibold rounded-md transition-all cursor-pointer",
                role === "builder"
                  ? "bg-[var(--gold)] text-[var(--text-inverse)] shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              Crew (Builder)
            </button>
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
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs text-[var(--ocean)] hover:text-[var(--teal-muted)] transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-[var(--text-tertiary)]">
              <Lock size={16} />
            </span>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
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
        </motion.div>

        {/* CTA */}
        <motion.button
          variants={itemVariants}
          type="submit"
          className={cn(
            "w-full flex items-center justify-center gap-2 mt-2",
            "py-3.5 px-6 rounded-xl font-semibold text-sm",
            "transition-all duration-200 focus:outline-none focus-visible:ring-2",
            isReady
              ? "bg-[var(--gold)] text-[var(--text-on-gold)] hover:bg-[var(--gold-muted)] shadow-[var(--shadow-gold)] hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
              : "bg-[var(--border-subtle)] text-[var(--text-tertiary)] cursor-not-allowed"
          )}
          disabled={!isReady}
          whileTap={{ scale: 0.98 }}
        >
          Sign In
          <ArrowRight size={16} />
        </motion.button>
      </form>

      {/* Divider */}
      <motion.div
        variants={itemVariants}
        className="relative flex items-center gap-3"
      >
        <div className="flex-1 h-px bg-[var(--border-subtle)]" />
        <span className="text-xs text-[var(--text-tertiary)] flex-shrink-0">or</span>
        <div className="flex-1 h-px bg-[var(--border-subtle)]" />
      </motion.div>

      {/* Sign up link */}
      <motion.p
        variants={itemVariants}
        className="text-center text-sm text-[var(--text-secondary)]"
      >
        New here?{" "}
        <Link
          href="/sign-up"
          className="text-[var(--ocean)] font-semibold hover:text-[var(--teal-muted)] transition-colors"
        >
          Create an account
        </Link>
      </motion.p>
    </motion.div>
  );
}
