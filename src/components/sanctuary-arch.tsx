import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent,
} from "react";
import { cn } from "@/lib/utils";

type Pt = [number, number];
type Sample = { u: number; v: number; nu: number; nv: number };
type Spring = { x: number; v: number; t: number };

const COS45 = Math.SQRT1_2;
const K_ISO = 0.5;
const Z_ISO = Math.sqrt(1 - K_ISO * K_ISO);
const S = 1.82;
const A = S * COS45;
const B = S * K_ISO * COS45;
const C = S * Z_ISO;
// Exact angle on an (x, z) arch crown where screen tangent matches the 2:1 y-extrusion vector.
const PHI_TAN = Math.atan(C / (2 * B));

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const r2 = (n: number) => Math.round(n * 100) / 100;

function poly(pts: Pt[]): string {
  if (!pts.length) return "";
  return `M${pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join("L")}Z`;
}

function open(pts: Pt[]): string {
  if (!pts.length) return "";
  return `M${pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join("L")}`;
}

function seg(a: Pt, b: Pt): string {
  return `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`;
}

function hull(points: Pt[]): Pt[] {
  const pts = [...points].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  if (pts.length <= 2) return pts;
  const cross = (o: Pt, a: Pt, b: Pt) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Pt[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper: Pt[] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i]!;
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

function rrect(x0: number, y0: number, x1: number, y1: number, r: number, steps = 5): Sample[] {
  const rad = Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2);
  const corners: [number, number, number][] = [
    [x1 - rad, y1 - rad, 0],
    [x0 + rad, y1 - rad, Math.PI / 2],
    [x0 + rad, y0 + rad, Math.PI],
    [x1 - rad, y0 + rad, (3 * Math.PI) / 2],
  ];
  const out: Sample[] = [];
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= steps; i++) {
      const ang = start + (i / steps) * (Math.PI / 2);
      const nu = Math.cos(ang);
      const nv = Math.sin(ang);
      out.push({ u: cx + rad * nu, v: cy + rad * nv, nu, nv });
    }
  }
  return out;
}

function circRing(cx: number, cy: number, radius: number, steps = 28): Sample[] {
  const out: Sample[] = [];
  for (let i = 0; i < steps; i++) {
    const ang = (i / steps) * Math.PI * 2;
    const nu = Math.cos(ang);
    const nv = Math.sin(ang);
    out.push({ u: cx + radius * nu, v: cy + radius * nv, nu, nv });
  }
  return out;
}

function frontRun(ring: Sample[]): Sample[] {
  // Camera looks from (+x, +y), so samples with nu + nv >= 0 face the viewer.
  const front = (s: Sample) => s.nu + s.nv >= -0.02;
  const n = ring.length;
  let start = 0;
  for (let i = 0; i < n; i++) {
    if (!front(ring[(i - 1 + n) % n]!) && front(ring[i]!)) {
      start = i;
      break;
    }
  }
  const out: Sample[] = [];
  for (let k = 0; k < n; k++) {
    const s = ring[(start + k) % n]!;
    if (!front(s)) break;
    out.push(s);
  }
  return out;
}

