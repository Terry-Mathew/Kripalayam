import { useEffect, useRef, type RefObject } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
};

// Warm golden lamplight dust motes rising gently from the sanctuary doorway.
// Respects WCAG 2.2.2: ambient drift settles after 5 seconds of stillness and wakes softly on scroll.
export function VigilDust({ activeRef }: { activeRef?: RefObject<boolean> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;

    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      return;
    }
    if (!ctx) return;

    const isNarrow = window.innerWidth < 640;
    const count = isNarrow ? 34 : 72;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    let width = 0;
    let height = 0;
    const particles: Particle[] = [];

    const seed = (p: Particle, initial: boolean) => {
      // Cluster motes around the central arched doorway glow (x: 34%..66%, y: 42%..92%)
      const spread = (Math.random() - 0.5) * 0.56;
      p.x = (0.5 + spread) * width;
      p.y = initial
        ? (0.25 + Math.random() * 0.72) * height
        : (0.62 + Math.random() * 0.34) * height;
      p.vx = (Math.random() - 0.5) * 0.16;
      p.vy = -(0.18 + Math.random() * 0.36);
      p.radius = 0.8 + Math.random() * 1.9;
      p.alpha = 0.18 + Math.random() * 0.48;
      p.phase = Math.random() * Math.PI * 2;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) {
        for (let i = 0; i < count; i += 1) {
          const p: Particle = { x: 0, y: 0, vx: 0, vy: 0, radius: 1, alpha: 0.3, phase: 0 };
          seed(p, true);
          particles.push(p);
        }
      }
    };

    resize();

    let inView = true;
    let rafId = 0;
    let activeUntil = performance.now() + 4800; // Settle cleanly under 5 s (WCAG 2.2.2)

    const drawFrame = (now: number) => {
      rafId = 0;
      if (!inView || document.hidden || (activeRef && !activeRef.current)) return;

      const remaining = activeUntil - now;
      const speedScale = remaining > 0 ? Math.min(1, remaining / 1200) : 0;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      for (const p of particles) {
        if (speedScale > 0) {
          p.phase += 0.014 * speedScale;
          p.x += (p.vx + Math.sin(p.phase) * 0.14) * speedScale;
          p.y += p.vy * speedScale;
          if (p.y < height * 0.1 || p.x < -12 || p.x > width + 12) seed(p, false);
        }
        const shimmer = 0.72 + 0.28 * Math.sin(p.phase * 1.3);
        const fadeTop = Math.min(1, Math.max(0, (p.y - height * 0.12) / (height * 0.25)));
        const a = p.alpha * shimmer * fadeTop;
        if (a <= 0.01) continue;

        ctx.beginPath();
        ctx.fillStyle = `rgba(246, 211, 134, ${a.toFixed(3)})`;
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (remaining > 0) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const wake = (durationMs = 1600) => {
      if (activeRef && !activeRef.current) return;
      activeUntil = Math.max(activeUntil, performance.now() + durationMs);
      if (inView && !document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver((entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) wake(1400);
      });
      observer.observe(canvas);
    }

    const onScroll = () => wake(900);
    const onVisibility = () => {
      if (!document.hidden && inView) wake(1200);
    };

    rafId = window.requestAnimationFrame(drawFrame);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [activeRef]);

  return <canvas ref={canvasRef} className="vigil-dust-canvas" aria-hidden="true" />;
}
