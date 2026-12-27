import Link from "next/link";
import { ShieldCheck, Lock, CheckCircle2, ArrowLeft, Anchor } from "lucide-react";

export default function OmIntegritetPage() {
  return (
    <div className="py-12 px-[var(--gut,20px)] max-w-4xl mx-auto text-[#151515]">
      {/* OpenSverige Back link */}
      <Link
        href="/medlemmar"
        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#5b5651] hover:text-[#b72c07] mb-8 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Tillbaka till Varvskatalogen</span>
      </Link>

      <div className="space-y-8">
        {/* Title */}
        <div className="pb-6 border-b border-[#e4e2dc]">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e4e2dc] bg-[#ffffff] px-3 py-1 text-[11px] font-mono uppercase tracking-[0.1em] text-[#b72c07] mb-3">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Dataskydd &amp; Föreningsansvar</span>
          </div>
          <h1 className="font-sans text-[clamp(30px,5.5vw,46px)] font-bold tracking-[-0.04em] leading-[1.04] text-[#151515]">
            Integritetspolicy &amp;{" "}
            <em className="font-display italic font-normal text-[#b72c07]">
              GDPR
            </em>
          </h1>
          <p className="mt-2.5 text-[#5b5651] text-[16px] sm:text-[17.5px] leading-relaxed">
            Hur Föreningen OpenSverige hanterar dina uppgifter i The Shipyard på ett lagligt,
            transparent och integritetssäkert sätt.
          </p>
        </div>

        {/* 3 Core Invariants */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-[5px] border border-[#e4e2dc] bg-[#ffffff] p-5 space-y-2">
            <div className="h-8 w-8 rounded-[4px] bg-[#dcefe2] flex items-center justify-center text-[#2a7743] mb-3">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-[#151515]">Strikt Opt-In</h3>
            <p className="text-xs text-[#5b5651] leading-relaxed">
              Inga profiler skapas automatiskt bara för att du är med i vår Discord. Du väljer själv vad som visas och när.
            </p>
          </div>

          <div className="rounded-[5px] border border-[#e4e2dc] bg-[#ffffff] p-5 space-y-2">
            <div className="h-8 w-8 rounded-[4px] bg-[#f5f3ef] border border-[#e4e2dc] flex items-center justify-center text-[#151515] mb-3">
              <Lock className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-[#151515]">Medlemsregister-Brandvägg</h3>
            <p className="text-xs text-[#5b5651] leading-relaxed">
              Föreningens legala medlemsförteckning (personnummer, avgifter, bokföring) är strikt separerad från denna profildatabas.
            </p>
          </div>

          <div className="rounded-[5px] border border-[#e4e2dc] bg-[#ffffff] p-5 space-y-2">
            <div className="h-8 w-8 rounded-[4px] bg-[#f6e3dc] flex items-center justify-center text-[#b72c07] mb-3">
              <Anchor className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-[#151515]">1-Klick Radering</h3>
            <p className="text-xs text-[#5b5651] leading-relaxed">
              Full rätt till radering (GDPR Art. 17). Ett klick i dina inställningar raderar all data och rensar dina roller omedelbart.
            </p>
          </div>
        </div>

        {/* Detailed breakdown */}
        <div className="rounded-[7px] border border-[#e4e2dc] bg-[#ffffff] p-6 sm:p-8 space-y-6 text-[14px] text-[#2b2724] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#b72c07]">
              1. Personuppgiftsansvarig
            </h2>
            <p>
              Personuppgiftsansvarig för behandlingen av personuppgifter på opensverige.se är:
            </p>
            <div className="rounded-[4px] border border-[#e4e2dc] bg-[#fbfaf7] p-4 font-mono text-xs text-[#2b2724] space-y-1">
              <p className="font-bold text-[#151515]">Föreningen OpenSverige (Ideell förening · Org.nr 802557-3422)</p>
              <p>Kontakt för dataskyddsfrågor: opensverige@gmail.com</p>
              <p>Jurisdiktion: Sverige / Europeiska Unionen</p>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#b72c07]">
              2. Laglig grund för behandling (GDPR Art. 6)
            </h2>
            <p>Vi behandlar endast dina uppgifter med stöd av följande lagliga grunder:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-[#5b5651]">
              <li>
                <strong className="text-[#151515]">Samtycke (Art. 6.1(a)):</strong> När du frivilligt skapar en profil, anger dina kompetenser, projekt, länkar eller väljer publik synlighet.
              </li>
              <li>
                <strong className="text-[#151515]">Berättigat intresse (Art. 6.1(f)):</strong> För att leverera direkta svar när du anropar Discord-botens kommandon (<code className="font-mono">/hitta</code>, <code className="font-mono">/profil</code>).
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#b72c07]">
              3. Vilka uppgifter lagras?
            </h2>
            <p>
              Vi tillämpar dataminimering (GDPR Art. 5.1(c)) och sparar bara vad som behövs för matchning:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-[#5b5651]">
              <li>Ditt Discord-ID och valda användarnamn/avatar.</li>
              <li>Självrapporterade kompetenser, utbytesämnen och AI-modeller.</li>
              <li>Samarbetsstatus och länkade projekt i torrdockan.</li>
              <li>Länkar till GitHub eller egen sajt om du anger dem.</li>
            </ul>
            <p className="text-[#b72c07] font-semibold pt-1">
              Vi samlar ALDRIG in personnummer, hemadresser, telefonnummer eller betaluppgifter i denna tjänst.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#b72c07]">
              4. Den legala brandväggen mot föreningsregistret
            </h2>
            <p>
              Föreningen OpenSveriges medlemsregister regleras separat. Föreningsregistret och denna matchmakingdatabas hålls fysiskt och logiskt åtskilda.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#b72c07]">
              5. Dina rättigheter (Radering &amp; Portabilitet)
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-[#5b5651]">
              <li>
                <strong className="text-[#151515]">Dataportabilitet (Art. 15 &amp; 20):</strong> Ladda ned all din data som JSON i Båtbyggarstudion.
              </li>
              <li>
                <strong className="text-[#151515]">Rätt till radering (Art. 17):</strong> Radera profilen permanent med ett klick i inställningarna.
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
