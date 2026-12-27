import type { Land } from "./land";

const ready = new Map<boolean, Promise<Land>>();

/** Built once per visit, off the main thread, so the page stays responsive while it loads. */
export function loadLand(slipway: boolean): Promise<Land> {
  const known = ready.get(slipway);
  if (known) return known;
  const made = new Promise<Land>((resolve) => {
    try {
      const worker = new Worker(new URL("./land-worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (e: MessageEvent<Land>) => {
        worker.terminate();
        resolve(e.data);
      };
      worker.onerror = () => {
        worker.terminate();
        void import("./land").then((m) => resolve(m.createLand(slipway)));
      };
      worker.postMessage(slipway);
    } catch {
      void import("./land").then((m) => resolve(m.createLand(slipway)));
    }
  });
  ready.set(slipway, made);
  return made;
}
