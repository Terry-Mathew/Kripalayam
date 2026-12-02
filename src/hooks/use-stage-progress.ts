import { useEffect, type RefObject } from "react";

// Drives a single CSS custom property (`--p`, 0..1) on a stage element as it travels
// through the viewport. Uses IntersectionObserver + rAF so off-screen stages do zero work,
// and settles immediately to a calm composition under prefers-reduced-motion.
export function useStageProgress(
  ref: RefObject<HTMLElement | null>,
  options?: { mode?: "sticky" | "pass"; reducedValue?: number; onProgress?: (p: number) => void },
) {
  const mode = options?.mode ?? "pass";
  const reducedValue = options?.reducedValue ?? 0.5;
  const onProgress = options?.onProgress;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;

    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      el.style.setProperty("--p", String(reducedValue));
      onProgress?.(reducedValue);
      return;
    }

    let inView = true;
    let rafId = 0;

    const compute = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      let p = 0;
      if (mode === "sticky") {
        // 0 while top sits at viewport top; 1 when the bottom of the sticky stage reaches viewport bottom.
        const travel = Math.max(1, rect.height - vh);
        p = Math.min(1, Math.max(0, -rect.top / travel));
      } else {
        // 0 as the element enters from bottom; 1 as it leaves through top.
        const total = Math.max(1, vh + rect.height);
        p = Math.min(1, Math.max(0, (vh - rect.top) / total));
      }
      el.style.setProperty("--p", p.toFixed(4));
      onProgress?.(p);
    };

    const schedule = () => {
      if (!inView || rafId) return;
      rafId = window.requestAnimationFrame(compute);
    };

    compute();

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
          if (inView) schedule();
        },
        { rootMargin: "200px 0px 200px 0px" },
      );
      observer.observe(el);
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [ref, mode, reducedValue, onProgress]);
}
