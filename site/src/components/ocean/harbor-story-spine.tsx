"use client";

import { useEffect, useRef, useState } from "react";
import { Anchor } from "lucide-react";

export function HarborStorySpine() {
  const storyRef = useRef<HTMLDivElement>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [fill, setFill] = useState(0);
  const [reached, setReached] = useState<boolean[]>([true, false, false]);

  useEffect(() => {
    let ticking = false;

    const updateSpine = () => {
      ticking = false;
      const story = storyRef.current;
      if (!story) return;
      const rect = story.getBoundingClientRect();
      const scanline = window.innerHeight * 0.72;
      const progress = Math.max(0, Math.min(1, (scanline - rect.top) / Math.max(1, rect.height)));
      setFill(progress);
      setReached(
        beatRefs.current.map((el) => (el ? el.getBoundingClientRect().top < scanline : false))
      );
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateSpine);
    };

    updateSpine();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateSpine, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateSpine);
    };
  }, []);

  return (
    <section id="vision" className="border-b border-[#d7d5ca] bg-[#f6f4ed]">
      <div className="px-[var(--gut,20px)] py-12 sm:py-16">
        <h2 className="font-sans text-[clamp(31px,6vw,50px)] font-bold tracking-[-0.04em] leading-[1.02] text-[#0f2331]">
          En egen kobbe är trygg.
          <br />
          Men horisonten kräver{" "}
          <em className="font-display italic font-normal text-[#b3381c] tracking-[-0.01em]">
            besättning
          </em>
          .
        </h2>

        <p className="mt-4 max-w-[46ch] text-[17.5px] sm:text-[18.5px] font-medium leading-[1.5] text-[#4d5c66]">
          <b className="text-[#0f2331] font-semibold">Det svåraste är inte koden — det är stiltjen i viken.</b> En
          modell som alltid håller med är inget sjökort. Den är bara ett eko från egen brygga.
        </p>

        {/* Archipelago Shipwright Logbook + Scroll-Linked Depth Line */}
        <div
          ref={storyRef}
          className="relative mt-10 grid grid-cols-1 xl:grid-cols-[clamp(460px,46%,590px)_minmax(0,1fr)] gap-10 xl:gap-16 items-start"
        >
          {/* Left Column: Baltic Navy Archipelago Ship Logbook (no macOS window dots) */}
          <div
            ref={(el) => {
              beatRefs.current[0] = el;
            }}
            className="sk-chart-panel"
          >
            <div className="sk-chart-bar">
              <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#b88635]">
                <span className="h-2 w-2 rounded-full bg-[#b3381c]" />
                <span>Skepparlogg · Sjöboden</span>
              </div>
              <span className="font-mono text-[10.5px] tracking-[0.06em] text-[#8fa3b0]">
                LAT 58°21′N · SMÖGEN
              </span>
            </div>

            <ol className="list-none px-6 py-6 sm:px-7 sm:py-7 space-y-1">
              <li className="font-display text-[clamp(24px,4.5vw,32px)] leading-[1.2] text-white">
                Tälja kölen i en stängd sjöbod.
              </li>
              <li className="font-display text-[clamp(24px,4.5vw,32px)] leading-[1.2] text-white">
                Få medhåll av sin egen agent.
              </li>
              <li className="font-display text-[clamp(24px,4.5vw,32px)] leading-[1.2] text-white">
                Polera fernissan i tre veckor till.
              </li>
              <li className="font-display text-[clamp(24px,4.5vw,32px)] leading-[1.2] text-[#7c919e]">
                Lämna ekan kvar ovanför vattenlinjen.
              </li>
              <li className="font-display text-[clamp(24px,4.5vw,32px)] leading-[1.2] text-[#7c919e]">
                Vänta på vindstilla i november.
              </li>
              <li className="font-display text-[clamp(24px,4.5vw,32px)] leading-[1.2] text-[#7c919e]">
                Aldrig runda yttersta skäret.
              </li>
            </ol>
          </div>

          {/* Right Column: Anchor Depth Line & Complementary Pair of Archipelago Truths */}
          <div className="relative pl-9 sm:pl-14 space-y-11">
            {/* Scroll-linked 1px anchor-depth line */}
            <div
              aria-hidden="true"
              className="absolute left-[18px] sm:left-[34px] top-1.5 bottom-1.5 w-[1px] bg-[#d7d5ca]"
            >
              <i
                className="block h-full w-full bg-[#b3381c] origin-top transition-transform duration-100 ease-linear"
                style={{ transform: `scaleY(${fill.toFixed(3)})` }}
              />
            </div>

            <div
              ref={(el) => {
                beatRefs.current[1] = el;
              }}
              className="relative"
            >
              <span
                className={`absolute -left-9 sm:-left-14 top-1 w-6 text-right font-mono text-[11px] tracking-[0.1em] transition-colors ${
                  reached[1] ? "text-[#b3381c] font-medium" : "text-[#6c7982]"
                }`}
              >
                01
              </span>
              <span
                className={`absolute -left-[20px] sm:-left-[24px] top-2.5 h-[5px] w-[5px] rounded-full transition-all ${
                  reached[1] ? "bg-[#b3381c] scale-125" : "bg-[#d7d5ca]"
                }`}
              />
              <p className="font-sans text-[clamp(26px,4.8vw,38px)] font-bold tracking-[-0.036em] leading-[1.08] text-[#0f2331]">
                Ditt skrov stjäls inte i farleden.
              </p>
              <p className="mt-3 max-w-[44ch] text-[16px] sm:text-[18.5px] leading-[1.5] text-[#4d5c66]">
                På sjön behöver varje skeppare en lots — någon som kan grynnorna runt nästa udde och mönstrar
                på med en färdighet du själv saknar.
              </p>
            </div>

            <div
              ref={(el) => {
                beatRefs.current[2] = el;
              }}
              className="relative"
            >
              <span
                className={`absolute -left-9 sm:-left-14 top-1 w-6 text-right font-mono text-[11px] tracking-[0.1em] transition-colors ${
                  reached[2] ? "text-[#b3381c] font-medium" : "text-[#6c7982]"
                }`}
              >
                02
              </span>
              <span
                className={`absolute -left-[20px] sm:-left-[24px] top-2.5 h-[5px] w-[5px] rounded-full transition-all ${
                  reached[2] ? "bg-[#b3381c] scale-125" : "bg-[#d7d5ca]"
                }`}
              />
              <p className="font-sans text-[clamp(26px,4.8vw,38px)] font-bold tracking-[-0.036em] leading-[1.08] text-[#0f2331]">
                Två par händer revar seglen dubbelt så fort.{" "}
                <Anchor className="inline-block h-[0.85em] w-[0.85em] text-[#b3381c] align-[-0.1em]" />
              </p>
              <p className="mt-3 max-w-[44ch] text-[16px] sm:text-[18.5px] leading-[1.5] text-[#4d5c66]">
                Byt frontend mot Rust-inferens, UI-system mot databasarkitektur eller forma ett fiskelags-team som seglar ut genom sundet i helgen.
              </p>
            </div>
          </div>
        </div>

        {/* Falu Red Italic Maritime Coda */}
        <p className="mt-14 xl:mt-16 pl-9 sm:pl-14 xl:pl-0 max-w-[700px] font-display italic text-[clamp(28px,5.6vw,44px)] leading-[1.08] tracking-[-0.018em] text-[#b3381c]">
          Halvfärdig träsnipa i sundet.
          <br />
          Perfekt ritning ruttnar i sjöboden.
        </p>
      </div>
    </section>
  );
}
