"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Anchor, ShieldCheck, ArrowRight, CheckCircle2 } from "lucide-react";
import { DiscordIcon } from "@/components/ui/icons";
import { useCommunityStore } from "@/lib/store";

export default function SignInPage() {
  const router = useRouter();
  const members = useCommunityStore((state) => state.members);
  const [selectedMemberId, setSelectedMemberId] = useState(members[0]?.id || "m-001");
  const [gdprConsent, setGdprConsent] = useState(true);

  const handleDiscordLogin = () => {
    if (!gdprConsent) return;
    useCommunityStore.setState({ currentMemberId: selectedMemberId });
    router.push("/profil/installningar");
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl border border-slate-800 bg-[#0c121e] p-8 shadow-2xl space-y-6"
      >
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto">
            <Anchor className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-black text-white">Logga in på Varvet</h1>
          <p className="text-xs text-slate-400">
            Anslut med ditt Discord-konto för att hantera din profil och synkronisera roller.
          </p>
        </div>

        {/* Discord Login Button */}
        <div className="space-y-4 pt-2">
          <button
            type="button"
            onClick={handleDiscordLogin}
            disabled={!gdprConsent}
            className="w-full inline-flex items-center justify-center gap-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-5 py-3 text-sm font-bold text-white shadow-xl shadow-indigo-600/25 transition-all"
          >
            <DiscordIcon className="h-5 w-5" />
            <span>Fortsätt med Discord</span>
          </button>

          {/* Persona quick-switch for pair programming / preview */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-3 space-y-1.5 text-xs">
            <span className="text-[11px] font-semibold text-slate-400">
              Välj testprofil för sessionen:
            </span>
            <select
              value={selectedMemberId}
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-white focus:outline-none"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.displayName} (@{m.discordUsername}) — {m.skills.slice(0, 2).join(", ")}
                </option>
              ))}
            </select>
          </div>

          {/* GDPR Consent Checkbox (Strict Opt-in) */}
          <label className="flex items-start gap-2.5 text-xs text-slate-400 cursor-pointer select-none pt-2">
            <input
              type="checkbox"
              checked={gdprConsent}
              onChange={(e) => setGdprConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500"
            />
            <span className="text-[11px] leading-relaxed">
              Jag samtycker till att OpenSverige sparar mina angivna profiluppgifter enligt mina valda synlighetsinställningar. Föreningens medlemsregister samkörs inte utan godkännande.
            </span>
          </label>
        </div>

        {/* Security & Firewall Assurance */}
        <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>GDPR Art. 6(1)(a) Samtycke</span>
          </span>

          <Link href="/om-integritet" className="text-emerald-400 hover:underline">
            Integritetspolicy
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
