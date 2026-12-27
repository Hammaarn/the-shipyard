import { SHOWCASE_MODE } from "@/lib/showcase";

export function ShowcaseNotice() {
  if (!SHOWCASE_MODE) return null;
  return (
    <p className="relative z-10 bg-[#0f2331] px-[var(--gut,20px)] py-2 text-center text-[13px] leading-[1.45] text-[#f6f4ed]">
      <b className="font-semibold">Förhandsvisning.</b> Profiler, skepp och uppdrag sparas bara i
      din egen webbläsare och delas inte med andra.
    </p>
  );
}
