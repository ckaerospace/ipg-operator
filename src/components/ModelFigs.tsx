/** Hand-drawn SVG from the live geometry and identities. No stock art. */

import type { ReactNode } from "react";

const AXIS = "var(--muted)";
const INK = "var(--text)";
const TEAL = "var(--teal)";
const GRID = "var(--line)";
const PLOT = "var(--plot)";
const FONT = "var(--font)";

function FigFrame({
  id,
  title,
  children,
  viewBox,
  caption,
}: {
  id: string;
  title: string;
  children: ReactNode;
  viewBox: string;
  caption: string;
}) {
  return (
    <figure className="fig">
      <svg viewBox={viewBox} role="img" aria-labelledby={`${id}-title ${id}-cap`}>
        <title id={`${id}-title`}>{title}</title>
        {children}
      </svg>
      <figcaption className="fig-cap" id={`${id}-cap`}>
        {caption}
      </figcaption>
    </figure>
  );
}

/** Remote CEA rocket → frozen exit. T0 is exit T, not chamber. */
export function FigCeaExit() {
  return (
    <FigFrame
      id="fig-cea"
      title="Remote CEA rocket stations ending at a frozen exit"
      viewBox="0 0 640 220"
      caption="Fig. 1. The thesis modelling chain (thesis Fig. 4.4). The generator is a NASA CEA rocket chamber: pinj and hinj (or pinj and ṁ) at the chamber, equilibrium through throat and nozzle to the exit. The exit state T0, U0, n0, R, MW and mole fractions xi is frozen and seeds the collisionless jet. T0 is the exit temperature, not the chamber temperature."
    >
      <rect x="18" y="48" width="122" height="112" rx="6" fill={PLOT} stroke={INK} strokeWidth="1.6" />
      <text x="79" y="88" textAnchor="middle" fill={INK} fontFamily={FONT} fontSize="13" fontWeight="650">
        chamber
      </text>
      <text x="79" y="110" textAnchor="middle" fill={AXIS} fontFamily={FONT} fontSize="12">
        pinj, hinj
      </text>
      <text x="79" y="128" textAnchor="middle" fill={AXIS} fontFamily={FONT} fontSize="12">
        ṁ or assigned h
      </text>

      <path d="M140 104 L198 104 L198 88 L248 72 L248 136 L198 120 L198 104" fill={PLOT} stroke={INK} strokeWidth="1.6" />
      <line x1="198" y1="88" x2="198" y2="120" stroke={TEAL} strokeWidth="2.2" />
      <text x="198" y="80" textAnchor="middle" fill={TEAL} fontFamily={FONT} fontSize="11">
        Dt
      </text>
      <text x="168" y="168" textAnchor="middle" fill={AXIS} fontFamily={FONT} fontSize="11">
        Dc
      </text>

      <path d="M248 72 L360 52 L360 156 L248 136 Z" fill={PLOT} stroke={INK} strokeWidth="1.6" />
      <line x1="360" y1="52" x2="360" y2="156" stroke={TEAL} strokeWidth="2.4" />
      <text x="360" y="44" textAnchor="middle" fill={TEAL} fontFamily={FONT} fontSize="11">
        De
      </text>
      <text x="304" y="112" textAnchor="middle" fill={AXIS} fontFamily={FONT} fontSize="12">
        rocket
      </text>

      <rect x="400" y="40" width="220" height="128" rx="6" fill={PLOT} stroke={TEAL} strokeWidth="1.8" />
      <text x="510" y="68" textAnchor="middle" fill={TEAL} fontFamily={FONT} fontSize="13" fontWeight="650">
        frozen exit
      </text>
      <text x="510" y="92" textAnchor="middle" fill={INK} fontFamily={FONT} fontSize="13">
        T0, U0, n0
      </text>
      <text x="510" y="114" textAnchor="middle" fill={INK} fontFamily={FONT} fontSize="13">
        R, MW, xi
      </text>
      <text x="510" y="140" textAnchor="middle" fill={AXIS} fontFamily={FONT} fontSize="12">
        T0 is exit T, not chamber
      </text>

      <path d="M370 104 L396 104" stroke={TEAL} strokeWidth="1.6" markerEnd="url(#cea-arrow)" />
      <defs>
        <marker id="cea-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={TEAL} />
        </marker>
      </defs>
      <text x="320" y="200" textAnchor="middle" fill={AXIS} fontFamily={FONT} fontSize="12">
        H = De / 2 applied as a planar slit half-height
      </text>
    </FigFrame>
  );
}

