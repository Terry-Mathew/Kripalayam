import { useEffect, type MutableRefObject, type RefObject } from "react";

type PortalRefs = {
  mainRef: RefObject<HTMLElement | null>;
  stageRef: RefObject<HTMLDivElement | null>;
  artboardRef: RefObject<HTMLDivElement | null>;
  gapRef: RefObject<HTMLElement | null>;
  interiorRef: RefObject<HTMLDivElement | null>;
  altarChapterRef: RefObject<HTMLElement | null>;
  exteriorVisibleRef: MutableRefObject<boolean>;
};

type GeometryCache = {
  w: number;
  h: number;
  ox: number;
  oy: number;
  g0Left: number;
  g0Top: number;
  g0Right: number;
  g0Bottom: number;
  altarTop: number;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function ramp(t: number, a: number, b: number): number {
  if (b <= a) return t >= b ? 1 : 0;
  return clamp((t - a) / (b - a), 0, 1);
}

function inCubic(x: number): number {
  return x * x * x;
}

function inOutSine(x: number): number {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

function bell(t: number, a: number, peak: number, b: number): number {
  if (t <= a || t >= b) return 0;
  if (t <= peak) return inOutSine(ramp(t, a, peak));
  return 1 - inOutSine(ramp(t, peak, b));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// Drives the continuous "Through the Door" portal zoom on the home page.
// Timing is measured in viewport heights scrolled (not total document height), so opening
// <details> or switching to Malayalam never shifts or jumps the doorway transition.
export function usePortalJourney({
  mainRef,
  stageRef,
  artboardRef,
  gapRef,
  interiorRef,
  altarChapterRef,
  exteriorVisibleRef,
}: PortalRefs) {
  useEffect(() => {
    const main = mainRef.current;
    const stage = stageRef.current;
    const artboard = artboardRef.current;
    const gap = gapRef.current;
    const interior = interiorRef.current;
    if (!main || !stage || !artboard || !gap || !interior || typeof window === "undefined") return;

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let geo: GeometryCache = {
      w: window.innerWidth || 1280,
      h: window.innerHeight || 800,
      ox: (window.innerWidth || 1280) * 0.5,
      oy: (window.innerHeight || 800) * 0.633,
      g0Left: (window.innerWidth || 1280) * 0.48,
      g0Top: (window.innerHeight || 800) * 0.47,
      g0Right: (window.innerWidth || 1280) * 0.53,
      g0Bottom: (window.innerHeight || 800) * 0.81,
      altarTop: (window.innerHeight || 800) * 4.4,
    };

    // Layout geometry is measured only on resize, never inside the scroll frame loop.
    // offsetWidth/offsetLeft ignore CSS transforms, giving the true scale=1 coordinates.
    const measure = () => {
      const w = stage.clientWidth || window.innerWidth || 1280;
      const h = stage.clientHeight || window.innerHeight || 800;
      const artW = artboard.offsetWidth || w;
      const artH = artboard.offsetHeight || h;
      const artLeft = (w - artW) / 2;
      const artTop = (h - artH) / 2;

      const ox = artLeft + artW * 0.5005;
      const oy = artTop + artH * 0.633;

      const g0Left = artLeft + gap.offsetLeft;
      const g0Top = artTop + gap.offsetTop;
      const g0Right = g0Left + gap.offsetWidth;
      const g0Bottom = g0Top + gap.offsetHeight;

      const altarEl = altarChapterRef.current;
      const altarTop = altarEl ? altarEl.offsetTop : h * 4.4;

      geo = { w, h, ox, oy, g0Left, g0Top, g0Right, g0Bottom, altarTop };
    };

    let rafId = 0;

    const applyFrame = () => {
      rafId = 0;
      const vh = Math.max(window.innerHeight || geo.h || 800, 1);
      const mainRect = main.getBoundingClientRect();
      const t = Math.max(0, -mainRect.top / vh);
      const tEnd = Math.max(1, (mainRect.height - vh) / vh);
      const altarTriggerT = Math.max(2.6, (geo.altarTop - vh * 0.85) / vh);

      if (reducedMotion) {
        const inside = t >= 0.8;
        const atAltar = t >= altarTriggerT + 0.15;
        const floorO = ramp(t, Math.max(0, tEnd - 0.5), tEnd);

        main.style.setProperty("--s", "1");
        main.style.setProperty("--ext-o", inside ? "0" : "1");
        main.style.setProperty("--halo-o", "0.55");
        main.style.setProperty("--int-o", inside ? "1" : "0");
        main.style.setProperty("--int-s", "1");
        main.style.setProperty("--veil-o", "0");
        main.style.setProperty("--altar-o", atAltar ? "1" : "0");
        main.style.setProperty("--altar-s", "1");
        main.style.setProperty("--floor-o", floorO.toFixed(4));
        main.style.setProperty("--hero-out", "0");
        interior.style.clipPath = "none";
        exteriorVisibleRef.current = !inside;
        return;
      }

      const isMobile = geo.w <= 640;
      const heroOut = ramp(t, 0.1, 0.55);
      const s = 1 + (isMobile ? 1.0 : 1.6) * inCubic(ramp(t, 0.08, 1.55));
      const haloO = 0.45 + 0.55 * ramp(t, 0.08, 1.0);
      const intO = ramp(t, 0.55, 0.9);
      const g = inOutSine(isMobile ? ramp(t, 0.7, 1.5) : ramp(t, 0.85, 1.75));
      const veilO = 0.55 * bell(t, 1.1, 1.4, 1.9);
      const extO = 1 - ramp(t, 1.35, 1.8);
      const intS = 1 + (isMobile ? 0.12 : 0.18) * ramp(t, 1.0, Math.max(4.6, tEnd));
      const altarO = ramp(t, altarTriggerT, altarTriggerT + 0.75);
      const altarS = 1 + 0.06 * ramp(t, altarTriggerT, Math.max(altarTriggerT + 1.4, tEnd));
      const floorO = ramp(t, Math.max(0, tEnd - 0.55), tEnd);

      // Compute the zoomed door opening G = O + (G0 - O) * s
      const gLeft = geo.ox + (geo.g0Left - geo.ox) * s;
      const gRight = geo.ox + (geo.g0Right - geo.ox) * s;
      const gTop = geo.oy + (geo.g0Top - geo.oy) * s;
      const gBottom = geo.oy + (geo.g0Bottom - geo.oy) * s;

      // Oversized target frame C ensures top arch corners stay well past the viewport on phones
      const cLeft = -0.2 * geo.w;
      const cRight = 1.2 * geo.w;
      const cTop = -0.75 * geo.w;
      const cBottom = 1.1 * geo.h;

      const rLeft = lerp(gLeft, cLeft, g);
      const rRight = lerp(gRight, cRight, g);
      const rTop = lerp(gTop, cTop, g);
      const rBottom = lerp(gBottom, cBottom, g);

      const dx = (gLeft + gRight) / 2;
      const dy = (gTop + gBottom) / 2;

      main.style.setProperty("--hero-out", heroOut.toFixed(4));
      main.style.setProperty("--s", s.toFixed(4));
      main.style.setProperty("--halo-o", haloO.toFixed(4));
      main.style.setProperty("--int-o", intO.toFixed(4));
      main.style.setProperty("--veil-o", veilO.toFixed(4));
      main.style.setProperty("--ext-o", extO.toFixed(4));
      main.style.setProperty("--int-s", intS.toFixed(4));
      main.style.setProperty("--altar-o", altarO.toFixed(4));
      main.style.setProperty("--altar-s", altarS.toFixed(4));
      main.style.setProperty("--floor-o", floorO.toFixed(4));
      main.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      main.style.setProperty("--dy", `${dy.toFixed(1)}px`);

      if (g >= 0.992) {
        interior.style.clipPath = "none";
      } else {
        const insetTop = rTop.toFixed(1);
        const insetRight = (geo.w - rRight).toFixed(1);
        const insetBottom = (geo.h - rBottom).toFixed(1);
        const insetLeft = rLeft.toFixed(1);
        const rad = Math.max(0, (rRight - rLeft) / 2).toFixed(1);
        interior.style.clipPath = `inset(${insetTop}px ${insetRight}px ${insetBottom}px ${insetLeft}px round ${rad}px ${rad}px 0 0)`;
      }

      exteriorVisibleRef.current = extO > 0.01;
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(applyFrame);
    };

    const onResize = () => {
      measure();
      schedule();
    };

    measure();
    applyFrame();

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(onResize);
      ro.observe(main);
      ro.observe(stage);
      ro.observe(artboard);
      if (altarChapterRef.current) ro.observe(altarChapterRef.current);
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      ro?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [mainRef, stageRef, artboardRef, gapRef, interiorRef, altarChapterRef, exteriorVisibleRef]);
}
