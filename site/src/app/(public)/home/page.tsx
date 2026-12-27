"use client";

import Link from "next/link";
import { useMemo } from "react";
import { KnowledgePartnerMatcher } from "@/components/matchmaking/knowledge-partner-matcher";
import { HomeVoyage } from "@/components/voyage/home-voyage";
import { ARCHIPELAGO_HARBORS } from "@/lib/data/archipelago-harbors";
import { buildMatchProfile, computeMissionMatch } from "@/lib/matching";
import { useCommunityStore } from "@/lib/store";
import { useHasHydrated } from "@/lib/utils/use-has-hydrated";

const KIND: Record<string, string> = {
  team_search: "Söker medgrundare",
  offer: "Erbjuder kunskap",
};

function Missions() {
  const hydrated = useHasHydrated();
  const missions = useCommunityStore((s) => s.missions);
  const member = useCommunityStore((s) => s.getCurrentMember());
  const rows = useMemo(() => {
    if (!hydrated) return [];
    const profile = buildMatchProfile(member);
    return missions.slice(0, 5).map((m) => computeMissionMatch(profile, m));
  }, [hydrated, missions, member]);

  return (
    <section aria-labelledby="uppdrag" className="border-b border-[#d7d5ca] px-[var(--gut,20px)] py-16 sm:py-24">
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h2 id="uppdrag" className="scroll-mt-28 max-w-[12ch] text-[clamp(34px,4.6vw,60px)] font-bold leading-[1] tracking-[-0.045em]">
            Skepp som söker <em className="font-display font-normal italic text-[#b3381c]">händer</em>
          </h2>
          <Link
            href="/uppdrag"
            className="mt-7 inline-flex h-[52px] items-center rounded-[4px] bg-[#0f2331] px-6 text-[17px] font-bold text-white transition-colors hover:bg-[#b3381c]"
          >
            {rows.length > 0 ? "Se alla uppdrag" : "Lägg in ett uppdrag"}
          </Link>
        </div>
        {rows.length > 0 ? (
          <ul className="divide-y divide-[#d7d5ca] border-y border-[#d7d5ca]">
            {rows.map(({ mission, score }) => (
              <li key={mission.id}>
                <Link href={`/uppdrag?q=${encodeURIComponent(mission.requiredSkills[0] ?? "")}`} className="group flex items-baseline justify-between gap-6 py-5">
                  <span>
                    <span className="block text-[21px] font-bold leading-[1.25] tracking-[-0.02em] transition-colors group-hover:text-[#b3381c]">{mission.title}</span>
                    <span className="mt-1 block text-[16px] text-[#4d5c66]">
                      {KIND[mission.type] ?? "Söker hjälp"}
                      {mission.requiredSkills.length > 0 && `, ${mission.requiredSkills.slice(0, 3).join(", ")}`}
                    </span>
                  </span>
                  <span className="shrink-0 text-[16px] tabular-nums text-[#4d5c66]">{score} % match</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="max-w-[44ch] self-end text-[19px] leading-[1.5] text-[#4d5c66]">
            Anslagstavlan är tom än så länge. Sätt upp det du behöver hjälp med, eller det du kan lära ut.
          </p>
        )}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="bg-[#f6f4ed] text-[#0f2331]">
      <HomeVoyage />
      <KnowledgePartnerMatcher />
      <Missions />
      <section aria-labelledby="hamnar" className="px-[var(--gut,20px)] py-16 sm:py-24">
        <h2 id="hamnar" className="scroll-mt-28 text-[clamp(34px,4.6vw,60px)] font-bold leading-[1] tracking-[-0.045em]">
          Välj din <em className="font-display font-normal italic text-[#b3381c]">hemmahamn</em>
        </h2>
        <ul className="mt-9 grid border-t border-[#d7d5ca] sm:grid-cols-2 sm:gap-x-16">
          {ARCHIPELAGO_HARBORS.map((h) => (
            <li key={h.id} className="border-b border-[#d7d5ca]">
              <Link href={`/medlemmar?q=${encodeURIComponent(h.name)}`} className="group flex items-baseline justify-between gap-6 py-5">
                <span>
                  <span className="block font-display text-[30px] italic leading-tight transition-colors group-hover:text-[#b3381c]">{h.name}</span>
                  <span className="mt-1 block text-[16px] text-[#4d5c66]">{h.localSpecialty.slice(0, 3).join(", ")}</span>
                </span>
                <span className="shrink-0 font-mono text-[13px] text-[#4d5c66] max-sm:hidden">{h.coordinates}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
