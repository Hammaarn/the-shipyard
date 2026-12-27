"use client";

import { useEffect, useId, useRef, useState } from "react";

const PATH_D =
  "M -1400 470 C -800 430, -200 380, 300 360 S 650 340, 800 340 S 1350 360, 1900 310 S 2800 220, 3200 180";

const RAW_ITEMS = [
  "localhost:3000",
  "ett repo ingen sett",
  "saknar designer",
  "lokal agent",
  "halvfärdigt skrov",
  "40 timmar i torrdockan",
  "funkar på min maskin",
  "bara en funktion till",
  "ingen pitchdeck",
];

const OUT_ITEMS = [
  "rätt besättning",
  "kunskapsutbyte",
  "kodgranskning",
  "skeppsritning delad",
  "medgrundare hittad",
  "sjösatt i produktion",
];

const SEPARATOR = "\u00a0\u00a0\u00b7\u00a0\u00a0";
const PERIOD_MS = 4800;

export function HarborFlowRibbon() {
  const uid = useId().replace(/:/g, "");
  const pathId = `band-p-${uid}`;
  const leftClipId = `band-l-${uid}`;
  const rightClipId = `band-r-${uid}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const rawTextRef = useRef<SVGTextElement>(null);
  const outTextRef = useRef<SVGTextElement>(null);
  const rawPathRef = useRef<SVGTextPathElement>(null);
  const outPathRef = useRef<SVGTextPathElement>(null);

  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const host = containerRef.current;
    const pathEl = pathRef.current;
    const rawText = rawTextRef.current;
    const outText = outTextRef.current;
    const rawTp = rawPathRef.current;
    const outTp = outPathRef.current;
    if (!host || !pathEl || !rawText || !outText || !rawTp || !outTp) return;

    const rawBase = RAW_ITEMS.join(SEPARATOR) + SEPARATOR;
    const outBase = OUT_ITEMS.join(SEPARATOR) + SEPARATOR;
    const steps = [0, 0];
    let frame = 0;
    let last = 0;
    let elapsed = 0;
    let visible = true;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const measure = () => {
      const total = pathEl.getTotalLength() || 1;
      [
        { tp: rawTp, txt: rawText, base: rawBase, idx: 0 },
        { tp: outTp, txt: outText, base: outBase, idx: 1 },
      ].forEach(({ tp, txt, base, idx }) => {
        tp.textContent = base;
        const len = txt.getComputedTextLength();
        if (!len) return;
        steps[idx] = (len / total) * 100;
        const repeats = Math.min(Math.ceil(total / len) + 2, 60);
        tp.textContent = base.repeat(repeats);
      });
    };

    const place = () => {
      const phase = (elapsed % PERIOD_MS) / PERIOD_MS;
      rawTp.setAttribute("startOffset", `${((phase - 1) * steps[0]).toFixed(4)}%`);
      outTp.setAttribute("startOffset", `${((phase - 1) * steps[1]).toFixed(4)}%`);
    };

    const tick = (now: number) => {
      frame = 0;
      if (!visible || pausedRef.current) return;
      if (last) elapsed += now - last;
      last = now;
      place();
      frame = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame || reducedMotion || !visible || pausedRef.current || !steps[0]) return;
      last = 0;
      frame = window.requestAnimationFrame(tick);
    };

    const fontReady =
      typeof document !== "undefined" && document.fonts
        ? document.fonts.ready
        : Promise.resolve();

    fontReady.then(() => {
      measure();
      place();
      start();
    });

    const io = new IntersectionObserver((entries) => {
      visible = Boolean(entries[0]?.isIntersecting);
      if (visible) start();
    });
    io.observe(host);

    return () => {
      io.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="w-full"
      style={{ containerType: "inline-size" } as React.CSSProperties}
    >
      <div
        className="relative w-full overflow-x-clip"
        style={
          {
            "--apr-u": "clamp(0.42px, 0.3px + 0.04cqi, 0.78px)",
            height: "calc(188 * var(--apr-u))",
          } as React.CSSProperties
        }
      >
        <svg
          viewBox="0 240 1600 200"
          aria-hidden="true"
          focusable="false"
          className="absolute left-1/2 top-0 overflow-visible"
          style={{
            width: "calc(1600 * var(--apr-u))",
            height: "calc(200 * var(--apr-u))",
            marginLeft: "calc(-800 * var(--apr-u))",
          }}
        >
          <defs>
            <path ref={pathRef} id={pathId} d={PATH_D} />
            <clipPath id={leftClipId} clipPathUnits="userSpaceOnUse">
              <rect x="-400" y="0" width="1095" height="520" />
            </clipPath>
            <clipPath id={rightClipId} clipPathUnits="userSpaceOnUse">
              <rect x="905" y="0" width="900" height="520" />
            </clipPath>
          </defs>

          <use
            href={`#${pathId}`}
            fill="none"
            stroke="#2f2c29"
            strokeWidth="1.5"
          />

          <g clipPath={`url(#${leftClipId})`}>
            <text
              ref={rawTextRef}
              className="fill-[#8b857e]"
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "48px",
                fontWeight: 400,
                letterSpacing: "-0.02em",
                dominantBaseline: "middle",
              }}
            >
              <textPath ref={rawPathRef} href={`#${pathId}`} />
            </text>
          </g>

          <g clipPath={`url(#${rightClipId})`}>
            <use
              href={`#${pathId}`}
              fill="none"
              stroke="#f2f0ec"
              strokeWidth="70"
              strokeLinecap="round"
            />
            <text
              ref={outTextRef}
              className="fill-[#151515]"
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "62px",
                fontWeight: 600,
                letterSpacing: "-0.02em",
                dominantBaseline: "middle",
              }}
            >
              <textPath ref={outPathRef} href={`#${pathId}`} />
            </text>
          </g>
        </svg>

        {/* Signature Centered OpenSverige Instrument Serif Pill */}
        <a
          href="#matchning"
          aria-label="Mönstra på. Matcha med rätt byggpartner."
          className="absolute left-1/2 top-1/2 z-10 inline-flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#f2f0ec] bg-[#ffffff] text-[#151515] hover:bg-[#b72c07] hover:border-[#b72c07] hover:text-white hover:-translate-y-[calc(50%+2px)] transition-all duration-150"
          style={{
            height: "calc(116 * var(--apr-u))",
            minWidth: "calc(250 * var(--apr-u))",
            padding: "0 calc(40 * var(--apr-u))",
            boxShadow:
              "0 calc(15 * var(--apr-u)) calc(35 * var(--apr-u)) rgba(0, 0, 0, 0.35), 0 1px rgba(0, 0, 0, 0.08)",
          }}
        >
          <span
            className="font-display italic font-normal leading-none tracking-[0.01em] pt-[0.04em] whitespace-nowrap"
            style={{ fontSize: "calc(60 * var(--apr-u))" }}
          >
            MÖNSTRA PÅ
          </span>
        </a>
      </div>

      <p className="sr-only">
        Det du kommer med: {RAW_ITEMS.join(", ")}. Det du går hem med: {OUT_ITEMS.join(", ")}.
      </p>
    </div>
  );
}
