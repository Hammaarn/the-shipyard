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
    <section id="vision" className="border-b border-[#e4e2dc] bg-[#fbfaf7]">
      <div className="px-[var(--gut,20px)] py-12 sm:py-16">
        <h2 className="font-sans text-[clamp(31px,6vw,50px)] font-bold tracking-[-0.04em] leading-[1.02] text-[#151515]">
          Sverige har pitchdecks.
          <br />
          Vi har en{" "}
          <em className="font-display italic font-normal text-[#b72c07] tracking-[-0.01em]">
            torrdocka
          </em>
          .
        </h2>

        <p className="mt-4 max-w-[46ch] text-[17.5px] sm:text-[18.5px] font-medium leading-[1.5] text-[#5b5651]">
          <b className="text-[#151515] font-semibold">Det värsta är att bygga i vakuum.</b> En AI som
          alltid håller med är ingen besättning. Den är bara ett eko.
        </p>

        {/* OpenSverige Pinned macOS Window + Scroll-Linked Spine */}
        <div
          ref={storyRef}
          className="relative mt-10 grid grid-cols-1 xl:grid-cols-[clamp(460px,46%,590px)_minmax(0,1fr)] gap-10 xl:gap-16 items-start"
        >
          {/* Left Column: Dark Sonoma macOS Window ("Torrdockan") */}
          <div
            ref={(el) => {
              beatRefs.current[0] = el;
            }}
            className="os-window"
          >
            <div className="os-wbar justify-between sm:justify-start">
              <div className="flex items-center gap-2 shrink-0 relative z-10">
                <span className="os-dot bg-[#ff5f57]" />
                <span className="os-dot bg-[#febc2e]" />
                <span className="os-dot bg-[#28c840]" />
              </div>
              <span className="pointer-events-none sm:absolute sm:inset-x-0 text-right sm:text-center font-mono text-[11px] tracking-[0.04em] text-[#a9a49e] truncate">
                Ensam i torrdockan
              </span>
            </div>

            <ol className="list-none px-6 py-6 sm:px-7 sm:py-7 space-y-1">
              <li className="font-display text-[clamp(24px,4.5vw,32px)] leading-[1.2] text-white">
                Skissa en idé ensam.
              </li>
              <li className="font-display text-[clamp(24px,4.5vw,32px)] leading-[1.2] text-white">
                Få medhåll av din agent.
              </li>
              <li className="font-display text-[clamp(24px,4.5vw,32px)] leading-[1.2] text-white">
                Polera koden i tre veckor till.
              </li>
              <li className="font-display text-[clamp(24px,4.5vw,32px)] leading-[1.2] text-[#767068]">
                Lämna skrovet kvar på land.
              </li>
              <li className="font-display text-[clamp(24px,4.5vw,32px)] leading-[1.2] text-[#767068]">
                Tro att tajmingen måste vara perfekt.
              </li>
              <li className="font-display text-[clamp(24px,4.5vw,32px)] leading-[1.2] text-[#767068]">
                Sjösätt aldrig.
              </li>
            </ol>
          </div>

          {/* Right Column: Spine & Complementary Pair of Maritime Truths */}
          <div className="relative pl-9 sm:pl-14 space-y-11">
            {/* Scroll-linked 1px spine track */}
            <div
              aria-hidden="true"
              className="absolute left-[18px] sm:left-[34px] top-1.5 bottom-1.5 w-[1px] bg-[#e4e2dc]"
            >
              <i
                className="block h-full w-full bg-[#b72c07] origin-top transition-transform duration-100 ease-linear"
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
                  reached[1] ? "text-[#b72c07] font-medium" : "text-[#767169]"
                }`}
              >
                01
              </span>
              <span
                className={`absolute -left-[20px] sm:-left-[24px] top-2.5 h-[5px] w-[5px] rounded-full transition-all ${
                  reached[1] ? "bg-[#b72c07] scale-125" : "bg-[#e4e2dc]"
                }`}
              />
              <p className="font-sans text-[clamp(26px,4.8vw,38px)] font-bold tracking-[-0.036em] leading-[1.08] text-[#151515]">
                Ingen snor din skeppsritning.
              </p>
              <p className="mt-3 max-w-[44ch] text-[16px] sm:text-[18.5px] leading-[1.5] text-[#5b5651]">
                Det som gör ett projekt levande är rätt sparring — någon som ser flaskhalsarna du själv
                blivit blind för och vågar mönstra på med en komplementär färdighet.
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
                  reached[2] ? "text-[#b72c07] font-medium" : "text-[#767169]"
                }`}
              >
                02
              </span>
              <span
                className={`absolute -left-[20px] sm:-left-[24px] top-2.5 h-[5px] w-[5px] rounded-full transition-all ${
                  reached[2] ? "bg-[#b72c07] scale-125" : "bg-[#e4e2dc]"
                }`}
              />
              <p className="font-sans text-[clamp(26px,4.8vw,38px)] font-bold tracking-[-0.036em] leading-[1.08] text-[#151515]">
                Du bygger snabbare med en mänsklig navigatör.{" "}
                <Anchor className="inline-block h-[0.85em] w-[0.85em] text-[#b72c07] align-[-0.1em]" />
              </p>
              <p className="mt-3 max-w-[44ch] text-[16px] sm:text-[18.5px] leading-[1.5] text-[#5b5651]">
                Byt frontend mot inferens, design mot systemarkitektur eller skaffa en medgrundare som tar skeppet ut ur hamninloppet.
              </p>
            </div>
          </div>
        </div>

        {/* OpenSverige Signature Vermilion Italic Serif Coda */}
        <p className="mt-14 xl:mt-16 pl-9 sm:pl-14 xl:pl-0 max-w-[700px] font-display italic text-[clamp(28px,5.6vw,44px)] leading-[1.08] tracking-[-0.018em] text-[#b72c07]">
          Halvfärdigt skepp i vattnet.
          <br />
          Perfekt ritning ligger kvar på land.
        </p>
      </div>
    </section>
  );
}
