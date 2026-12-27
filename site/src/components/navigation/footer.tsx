import Link from "next/link";

function ExternalArrow() {
  return (
    <i aria-hidden="true" className="not-italic text-[11px] ml-1 opacity-45">
      ↗
    </i>
  );
}

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#d7d5ca] bg-[#f6f4ed] pt-14 pb-11 text-[#4d5c66]">
      <div className="mx-auto max-w-[1360px] px-[var(--gut,20px)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(5,1fr)] gap-x-7 gap-y-9">
          {/* Skeppsvarvet Serif Wordmark */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="font-display text-[40px] leading-[0.95] tracking-[-0.015em] text-[#0f2331]">
              skeppsvarvet
            </div>
            <p className="mt-3 max-w-[32ch] text-[14px] leading-[1.55] text-[#4d5c66]">
              Skeppsvarv och besättningsmatchning i den svenska skärgården — från Smögens fiskelägen till Sandhamns farleder.
            </p>
          </div>

          <nav aria-labelledby="f-varvet" className="space-y-2.5">
            <div
              id="f-varvet"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#0f2331] mb-3"
            >
              Varvet
            </div>
            <div className="flex flex-col space-y-1.5 text-[14.5px]">
              <Link href="/home" className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors">
                Skärgården
              </Link>
              <Link href="/home#matchning" className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors">
                Partnermatchning
              </Link>
              <Link href="/uppdrag" className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors">
                Uppdrag &amp; Efterlysningar
              </Link>
              <Link href="/medlemmar" className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors">
                Besättning
              </Link>
              <Link href="/sign-in" className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors">
                Skapa byggprofil
              </Link>
            </div>
          </nav>

          <nav aria-labelledby="f-studion" className="space-y-2.5">
            <div
              id="f-studion"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#0f2331] mb-3"
            >
              Sjöboden
            </div>
            <div className="flex flex-col space-y-1.5 text-[14.5px]">
              <Link href="/profil/installningar" className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors">
                Båtbyggarstudion
              </Link>
              <Link href="/profil/installningar" className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors">
                Sjöduglighetsintyg
              </Link>
              <a
                href="https://www.techembassy.se/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors"
              >
                Tech Embassy<ExternalArrow />
              </a>
              <a
                href="https://infra.opensverige.se"
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors"
              >
                AI-Infra<ExternalArrow />
              </a>
            </div>
          </nav>

          <nav aria-labelledby="f-foreningen" className="space-y-2.5">
            <div
              id="f-foreningen"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#0f2331] mb-3"
            >
              Föreningen
            </div>
            <div className="flex flex-col space-y-1.5 text-[14.5px]">
              <Link href="/om-integritet" className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors">
                GDPR &amp; Integritet
              </Link>
              <a
                href="https://opensverige.se/stadgar"
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors"
              >
                Stadgar<ExternalArrow />
              </a>
              <a
                href="https://opensverige.se/regler"
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors"
              >
                Regler<ExternalArrow />
              </a>
              <a
                href="mailto:opensverige@gmail.com"
                className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors"
              >
                Kontakt
              </a>
            </div>
          </nav>

          <nav aria-labelledby="f-community" className="space-y-2.5">
            <div
              id="f-community"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#0f2331] mb-3"
            >
              Nätverk
            </div>
            <div className="flex flex-col space-y-1.5 text-[14.5px]">
              <a
                href="https://discord.gg/ZbV4qB34um"
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors"
              >
                Discord<ExternalArrow />
              </a>
              <a
                href="https://github.com/Hammaarn/the-shipyard"
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors"
              >
                GitHub<ExternalArrow />
              </a>
              <a
                href="https://opensverige.se"
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors"
              >
                OpenSverige<ExternalArrow />
              </a>
            </div>
          </nav>

          <nav aria-labelledby="f-api" className="space-y-2.5">
            <div
              id="f-api"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#0f2331] mb-3"
            >
              Logg &amp; Kod
            </div>
            <div className="flex flex-col space-y-1.5 text-[14.5px]">
              <Link href="/om-integritet" className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors">
                Dataskyddsschema
              </Link>
              <a
                href="https://opensverige.se/llms.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors"
              >
                llms.txt<ExternalArrow />
              </a>
              <a
                href="https://github.com/Hammaarn/the-shipyard"
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit py-0.5 text-[#4d5c66] hover:text-[#b3381c] transition-colors"
              >
                GitHub Repo<ExternalArrow />
              </a>
            </div>
          </nav>
        </div>

        {/* Bottom Maritime Archive Bar */}
        <div className="mt-12 pt-5 border-t border-[#d7d5ca] flex flex-wrap gap-x-6 gap-y-2.5 items-baseline justify-between">
          <p className="font-mono text-[12px] text-[#4d5c66] tracking-[0.01em]">
            Skeppsvarvet · Ett öppet skärgårdsinitiativ inom OpenSverige (Org.nr <b className="font-medium text-[#0f2331]">802557-3422</b>)
          </p>
          <a
            href="https://github.com/Hammaarn/the-shipyard"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[12px] text-[#4d5c66] hover:text-[#b3381c] transition-colors"
          >
            Sajtens källkod<ExternalArrow />
          </a>
        </div>
      </div>
    </footer>
  );
}
