"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useShipyardStore } from "@/lib/store";
import { cn } from "@/lib/utils/cn";
import { Loader2, CreditCard, Shield, Landmark, ArrowRight, ExternalLink } from "lucide-react";

export default function StripeSandboxPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const user = useShipyardStore((state) => state.user);
  const connectStripe = useShipyardStore((state) => state.connectStripe);
  const setKycStatus = useShipyardStore((state) => state.setKycStatus);

  if (!user) {
    return null;
  }

  const handleLink = () => {
    setLoading(true);
    setTimeout(() => {
      connectStripe();
      setKycStatus("verified");
      setLoading(false);
      router.push("/builder-dashboard");
    }, 2000);
  };

  return (
    <div className="space-y-6 max-w-md mx-auto">
      {/* Stripe Identity Logo */}
      <div className="flex flex-col items-center gap-2">
        <div className="bg-[#635BFF] w-12 h-12 rounded-xl flex items-center justify-center shadow-lg shadow-[#635BFF]/30">
          <CreditCard className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight mt-1 font-heading">
          stripe <span className="text-[#635BFF] font-sans text-sm font-semibold border border-[#635BFF]/30 px-2 py-0.5 rounded-full ml-1 bg-[#635BFF]/10">Express</span>
        </h1>
        <p className="text-xs text-[var(--text-secondary)] text-center max-w-sm mt-1">
          Helios Apps AB uses Stripe to send secure payouts. Link a debit card or bank account to receive contract funds.
        </p>
      </div>

      {/* Stripe Form Container */}
      <div className="bg-[var(--surface)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 p-2 bg-[#635BFF]/10 text-[#7971FF] text-[11px] font-bold uppercase tracking-wider rounded border border-[#635BFF]/20">
          <Shield className="h-4 w-4" />
          <span>Stripe Sandbox Mode</span>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Payout Account</span>
            <div className="flex gap-2 items-center bg-black/25 p-3 rounded-lg border border-[var(--border)] text-xs text-white">
              <Landmark className="h-4 w-4 text-[var(--text-tertiary)]" />
              <span>Simulated Bank Account (Sweden)</span>
              <span className="text-[10px] text-[var(--green)] bg-emerald-500/10 px-2 py-0.5 border border-emerald-500/20 rounded ml-auto">Pre-filled</span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]">Legal Representative</span>
            <div className="bg-black/25 p-3 rounded-lg border border-[var(--border)] text-xs text-[var(--text-secondary)] space-y-1.5">
              <div className="flex justify-between">
                <span>Name:</span>
                <span className="text-white font-medium">{user.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Email:</span>
                <span className="text-white font-medium">{user.email}</span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleLink}
          disabled={loading}
          className={cn(
            "w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-bold text-white transition-all cursor-pointer",
            "bg-[#635BFF] hover:bg-[#5249F5] shadow-lg shadow-[#635BFF]/25 disabled:bg-[var(--border)] disabled:cursor-not-allowed"
          )}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Authorizing Account...
            </>
          ) : (
            <>
              Authorize & Return to Shipyard
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      <p className="text-[10px] text-center text-[var(--text-tertiary)]">
        By clicking authorize, you agree to Stripe&apos;s Service Agreement and return back to the active session.
      </p>
    </div>
  );
}
