import { describe, expect, it } from "vitest";
import { beatsFromBpm, captionsFromLines, sceneStarts, totalDuration } from "./timeline";

describe("sceneStarts / totalDuration", () => {
  it("accounts for transition overlaps", () => {
    expect(sceneStarts([100, 200, 50], 10)).toEqual([0, 90, 280]);
    expect(totalDuration([100, 200, 50], 10)).toBe(330);
  });
  it("handles a single scene", () => {
    expect(sceneStarts([120], 9)).toEqual([0]);
    expect(totalDuration([120], 9)).toBe(120);
  });
});

describe("beatsFromBpm", () => {
  it("returns evenly spaced beats inside the duration", () => {
    expect(beatsFromBpm(120, 2)).toEqual([0, 0.5, 1, 1.5]);
  });
  it("supports an offset", () => {
    expect(beatsFromBpm(60, 3, 0.5)).toEqual([0.5, 1.5, 2.5]);
  });
});

describe("captionsFromLines", () => {
  const caps = captionsFromLines([
    { text: "Coupe ce ver", startMs: 1000, endMs: 2000 },
    { text: "Deux vers", startMs: 3000, endMs: 3600 },
  ]);
  it("creates one caption per word; only the very first word has no leading space", () => {
    // a word without a leading space would be glued to the previous one by createTikTokStyleCaptions
    expect(caps.map((c) => c.text)).toEqual(["Coupe", " ce", " ver", " Deux", " vers"]);
  });
  it("stays inside each line window and is monotonic", () => {
    expect(caps[0].startMs).toBe(1000);
    expect(caps[2].endMs).toBe(2000);
    expect(caps[3].startMs).toBe(3000);
    expect(caps[4].endMs).toBe(3600);
    for (let i = 1; i < caps.length; i++) expect(caps[i].startMs).toBeGreaterThanOrEqual(caps[i - 1].endMs);
  });
  it("gives longer words more time", () => {
    const [a, b] = captionsFromLines([{ text: "a extraordinaire", startMs: 0, endMs: 1700 }]);
    expect(b.endMs - b.startMs).toBeGreaterThan(a.endMs - a.startMs);
  });
});