// Compute static scene geometry once at module load (2:1 isometric centred in 400 × 320).
const SCENE = (() => {
  const raw = (x: number, y: number, z: number): Pt => [A * (x - y), B * (x + y) - C * z];
  const boundsPts: [number, number, number][] = [
    [-68, -36, -12],
    [68, 30, -12],
    [-68, 30, 0],
    [68, -36, 0],
    [-50, 14, 86],
    [50, -18, 86],
  ];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y, z] of boundsPts) {
    const [sx, sy] = raw(x, y, z);
    if (sx < minX) minX = sx;
    if (sx > maxX) maxX = sx;
    if (sy < minY) minY = sy;
    if (sy > maxY) maxY = sy;
  }
  const cx = 200 - (minX + maxX) / 2;
  const cy = 164 - (minY + maxY) / 2;
  const P = (x: number, y: number, z: number): Pt => [cx + A * (x - y), cy + B * (x + y) - C * z];
  const ringAt = (ring: Sample[], z: number): Pt[] => ring.map((s) => P(s.u, s.v, z));

  // Three stepped threshold plinths (lowest foundation -> middle step -> sanctuary floor).
  const plinthSpecs = [
    { x0: -68, y0: -36, x1: 68, y1: 30, z0: -12, z1: -8, r: 6, b: 2.0 },
    { x0: -61, y0: -32, x1: 61, y1: 23, z0: -8, z1: -4, r: 5, b: 1.8 },
    { x0: -54, y0: -28, x1: 54, y1: 16, z0: -4, z1: 0, r: 4, b: 1.6 },
  ];
  const plinths = plinthSpecs.map((s) => {
    const outer = rrect(s.x0, s.y0, s.x1, s.y1, s.r, 5);
    const inner = rrect(s.x0 + s.b, s.y0 + s.b, s.x1 - s.b, s.y1 - s.b, s.r - s.b, 5);
    return {
      sil: poly(hull(ringAt(outer, s.z0).concat(ringAt(outer, s.z1)))),
      crease: open(ringAt(frontRun(inner), s.z1)),
    };
  });

  // Quiet turned sanctuary alcove lamp bowl centred inside the inner threshold alcove.
  const lx = 0;
  const ly = -15.5;
  const footBase = circRing(lx, ly, 5.2, 24);
  const footTop = circRing(lx, ly, 4.0, 24);
  const bowlLow = circRing(lx, ly, 4.4, 28);
  const bowlRim = circRing(lx, ly, 8.4, 28);
  const bowlInnerRim = circRing(lx, ly, 6.2, 28);
  const bowlWell = circRing(lx, ly, 3.0, 20);

  const lamp = {
    footSil: poly(hull(ringAt(footBase, 0).concat(ringAt(footTop, 2.2)))),
    bowlSil: poly(hull(ringAt(bowlLow, 2.0).concat(ringAt(bowlRim, 7.8)))),
    rimOuterCrease: open(ringAt(frontRun(circRing(lx, ly, 7.4, 28)), 7.8)),
    innerRimHi: poly(ringAt(bowlInnerRim, 7.6)),
    wellCrease: open(ringAt(frontRun(bowlWell), 7.1)),
  };

  // Three concentric rounded arch ribs painted back-to-front with non-uniform resting breath gaps.
  const ribSpecs = [
    { rIn: 22, rOut: 31, zSpring: 27, yBack: -11.6, yFront: -6.2 },
    { rIn: 31, rOut: 40, zSpring: 29, yBack: -3.6, yFront: 1.8 },
    { rIn: 40, rOut: 49, zSpring: 31, yBack: 5.0, yFront: 10.8 },
  ];

  const sampleArch = (
    r: number,
    zSpring: number,
    y: number,
    phi0: number,
    phi1: number,
    n: number,
  ) => {
    const pts: Pt[] = [];
    for (let i = 0; i <= n; i++) {
      const phi = phi0 + (i / n) * (phi1 - phi0);
      pts.push(P(-r * Math.cos(phi), y, zSpring + r * Math.sin(phi)));
    }
    return pts;
  };

  const fullArchPts = (r: number, zSpring: number, y: number): Pt[] => [
    P(-r, y, 0),
    ...sampleArch(r, zSpring, y, 0, Math.PI, 32),
    P(r, y, 0),
  ];

  const ribs = ribSpecs.map((s) => {
    const { rIn, rOut, zSpring, yBack, yFront } = s;
    const outerFront = fullArchPts(rOut, zSpring, yFront);
    const innerFront = fullArchPts(rIn, zSpring, yFront);

    // 1. Extrados & right pier side depth plate (from tangent phi* over crown down right pier).
    const extFront = [
      ...sampleArch(rOut, zSpring, yFront, PHI_TAN, Math.PI, 20),
      P(rOut, yFront, 0),
    ];
    const extBack = [...sampleArch(rOut, zSpring, yBack, PHI_TAN, Math.PI, 20), P(rOut, yBack, 0)];
    const extradosPlate = poly([...extFront, ...extBack.slice().reverse()]);

    // 2. Intrados reveal plate visible inside the left pier and lower-left arch haunch.
    const intFront = [P(-rIn, yFront, 0), ...sampleArch(rIn, zSpring, yFront, 0, PHI_TAN, 14)];
    const intBack = [P(-rIn, yBack, 0), ...sampleArch(rIn, zSpring, yBack, 0, PHI_TAN, 14)];
    const intradosPlate = poly([...intFront, ...intBack.slice().reverse()]);

    // 3. Opaque front arch face with arched doorway cutout (evenodd).
    const frontFacePlate = `${poly(outerFront)} ${poly(innerFront.slice().reverse())}`;

    // 4. Unified 3D silhouette (outer hull contour + doorway opening + visible intrados reveal edge).
    const outerSilPts: Pt[] = [
      P(-rOut, yFront, 0),
      ...sampleArch(rOut, zSpring, yFront, 0, PHI_TAN, 14),
      ...sampleArch(rOut, zSpring, yBack, PHI_TAN, Math.PI, 20),
      P(rOut, yBack, 0),
      P(rOut, yFront, 0),
    ];
    const silPath = [
      open(outerSilPts),
      seg(P(-rOut, yFront, 0), P(-rIn, yFront, 0)),
      seg(P(rIn, yFront, 0), P(rOut, yFront, 0)),
      open(innerFront),
    ].join(" ");
    const intradosSilPath = open(intBack);
    const intradosFloorSeam = seg(P(-rIn, yFront, 0), P(-rIn, yBack, 0));

    // 5. Inner stone seam & impost marks (--hairline-crease).
    const rCrease = rOut - 2.2;
    const archCrease = open([
      P(-rCrease, yFront, 1.5),
      ...sampleArch(rCrease, zSpring, yFront, 0, Math.PI, 28),
      P(rCrease, yFront, 1.5),
    ]);
    const impostMarks = [
      seg(P(-rOut + 1.4, yFront, zSpring), P(-rIn - 1.4, yFront, zSpring)),
      seg(P(rIn + 1.4, yFront, zSpring), P(rOut - 1.4, yFront, zSpring)),
    ].join(" ");

    return {
      ...s,
      yMid: (yBack + yFront) / 2,
      extradosPlate,
      intradosPlate,
      intradosSilPath,
      intradosFloorSeam,
      frontFacePlate,
      silPath,
      creasePath: `${archCrease} ${impostMarks}`,
    };
  });

  return { cx, cy, plinths, lamp, ribs };
})();

