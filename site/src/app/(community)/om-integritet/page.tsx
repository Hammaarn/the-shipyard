import Link from "next/link";
import { ShieldCheck, Lock, FileText, CheckCircle2, ArrowLeft, Heart, Anchor } from "lucide-react";

export default function OmIntegritetPage() {
  return (
    <div className="relative min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      {/* Back button */}
      <Link
        href="/medlemmar"
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-8 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Tillbaka till Varvet</span>
      </Link>

      <div className="space-y-8">
        {/* Title */}
        <div className="pb-6 border-b border-slate-800">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 mb-3">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Dataskydd & Föreningsansvar</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            Integritetspolicy & GDPR
          </h1>
          <p className="mt-2 text-slate-400 text-sm sm:text-base leading-relaxed">
            Hur Föreningen OpenSverige hanterar dina uppgifter i The Shipyard på ett lagligt, 
            transparent och integritetssäkert sätt.
          </p>
        </div>

        {/* 3 Core Invariants */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0c121e] p-5 space-y-2">
            <div className="h-8 w-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-white">Strikt Opt-In</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Inga profiler skapas automatiskt bara för att du är med i vår Discord. Du väljer själv vad som visas och när.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0c121e] p-5 space-y-2">
            <div className="h-8 w-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-3">
              <Lock className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-white">Medlemsregister-Brandvägg</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Föreningens legala medlemsförteckning (personnummer, avgifter, bokföring) är strikt separerad från denna profildatabas.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0c121e] p-5 space-y-2">
            <div className="h-8 w-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-3">
              <Anchor className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-white">1-Klick Radering</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Full rätt till radering (GDPR Art. 17). Ett klick i dina inställningar raderar all data och rensar dina Discord-roller omedelbart.
            </p>
          </div>
        </div>

        {/* Detailed breakdown */}
        <div className="rounded-3xl border border-slate-800 bg-[#0c121e] p-8 space-y-6 text-xs text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
              1. Personuppgiftsansvarig
            </h2>
            <p>
              Personuppgiftsansvarig för behandlingen av personuppgifter på opensverige.se är:
            </p>
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 font-mono text-[11px] text-slate-300 space-y-1">
              <p className="font-bold text-white">Föreningen OpenSverige (Ideell förening)</p>
              <p>Kontakt för dataskyddsfrågor: dataskydd@opensverige.se</p>
              <p>Jurisdiktion: Sverige / Europeiska Unionen</p>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
              2. Laglig grund för behandling (GDPR Art. 6)
            </h2>
            <p>
              Vi behandlar endast dina uppgifter med stöd av följande lagliga grunder:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-400">
              <li>
                <strong className="text-white">Samtycke (Art. 6.1(a)):</strong> När du frivilligt skapar en profil, anger dina tekniska kompetenser, projekt, länkar eller väljer publik synlighet. Du kan när som helst återkalla ditt samtycke genom att ändra synlighet eller radera din profil.
              </li>
              <li>
                <strong className="text-white">Berättigat intresse (Art. 6.1(f)):</strong> För att leverera direkta svar när du anropar Discord-botens kommandon (`/hitta`, `/profil`) inom communityt.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
              3. Vilka uppgifter lagras?
            </h2>
            <p>
              Vi tillämpar principen om dataminimering (GDPR Art. 5.1(c)) och lagrar endast vad som är strikt nödvändigt för matchmaking:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-400">
              <li>Ditt Discord Snowflake-ID och offentliga användarnamn/avatar.</li>
              <li>Självrapporterade kompetenser (t.ex. Rust, Figma, Python).</li>
              <li>Samarbetsstatus (&quot;Öppen för samarbete&quot;) och vad du söker.</li>
              <li>Länkar till din GitHub eller portfolio om du väljer att ange dem.</li>
              <li>Tidsstämpel för när du godkände villkoren.</li>
            </ul>
            <p className="text-rose-300 font-semibold pt-1">
              Vi samlar ALDRIG in personnummer, hemadresser, telefonnummer eller betaluppgifter i denna tjänst.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
              4. Den legala brandväggen mot föreningsregistret
            </h2>
            <p>
              Föreningen OpenSverige har ett separat medlemsregister som regleras av föreningens stadgar och bokföringslagen. Detta register innehåller formella medlemsuppgifter och årsavgifter.
            </p>
            <p>
              <strong className="text-white">Brandväggsprincipen:</strong> Föreningsregistret och denna matchmakingdatabas hålls fysiskt och logiskt åtskilda. En användares föreningsstatus representeras i matchmaking-systemet uteslutande som en anonym boolean flagga (`is_association_member`) som speglas från Discord-rollen `@Föreningsmedlem`. Inga kopplingar görs till bokföring eller personnummer.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
              5. Dina rättigheter (Radering & Portabilitet)
            </h2>
            <p>
              Du har fullständig kontroll över dina uppgifter i enlighet med GDPR:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-400">
              <li>
                <strong className="text-white">Rätt till tillgång & dataportabilitet (Art. 15 & 20):</strong> Ladda ned all din data med ett klick via &quot;Ladda ned JSON&quot; i profilstudion.
              </li>
              <li>
                <strong className="text-white">Rätt till radering (Art. 17):</strong> Klicka på &quot;Radera min profil permanent&quot; i dina inställningar för att omedelbart radera all data från databasen och rensa alla Discord-roller.
              </li>
              <li>
                <strong className="text-white">Rätt till rättelse (Art. 16):</strong> Du uppdaterar dina uppgifter direkt när som helst.
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
