import Link from "next/link";
import { ShieldCheck, Lock, CheckCircle2, ArrowLeft, Anchor } from "lucide-react";

export default function OmIntegritetPage() {
  return (
    <div className="py-12 px-[var(--gut,20px)] max-w-4xl mx-auto text-[#0f2331]">
      {/* Back link */}
      <Link
        href="/medlemmar"
        className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#4d5c66] hover:text-[#b3381c] mb-8 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Tillbaka till Besättningen</span>
      </Link>

      <div className="space-y-8">
        {/* Title */}
        <div className="pb-6 border-b border-[#d7d5ca]">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d7d5ca] bg-[#ffffff] px-3 py-1 text-[11px] font-mono uppercase tracking-[0.1em] text-[#b3381c] mb-3">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Dataskydd &amp; Skepparansvar</span>
          </div>
          <h1 className="font-sans text-[clamp(30px,5.5vw,46px)] font-bold tracking-[-0.04em] leading-[1.04] text-[#0f2331]">
            Integritetspolicy &amp;{" "}
            <em className="font-display italic font-normal text-[#b3381c]">
              GDPR
            </em>
          </h1>
          <p className="mt-2.5 text-[#4d5c66] text-[16px] sm:text-[17.5px] leading-relaxed">
            Vad som händer med dina uppgifter under förhandsvisningen av Skeppsvarvet.
          </p>
        </div>

        {/* 3 Core Invariants */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-[5px] border border-[#d7d5ca] bg-[#ffffff] p-5 space-y-2">
            <div className="h-8 w-8 rounded-[4px] bg-[#dcefe2] flex items-center justify-center text-[#1f6b53] mb-3">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-[#0f2331]">Stannar hos dig</h3>
            <p className="text-xs text-[#4d5c66] leading-relaxed">
              Profiler, skepp och uppdrag sparas i din egen webbläsare. De skickas inte till vår server.
            </p>
          </div>

          <div className="rounded-[5px] border border-[#d7d5ca] bg-[#ffffff] p-5 space-y-2">
            <div className="h-8 w-8 rounded-[4px] bg-[#eeebe2] border border-[#d7d5ca] flex items-center justify-center text-[#0f2331] mb-3">
              <Lock className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-[#0f2331]">Ingen delning</h3>
            <p className="text-xs text-[#4d5c66] leading-relaxed">
              Andra besökare ser inte det du fyller i. Delade profiler är avstängda.
            </p>
          </div>

          <div className="rounded-[5px] border border-[#d7d5ca] bg-[#ffffff] p-5 space-y-2">
            <div className="h-8 w-8 rounded-[4px] bg-[#f7e5df] flex items-center justify-center text-[#b3381c] mb-3">
              <Anchor className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-bold text-[#0f2331]">1-Klick Radering</h3>
            <p className="text-xs text-[#4d5c66] leading-relaxed">
              Radera profilen i inställningarna, eller rensa webbplatsdata i webbläsaren så försvinner allt.
            </p>
          </div>
        </div>

        {/* Detailed breakdown */}
        <div className="rounded-[7px] border border-[#d7d5ca] bg-[#ffffff] p-6 sm:p-8 space-y-6 text-[14px] text-[#23333f] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#b3381c]">
              1. Vem driver sajten?
            </h2>
            <p>
              Skeppsvarvet är ett öppet projekt av GitHub-användaren Hammaarn. Frågor om sajten och
              dina uppgifter ställs på{" "}
              <a
                href="https://github.com/Hammaarn/the-shipyard/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#b3381c] hover:underline"
              >
                projektets GitHub-sida
              </a>
              . Inlägg där är offentliga, så skriv inga privata uppgifter.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#b3381c]">
              2. Vad sparas i din webbläsare?
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-[#4d5c66]">
              <li>Det du själv fyller i: namn, Discord- och GitHub-namn, ort, kompetenser och AI-modeller.</li>
              <li>Skepp, uppdrag och matchningsförslag som du skapar.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#b3381c]">
              3. Vad når servern?
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-[#4d5c66]">
              <li>
                Sajten körs hos Vercel, som behandlar tekniska uppgifter som IP-adress för att kunna
                leverera sidorna.
              </li>
              <li>
                Om du skannar en backlänk skickas webbadressen till vår server, som hämtar sidan och
                svarar om länken finns. Vi sparar inte adressen i någon databas.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#b3381c]">
              4. Ladda ned eller radera
            </h2>
            <p>
              I Båtbyggarstudion kan du ladda ned din profil som JSON och radera den. Eftersom
              uppgifterna bara finns i din webbläsare kan vi inte se, ändra eller återställa dem.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
