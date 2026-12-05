import { describe, expect, it } from "vitest";
import type { Caption } from "@remotion/captions";
import { sceneStarts, totalDuration } from "../../utils/timeline";
import { findWordFrame, handPath, motionBlur, sceneFramesFromSlots, shotSpans, typedCount, wordsInRange } from "./timing";

describe("sceneFramesFromSlots", () => {
  it("adds the transition overlap to every scene except the last", () => {
    expect(sceneFramesFromSlots([100, 200, 150], 9)).toEqual([109, 209, 150]);
  });
  it("keeps scene starts equal to the cumulative slots and the total equal to their sum", () => {
    const frames = sceneFramesFromSlots([100, 200, 150], 9);
    expect(sceneStarts(frames, 9)).toEqual([0, 100, 300]);
    expect(totalDuration(frames, 9)).toBe(450);
  });
});

describe("handPath", () => {
  it("is a closed SVG path", () => {
    const d = handPath(100, 100, 80, 40, 1);
    expect(d.startsWith("M")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
  });
  it("is deterministic per seed and differs between seeds", () => {
    expect(handPath(0, 0, 50, 30, 3)).toBe(handPath(0, 0, 50, 30, 3));
    expect(handPath(0, 0, 50, 30, 3)).not.toBe(handPath(0, 0, 50, 30, 4));
  });
});

describe("wordsInRange", () => {
  const w = (text: string, startMs: number): Caption => ({ text, startMs, endMs: startMs + 200, timestampMs: startMs + 100, confidence: 1 });
  it("keeps words whose start is in [from, to)", () => {
    const caps = [w("a", 0), w(" b", 500), w(" c", 1000)];
    expect(wordsInRange(caps, 500, 1000).map((c) => c.text)).toEqual([" b"]);
  });
});

describe("findWordFrame", () => {
  const w = (text: string, startMs: number): Caption => ({ text, startMs, endMs: startMs + 200, timestampMs: startMs + 100, confidence: 1 });
  const caps = [w("Coupe", 0), w(" ce", 300), w(" deux,", 1000), w(" Deux", 2000)];
  it("returns the absolute start frame, ignoring case, punctuation and leading space", () => {
    expect(findWordFrame(caps, "deux", 0, 120, 30)).toBe(30);
  });
  it("honours nth and the frame window, and returns null when absent", () => {
    expect(findWordFrame(caps, "deux", 0, 120, 30, 1)).toBe(60);
    expect(findWordFrame(caps, "deux", 40, 120, 30)).toBe(60);
    expect(findWordFrame(caps, "absent", 0, 120, 30)).toBeNull();
  });
});

describe("shotSpans", () => {
  it("lasts until the next shot plus the overlap, the last one until the end", () => {
    expect(shotSpans([0, 40, 100], 160, 4)).toEqual([
      { from: 0, dur: 44 },
      { from: 40, dur: 64 },
      { from: 100, dur: 60 },
    ]);
  });
  it("rejects starts that are not strictly increasing or past the end", () => {
    expect(() => shotSpans([0, 40, 40], 160, 4)).toThrow();
    expect(() => shotSpans([0, 170], 160, 4)).toThrow();
  });
});

describe("typedCount", () => {
  it("reveals characters at the given rate from the start frame, clamped to the text length", () => {
    expect(typedCount(9, 10, 24, 30, 8)).toBe(0);
    expect(typedCount(10, 10, 24, 30, 8)).toBeCloseTo(0.8, 5);
    expect(typedCount(15, 10, 24, 30, 8)).toBeCloseTo(4.8, 5);
    expect(typedCount(100, 10, 24, 30, 8)).toBe(8);
  });
});

describe("motionBlur", () => {
  it("is proportional to the per-frame displacement on each axis and capped", () => {
    expect(motionBlur(30, 0, 0.3, 40)).toEqual({ x: 9, y: 0 });
    expect(motionBlur(-10, 500, 0.3, 40)).toEqual({ x: 3, y: 40 });
  });
});
