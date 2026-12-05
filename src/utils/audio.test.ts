import { describe, expect, it } from "vitest";
import type { Caption } from "@remotion/captions";
import { duckingVolume, speechIntervals } from "./audio";

const cap = (text: string, startMs: number, endMs: number): Caption => ({
  text,
  startMs,
  endMs,
  timestampMs: (startMs + endMs) / 2,
  confidence: 1,
});

const captions = [cap("Salut", 1000, 1400), cap(" toi", 1500, 1900), cap(" bye", 5000, 5400)];

describe("speechIntervals", () => {
  it("merges words separated by less than the gap", () => {
    expect(speechIntervals(captions, 400)).toEqual([
      [1000, 1900],
      [5000, 5400],
    ]);
  });
  it("returns [] without captions", () => {
    expect(speechIntervals([], 400)).toEqual([]);
  });
});

describe("duckingVolume", () => {
  const opts = { low: 0.15, high: 0.5, rampMs: 200 };
  it("is low while speaking", () => {
    expect(duckingVolume(45, 30, captions, opts)).toBeCloseTo(0.15); // 1500ms
  });
  it("is high far from speech", () => {
    expect(duckingVolume(90, 30, captions, opts)).toBeCloseTo(0.5); // 3000ms
  });
  it("ramps linearly between speech and silence", () => {
    // 100ms after the end of the first interval (1900) => halfway
    const v = duckingVolume(60, 30, captions, opts); // 2000ms
    expect(v).toBeGreaterThan(0.15);
    expect(v).toBeLessThan(0.5);
    expect(v).toBeCloseTo(0.325, 2);
  });
  it("anticipates speech (ramps down before the first word)", () => {
    const v = duckingVolume(27, 30, captions, opts); // 900ms, 100ms before 1000
    expect(v).toBeCloseTo(0.325, 2);
  });
  it("returns high when there are no captions", () => {
    expect(duckingVolume(10, 30, [], opts)).toBe(0.5);
  });
});
