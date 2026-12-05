import { describe, expect, it } from "vitest";
import { COLORS, DUR_MS, EASE, MOTION, SAFE_ZONE, TYPE, VIDEO, framesFor, safeZoneStyle } from "./tokens";

describe("VIDEO", () => {
  it("is 1080x1920 at 30 fps", () => {
    expect(VIDEO).toEqual({ fps: 30, width: 1080, height: 1920 });
  });
});

describe("SAFE_ZONE", () => {
  it("margins + size add up to the full canvas", () => {
    expect(SAFE_ZONE.left + SAFE_ZONE.width + SAFE_ZONE.right).toBe(VIDEO.width);
    expect(SAFE_ZONE.top + SAFE_ZONE.height + SAFE_ZONE.bottom).toBe(VIDEO.height);
  });
  it("covers the platform overlays: right buttons >= 120px, bottom caption bar >= 310px", () => {
    expect(SAFE_ZONE.right).toBeGreaterThanOrEqual(120);
    expect(SAFE_ZONE.bottom).toBeGreaterThanOrEqual(310);
    expect(SAFE_ZONE.top).toBeGreaterThanOrEqual(0.11 * VIDEO.height);
  });
  it("exposes absolute CSS offsets", () => {
    expect(safeZoneStyle).toMatchObject({
      position: "absolute",
      top: SAFE_ZONE.top,
      bottom: SAFE_ZONE.bottom,
      left: SAFE_ZONE.left,
      right: SAFE_ZONE.right,
    });
  });
});

describe("TYPE (phone legibility)", () => {
  // 1080px canvas shown on ~390pt screen => 0.36 pt per canvas px
  const pt = (px: number) => px * (390 / 1080);
  it("keeps code >= 12pt and labels >= 10pt on a phone", () => {
    expect(pt(TYPE.code)).toBeGreaterThanOrEqual(12);
    expect(pt(TYPE.label)).toBeGreaterThanOrEqual(10);
  });
  it("keeps v2 keywords >= 38pt and annotations >= 23pt", () => {
    expect(pt(TYPE.keyword)).toBeGreaterThanOrEqual(38);
    expect(pt(TYPE.annotation)).toBeGreaterThanOrEqual(23);
  });
  it("keeps captions >= 23pt and hooks >= 32pt", () => {
    expect(pt(TYPE.caption)).toBeGreaterThanOrEqual(23);
    expect(pt(TYPE.hook)).toBeGreaterThanOrEqual(32);
  });
});

describe("framesFor / DUR_MS", () => {
  it("converts milliseconds to frames at the project fps", () => {
    expect(framesFor(1000)).toBe(30);
    expect(framesFor(DUR_MS.s)).toBe(6);
  });
  it("has a whip transition of 8 frames and a whip easing", () => {
    expect(DUR_MS.whip).toBe(270);
    expect(framesFor(DUR_MS.whip)).toBe(8);
    expect(EASE.whip(0)).toBeCloseTo(0, 5);
    expect(EASE.whip(1)).toBeCloseTo(1, 5);
  });
  it("never returns less than 1 frame", () => {
    expect(framesFor(1)).toBe(1);
  });
});

describe("COLORS", () => {
  it("holds the charter palette", () => {
    expect(COLORS.bg).toBe("#05070A");
    expect(COLORS.cyan).toBe("#00F0FF");
  });
  it("has one red accent for annotations", () => {
    expect(COLORS.accent).toBe("#D32429");
  });
});

import { rgba } from "./tokens";
describe("rgba", () => {
  it("converts #RRGGBB + alpha to an rgba() string", () => {
    expect(rgba("#00F0FF", 0.5)).toBe("rgba(0, 240, 255, 0.5)");
    expect(rgba(COLORS.bg, 1)).toBe("rgba(5, 7, 10, 1)");
  });
});

describe("MOTION (measured frame by frame on the inspiration, docs/inspiration-analysis.md section 10)", () => {
  it("enters a subject in 8 to 12 frames and leaves in 3 to 6 frames", () => {
    expect(framesFor(MOTION.enterMs)).toBeGreaterThanOrEqual(8);
    expect(framesFor(MOTION.enterMs)).toBeLessThanOrEqual(12);
    expect(framesFor(MOTION.exitMs)).toBeGreaterThanOrEqual(3);
    expect(framesFor(MOTION.exitMs)).toBeLessThanOrEqual(6);
  });
  it("draws a hand circle in about 7 frames and types 20 to 30 characters per second", () => {
    expect(framesFor(MOTION.drawMs)).toBe(7);
    expect(MOTION.typeCps).toBeGreaterThanOrEqual(20);
    expect(MOTION.typeCps).toBeLessThanOrEqual(30);
  });
  it("keeps a slow push-in below 6 % per second", () => {
    expect(MOTION.pushInPerSec).toBeGreaterThan(0);
    expect(MOTION.pushInPerSec).toBeLessThan(0.06);
  });
});

describe("v2 reference colors and formula size", () => {
  it("uses the reference off-white ink for keywords", () => {
    expect(COLORS.ink).toBe("#EAEAE9");
  });
  it("sizes formulas at about 7 % of the canvas height", () => {
    expect(TYPE.formula / VIDEO.height).toBeGreaterThanOrEqual(0.065);
    expect(TYPE.formula / VIDEO.height).toBeLessThanOrEqual(0.075);
  });
});
