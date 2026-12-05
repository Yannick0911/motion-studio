import { describe, expect, it } from "vitest";
import type { Caption } from "@remotion/captions";
import { sceneStarts, totalDuration } from "../../utils/timeline";
import { handPath, sceneFramesFromSlots, wordsInRange } from "./timing";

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
