// Scroll-linked graceful Kerala backwater egrets and expanding hairline water ripple.
// All positions derive from the parent stage's `--p` CSS variable (0..1), so motion is
// 60fps GPU-accelerated transform/opacity only and stays perfectly still under reduced-motion.

const EGRETS = [
  { id: "egret-lead", x: 18, y: 26, scale: 1.05, dx: 240, dy: -46, delay: "0s", mobile: true },
  { id: "egret-two", x: 30, y: 20, scale: 0.82, dx: 200, dy: -36, delay: "0.45s", mobile: true },
  { id: "egret-three", x: 10, y: 34, scale: 0.72, dx: 185, dy: -28, delay: "0.9s", mobile: true },
  { id: "egret-four", x: 42, y: 30, scale: 0.64, dx: 165, dy: -32, delay: "0.25s", mobile: false },
  { id: "egret-five", x: 24, y: 15, scale: 0.54, dx: 150, dy: -22, delay: "0.7s", mobile: false },
] as const;

export function DawnFigures() {
  return (
    <div className="dawn-figures" aria-hidden="true">
      {/* Drifting celadon mist veil across the distant backwater horizon */}
      <div className="dawn-mist-layer" />

      {/* Gliding hairline Kerala egrets tied to scroll progress --p */}
      <div className="dawn-egrets-layer">
        {EGRETS.map((bird) => (
          <div
            key={bird.id}
            className={`dawn-egret ${bird.mobile ? "" : "dawn-egret-desktop-only"}`}
            style={
              {
                left: `${bird.x}%`,
                top: `${bird.y}%`,
                "--dx": `${bird.dx}px`,
                "--dy": `${bird.dy}px`,
                "--s": bird.scale,
              } as React.CSSProperties
            }
          >
            <svg
              viewBox="0 0 64 28"
              width="58"
              height="26"
              fill="none"
              className="dawn-egret-svg"
              style={{ animationDelay: bird.delay }}
            >
              {/* Graceful S-curved neck + swept wings in hairline ink */}
              <path
                d="M6 17 C16 14, 24 13, 33 14 C40 15, 47 13, 55 12 C57 12, 59 12.5, 61 13"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
              <path
                className="dawn-egret-wing-back"
                d="M27 14 C29 6, 36 2, 46 3 C39 7, 35 10, 33 14"
                stroke="currentColor"
                strokeWidth="1.15"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                className="dawn-egret-wing-front"
                d="M25 14 C21 5, 13 3, 4 6 C13 9, 19 12, 24 15"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        ))}
      </div>

      {/* Expanding concentric hairline water ripples on the dawn reflection */}
      <svg className="dawn-ripples" viewBox="0 0 400 120" fill="none">
        <ellipse
          cx="200"
          cy="60"
          rx="58"
          ry="11"
          className="dawn-ripple dawn-ripple-1"
          stroke="currentColor"
          strokeWidth="1"
        />
        <ellipse
          cx="200"
          cy="60"
          rx="112"
          ry="21"
          className="dawn-ripple dawn-ripple-2"
          stroke="currentColor"
          strokeWidth="0.9"
        />
        <ellipse
          cx="200"
          cy="60"
          rx="172"
          ry="32"
          className="dawn-ripple dawn-ripple-3"
          stroke="currentColor"
          strokeWidth="0.75"
        />
      </svg>
    </div>
  );
}
