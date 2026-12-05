import { describe, expect, it } from "vitest";
import { planarianGeometry, widthProfile } from "./planarian";

describe("widthProfile", () => {
  it("is ~0 at both tips and 1-ish in the body", () => {
    expect(widthProfile(0)).toBeCloseTo(0, 1);
    expect(widthProfile(1)).toBeCloseTo(0, 1);
    expect(widthProfile(0.55)).toBeGreaterThan(0.85);
  });
  it("has auricles: wider at the head base than just behind them", () => {
    expect(widthProfile(0.86)).toBeGreaterThan(widthProfile(0.79));
  });
});

describe("planarianGeometry", () => {
  const g = planarianGeometry({ length: 600, thickness: 100, phase: 0.7, amplitude: 20, segments: 40 });
  it("builds a closed outline of finite points", () => {
    expect(g.outline.length).toBe(2 * 41);
    expect(g.outline.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y))).toBe(true);
  });
  it("spans the requested length along x", () => {
    expect(Math.min(...g.center.map((p) => p[0]))).toBeCloseTo(0, 5);
    expect(Math.max(...g.center.map((p) => p[0]))).toBeCloseTo(600, 5);
  });
  it("is deterministic", () => {
    const g2 = planarianGeometry({ length: 600, thickness: 100, phase: 0.7, amplitude: 20, segments: 40 });
    expect(g2.outline).toEqual(g.outline);
  });
  it("is straight when amplitude is 0", () => {
    const flat = planarianGeometry({ length: 300, thickness: 60, phase: 1, amplitude: 0, segments: 20 });
    expect(flat.center.every((p) => Math.abs(p[1]) < 1e-9)).toBe(true);
  });
  it("exposes a point lookup on the centerline with a unit normal", () => {
    const p = g.at(0.5);
    expect(p.x).toBeCloseTo(300, 0);
    expect(Math.hypot(p.nx, p.ny)).toBeCloseTo(1, 5);
  });
});
