import Link from "next/link";
import { Anchor, ShieldCheck, Heart, MessageSquare, Terminal } from "lucide-react";
import { GithubIcon } from "@/components/ui/icons";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-slate-800/80 bg-[#05080e] text-slate-400 text-xs">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Metaphor */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2 text-white font-bold text-sm">
              <Anchor className="h-4 w-4 text-emerald-400" />
              <span>The Shipyard / OpenSverige</span>
            </div>
            <p className="max-w-md text-slate-400 leading-relaxed">
              Ett gemensamt skeppsvarv för svenska utvecklare och AI-byggare.
              Matcha komplementär expertis, dela erfarenheter och sätt segel när
              ert projekt är redo för öppet vatten.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a
                href="https://discord.gg/opensverige"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
              >
                <MessageSquare className="h-4 w-4 text-indigo-400" />
                <span>Discord</span>
              </a>
              <a
                href="https://github.com/opensverige"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
              >
                <GithubIcon className="h-4 w-4 text-slate-200" />
                <span>GitHub</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2">
            <p className="font-semibold text-white uppercase tracking-wider text-[11px]">
              Varvet
            </p>
            <ul className="space-y-1.5">
              <li>
                <Link href="/home" className="hover:text-emerald-400 transition-colors">
                  Torrdockan (Taktisk översikt)
                </Link>
              </li>
              <li>
                <Link href="/medlemmar" className="hover:text-emerald-400 transition-colors">
                  Besättning (Varvskatalogen)
                </Link>
              </li>
              <li>
                <Link href="/uppdrag" className="hover:text-emerald-400 transition-colors">
                  Uppdrag & Efterlysningar (Marknaden)
                </Link>
              </li>
              <li>
                <Link href="/profil/installningar" className="hover:text-emerald-400 transition-colors">
                  Båtbyggarstudion & Rigging
                </Link>
              </li>
            </ul>
          </div>

          {/* Integrity & Association */}
          <div className="space-y-2">
            <p className="font-semibold text-white uppercase tracking-wider text-[11px]">
              Förening & Integritet
            </p>
            <ul className="space-y-1.5">
              <li>
                <Link href="/om-integritet" className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>GDPR & Brandvägg</span>
                </Link>
              </li>
              <li className="text-[11px] text-slate-500 pt-1">
                Föreningen OpenSveriges medlemsregister hålls strikt separerat från denna profiltjänst.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800/60 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
          <p>© {new Date().getFullYear()} Föreningen OpenSverige. Öppen källkod och gemenskap.</p>
          <p className="flex items-center gap-1">
            <span>Byggt med</span>
            <Heart className="h-3 w-3 text-rose-500 inline fill-rose-500" />
            <span>av svenska utvecklare</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