function stepSpring(sp: Spring, dt: number): boolean {
  // Canonical Hairline continuous spring: k = 100, c = 18, m = 1.
  const force = 100 * (sp.t - sp.x) - 18 * sp.v;
  sp.v += force * dt;
  sp.x += sp.v * dt;
  if (Math.abs(sp.t - sp.x) < 0.004 && Math.abs(sp.v) < 0.004) {
    sp.x = sp.t;
    sp.v = 0;
    return false;
  }
  return true;
}

function hitRestBand(vx: number, vy: number): number | null {
  // Test front-to-back against fixed rest planes only (Rule 01: hit areas never move).
  for (let i = SCENE.ribs.length - 1; i >= 0; i--) {
    const rib = SCENE.ribs[i]!;
    const x = (vx - SCENE.cx) / A + rib.yMid;
    const z = (SCENE.cy + B * (x + rib.yMid) - vy) / C;
    if (z < -2) continue;
    if (z <= rib.zSpring) {
      const ax = Math.abs(x);
      if (ax >= rib.rIn - 2.5 && ax <= rib.rOut + 2.5) return i;
    } else {
      const rho = Math.hypot(x, z - rib.zSpring);
      if (rho >= rib.rIn - 2.5 && rho <= rib.rOut + 2.5) return i;
    }
  }
  return null;
}

function ribTargets(active: number | null): [Pt, Pt, Pt] {
  // Parting offsets [dy, dz] in world units, strictly clamped within [-5, +5] (Rule 03).
  if (active === 0) {
    return [
      [-1.8, 3.0],
      [2.2, 0],
      [4.2, 0],
    ];
  }
  if (active === 1) {
    return [
      [-2.8, 0],
      [0, 3.0],
      [3.4, 0],
    ];
  }
  if (active === 2) {
    return [
      [-3.4, 0],
      [-1.6, 0],
      [2.2, 2.6],
    ];
  }
  return [
    [0, 0],
    [0, 0],
    [0, 0],
  ];
}

