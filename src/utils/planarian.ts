/** Procedural planarian geometry (pure, deterministic). Local frame: tail at x=0, head at x=length. */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Relative width (0..1+) along the body, u = 0 (tail tip) .. 1 (head tip), with head auricles. */
export function widthProfile(u: number): number {
  const x = clamp01(u);
  let base: number;
  if (x < 0.6) base = Math.sin((Math.PI / 2) * Math.pow(x / 0.6, 0.8));
  else if (x < 0.8) base = 1 - 0.1 * ((x - 0.6) / 0.2);
  else base = 0.9 * (1 - Math.pow((x - 0.8) / 0.2, 1.7));
  const auricle = 0.3 * Math.exp(-Math.pow((x - 0.865) / 0.028, 2));
  return Math.max(0, base + auricle);
}

export interface PlanarianParams {
  length: number;
  thickness: number;
  /** Phase of the travelling wave (radians): drive it with the frame for swimming. */
  phase: number;
  /** Lateral wiggle amplitude in px (0 = straight). */
  amplitude: number;
  segments?: number;
}

export interface BodyPoint {
  x: number;
  y: number;
  /** Unit normal. */
  nx: number;
  ny: number;
  /** Full local width in px. */
  width: number;
}

export interface PlanarianGeometry {
  outline: Array<[number, number]>;
  center: Array<[number, number]>;
  at: (u: number) => BodyPoint;
}

export function planarianGeometry({
  length,
  thickness,
  phase,
  amplitude,
  segments = 64,
}: PlanarianParams): PlanarianGeometry {
  // Head leads: the wave is stronger toward the tail.
  const centerY = (u: number) =>
    amplitude * (0.3 + 0.7 * Math.pow(1 - u, 0.9)) * Math.sin(2 * Math.PI * 1.4 * u - phase);

  const at = (u: number): BodyPoint => {
    const x = u * length;
    const h = 1e-4;
    const dy = (centerY(Math.min(1, u + h)) - centerY(Math.max(0, u - h))) / (Math.min(1, u + h) - Math.max(0, u - h));
    const tx = length;
    const norm = Math.hypot(tx, dy);
    return { x, y: centerY(u), nx: -dy / norm, ny: tx / norm, width: widthProfile(u) * thickness };
  };

  const center: Array<[number, number]> = [];
  const left: Array<[number, number]> = [];
  const right: Array<[number, number]> = [];
  for (let i = 0; i <= segments; i++) {
    const p = at(i / segments);
    center.push([p.x, p.y]);
    left.push([p.x + p.nx * (p.width / 2), p.y + p.ny * (p.width / 2)]);
    right.push([p.x - p.nx * (p.width / 2), p.y - p.ny * (p.width / 2)]);
  }
  return { outline: [...left, ...right.reverse()], center, at };
}

/** SVG path for a closed polygon. */
export function polygonPath(points: Array<[number, number]>): string {
  return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ") + " Z";
}