/** Khasawneh–Cai slit: θ1=atan2(Y−H,X), θ2=atan2(Y+H,X). */
export function FigSlit() {
  const ox = 92;
  const oy = 158;
  const H = 62;
  const X = 286;
  const Y = 88;
  const px = ox + X;
  const py = oy - Y;
  const upX = ox;
  const upY = oy - H;
  const loX = ox;
  const loY = oy + H;
  const axisEnd = ox + 430;
  const th1 = Math.atan2(Y - H, X);
  const th2 = Math.atan2(Y + H, X);
  const r1 = 54;
  const r2 = 54;
  const arcAt = (lx: number, ly: number, th: number, r: number) => {
    const x1 = lx + r;
    const y1 = ly;
    const x2 = lx + r * Math.cos(th);
    const y2 = ly - r * Math.sin(th);
    const large = Math.abs(th) > Math.PI ? 1 : 0;
    const sweep = th > 0 ? 0 : 1;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} ${sweep} ${x2} ${y2}`;
  };
  const t1x = upX + (r1 + 14) * Math.cos(th1 / 2);
  const t1y = upY - (r1 + 14) * Math.sin(th1 / 2);
  const t2x = loX + (r2 + 16) * Math.cos(th2 / 2);
  const t2y = loY - (r2 + 16) * Math.sin(th2 / 2);

  return (
    <FigFrame
      id="fig-slit"
      title="Planar slit of half-height H with viewing angles theta1 and theta2"
      viewBox="0 0 640 310"
      caption="Fig. 2. Planar slit (thesis Fig. 4.7). Half-height H = De/2 (round IPG exit applied as a slit). From a field point (X, Y) the lips are at angles θ1 = atan2(Y − H, X) and θ2 = atan2(Y + H, X), each measured from +X at that lip. The jet is planar, not axisymmetric. Downstream only: X > 0."
    >
      <line x1={ox - 24} y1={oy} x2={axisEnd} y2={oy} stroke={AXIS} strokeWidth="1.1" />
      <line x1={ox} y1={oy - 128} x2={ox} y2={oy + 128} stroke={AXIS} strokeWidth="1.1" />
      <text x={axisEnd - 8} y={oy + 16} fill={AXIS} fontFamily={FONT} fontSize="13">
        X
      </text>
      <text x={ox - 18} y={oy - 132} fill={AXIS} fontFamily={FONT} fontSize="13">
        Y
      </text>

      <rect x={ox - 10} y={upY} width="10" height={2 * H} fill={TEAL} />
      <line x1={ox} y1={upY} x2={ox} y2={loY} stroke={TEAL} strokeWidth="3.2" />
      <circle cx={ox} cy={upY} r="3.2" fill={TEAL} />
      <circle cx={ox} cy={loY} r="3.2" fill={TEAL} />
      <text x={ox - 16} y={upY - 8} textAnchor="end" fill={TEAL} fontFamily={FONT} fontSize="13">
        +H
      </text>
      <text x={ox - 16} y={loY + 16} textAnchor="end" fill={TEAL} fontFamily={FONT} fontSize="13">
        -H
      </text>
      <text x={ox + 16} y={oy - 6} fill={TEAL} fontFamily={FONT} fontSize="12">
        slit
      </text>

      <line x1={upX} y1={upY} x2={upX + 70} y2={upY} stroke={GRID} strokeWidth="1" strokeDasharray="3 3" />
      <line x1={loX} y1={loY} x2={loX + 70} y2={loY} stroke={GRID} strokeWidth="1" strokeDasharray="3 3" />
      <line x1={upX} y1={upY} x2={px} y2={py} stroke={INK} strokeWidth="1.35" />
      <line x1={loX} y1={loY} x2={px} y2={py} stroke={INK} strokeWidth="1.35" />

      <path d={arcAt(upX, upY, th1, r1)} fill="none" stroke={TEAL} strokeWidth="1.5" />
      <path d={arcAt(loX, loY, th2, r2)} fill="none" stroke={TEAL} strokeWidth="1.5" />
      <text x={t1x + 4} y={t1y + 4} fill={TEAL} fontFamily={FONT} fontSize="14">
        θ1
      </text>
      <text x={t2x + 4} y={t2y + 4} fill={TEAL} fontFamily={FONT} fontSize="14">
        θ2
      </text>

      <circle cx={px} cy={py} r="5" fill={INK} />
      <text x={px + 10} y={py - 8} fill={INK} fontFamily={FONT} fontSize="14" fontWeight="650">
        (X, Y)
      </text>
      <text x={ox + 200} y={oy + 36} fill={AXIS} fontFamily={FONT} fontSize="12">
        H = De/2
      </text>
    </FigFrame>
  );
}

/** Map identity ṁ = k(h)·pinj. Axes: pinj 0→family max, hinj from the CEA sweep. */
export function FigMap() {
  const l = 72;
  const t = 24;
  const w = 430;
  const h = 230;
  const k = (hv: number) => 1 / (0.72 + 0.55 * hv);
  const traces = [0.22, 0.4, 0.62];
  const hs = Array.from({ length: 24 }, (_, i) => i / 23);
  return (
    <FigFrame
      id="fig-map"
      title="Characteristics map identity mdot equals k of h times pinj"
      viewBox="0 0 640 320"
      caption="Fig. 3. Schematic, not data. At constant ṁ the chamber pressure rises with hinj, as in the thesis characteristics field (Fig. 5.1). The Map tab draws these ṁ isolines from one CEA hinj sweep at a reference pinj, using ṁ ≈ k(h)·pinj with k = ṁ(h, pinj_ref)/pinj_ref."
    >
      <rect x={l} y={t} width={w} height={h} fill={PLOT} stroke={INK} strokeWidth="1.4" />
      <line x1={l} y1={t + h} x2={l + w} y2={t + h} stroke={INK} strokeWidth="1.4" />
      <line x1={l} y1={t} x2={l} y2={t + h} stroke={INK} strokeWidth="1.4" />
      <text x={l + w / 2} y={t + h + 28} textAnchor="middle" fill={AXIS} fontFamily={FONT} fontSize="13">
        pinj (0 → family max)
      </text>
      <text
        x={l - 36}
        y={t + h / 2}
        fill={AXIS}
        fontFamily={FONT}
        fontSize="13"
        transform={`rotate(-90 ${l - 36} ${t + h / 2})`}
      >
        hinj
      </text>
      {traces.map((mdot, idx) => {
        const pts = hs
          .map((hv) => {
            const p = mdot / k(hv);
            const x = l + Math.min(0.96, p) * w;
            const y = t + h - hv * h;
            return `${x},${y}`;
          })
          .join(" ");
        return <polyline key={mdot} points={pts} fill="none" stroke={TEAL} strokeWidth={idx === 1 ? 2.1 : 1.4} strokeOpacity={0.45 + idx * 0.2} />;
      })}
      <text x={l + w - 12} y={t + 22} textAnchor="end" fill={TEAL} fontFamily={FONT} fontSize="12">
        ṁ = k(h) · pinj
      </text>
    </FigFrame>
  );
}