export function SanctuaryArch({ className }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const ribGroupRefs = useRef<(SVGGElement | null)[]>([null, null, null]);
  const [hoveredRib, setHoveredRib] = useState<number | null>(null);

  const springsRef = useRef<{ dy: Spring; dz: Spring }[]>([
    { dy: { x: 0, v: 0, t: 0 }, dz: { x: 0, v: 0, t: 0 } },
    { dy: { x: 0, v: 0, t: 0 }, dz: { x: 0, v: 0, t: 0 } },
    { dy: { x: 0, v: 0, t: 0 }, dz: { x: 0, v: 0, t: 0 } },
  ]);
  const lastDrawnRef = useRef<Pt[]>([
    [0, 0],
    [0, 0],
    [0, 0],
  ]);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const visibleRef = useRef<boolean>(true);
  const reducedMotionRef = useRef<boolean>(false);

  const stopLoop = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    lastTimeRef.current = 0;
  };

  const applyRestPose = () => {
    for (let i = 0; i < 3; i++) {
      const sp = springsRef.current[i]!;
      sp.dy.x = 0;
      sp.dy.v = 0;
      sp.dy.t = 0;
      sp.dz.x = 0;
      sp.dz.v = 0;
      sp.dz.t = 0;
      lastDrawnRef.current[i] = [0, 0];
      ribGroupRefs.current[i]?.removeAttribute("transform");
    }
  };

  const wakeLoop = () => {
    if (rafRef.current || !visibleRef.current || reducedMotionRef.current) return;

    const tick = (now: number) => {
      if (!visibleRef.current || reducedMotionRef.current) {
        rafRef.current = 0;
        lastTimeRef.current = 0;
        return;
      }
      const dt = lastTimeRef.current ? Math.min(0.05, (now - lastTimeRef.current) / 1000) : 1 / 60;
      lastTimeRef.current = now;

      let moving = false;
      for (let i = 0; i < 3; i++) {
        const sp = springsRef.current[i]!;
        const m1 = stepSpring(sp.dy, dt);
        const m2 = stepSpring(sp.dz, dt);
        if (m1 || m2) moving = true;

        const dy = clamp(sp.dy.x, -5, 5);
        const dz = clamp(sp.dz.x, -5, 5);
        const tx = r2(-A * dy);
        const ty = r2(B * dy - C * dz);
        const prev = lastDrawnRef.current[i]!;
        if (tx !== prev[0] || ty !== prev[1]) {
          lastDrawnRef.current[i] = [tx, ty];
          const el = ribGroupRefs.current[i];
          if (el) {
            if (tx === 0 && ty === 0) el.removeAttribute("transform");
            else el.setAttribute("transform", `translate(${tx} ${ty})`);
          }
        }
      }

      if (moving) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
        lastTimeRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || typeof window === "undefined") return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = media.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      if (e.matches) {
        stopLoop();
        applyRestPose();
        setHoveredRib(null);
      }
    };
    media.addEventListener("change", onMotionChange);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          visibleRef.current = entry.isIntersecting;
          if (!entry.isIntersecting) stopLoop();
        },
        { threshold: 0.05 },
      );
      observer.observe(svg);
    }

    return () => {
      stopLoop();
      media.removeEventListener("change", onMotionChange);
      observer?.disconnect();
    };
  }, []);

  function retarget(nextActive: number | null) {
    setHoveredRib((prev) => (prev === nextActive ? prev : nextActive));
    if (reducedMotionRef.current) return;
    const targets = ribTargets(nextActive);
    for (let i = 0; i < 3; i++) {
      springsRef.current[i]!.dy.t = clamp(targets[i]![0], -5, 5);
      springsRef.current[i]!.dz.t = clamp(targets[i]![1], -5, 5);
    }
    wakeLoop();
  }

  function handleClientPoint(clientX: number, clientY: number) {
    if (reducedMotionRef.current || !Number.isFinite(clientX) || !Number.isFinite(clientY)) return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const vx = ((clientX - rect.left) / rect.width) * 400;
    const vy = ((clientY - rect.top) / rect.height) * 320;
    retarget(hitRestBand(vx, vy));
  }

  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    handleClientPoint(event.clientX, event.clientY);
  }

  function handleMouseMove(event: ReactMouseEvent<SVGSVGElement>) {
    if (typeof window !== "undefined" && "PointerEvent" in window) return;
    handleClientPoint(event.clientX, event.clientY);
  }

  function handlePointerLeave() {
    retarget(null);
  }

  function handleMouseLeave() {
    if (typeof window !== "undefined" && "PointerEvent" in window) return;
    retarget(null);
  }

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 320"
      aria-hidden="true"
      focusable="false"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn("sanctuary-arch block h-auto w-full select-none", className)}
    >
      <g>
        {SCENE.plinths.map((plinth, index) => (
          <g key={`plinth-${index}`}>
            <path d={plinth.sil} className="arch-plate arch-sil" />
            <path d={plinth.crease} className="arch-crease" />
          </g>
        ))}

        <g>
          <path d={SCENE.lamp.footSil} className="arch-plate arch-sil" />
          <path d={SCENE.lamp.bowlSil} className="arch-plate arch-sil" />
          <path d={SCENE.lamp.rimOuterCrease} className="arch-crease" />
          <path d={SCENE.lamp.wellCrease} className="arch-crease" />
          <path
            d={SCENE.lamp.innerRimHi}
            className={hoveredRib === null ? "arch-rim arch-hi" : "arch-rim arch-sil"}
          />
        </g>

        {SCENE.ribs.map((rib, index) => (
          <g
            key={`rib-${index}`}
            ref={(el) => {
              ribGroupRefs.current[index] = el;
            }}
          >
            <path d={rib.extradosPlate} className="arch-plate-fill" />
            <path d={rib.intradosPlate} className="arch-plate-fill" />
            <path d={rib.intradosFloorSeam} className="arch-crease" />
            <path
              d={rib.intradosSilPath}
              className={hoveredRib === index ? "arch-outline arch-hi" : "arch-outline arch-sil"}
            />
            <path d={rib.frontFacePlate} fillRule="evenodd" className="arch-plate-fill" />
            <path d={rib.creasePath} className="arch-crease" />
            <path
              d={rib.silPath}
              className={hoveredRib === index ? "arch-outline arch-hi" : "arch-outline arch-sil"}
            />
          </g>
        ))}
      </g>
    </svg>
  );
}
