import { describe, expect, it } from "vitest";
import { framesSinceLastBeat, stagger } from "./motion";

describe("framesSinceLastBeat", () => {
  const beats = [1, 2, 3]; // seconds
  it("is Infinity before the first beat", () => {
    expect(framesSinceLastBeat(10, 30, beats)).toBe(Infinity);
  });
  it("is 0 exactly on a beat", () => {
    expect(framesSinceLastBeat(30, 30, beats)).toBe(0);
  });
  it("counts frames since the previous beat", () => {
    expect(framesSinceLastBeat(45, 30, beats)).toBe(15);
    expect(framesSinceLastBeat(89, 30, beats)).toBe(29);
  });
  it("keeps counting after the last beat", () => {
    expect(framesSinceLastBeat(120, 30, beats)).toBe(30);
  });
  it("is Infinity with no beats", () => {
    expect(framesSinceLastBeat(10, 30, [])).toBe(Infinity);
  });
});

describe("stagger", () => {
  it("offsets item i by i*step frames after start", () => {
    expect(stagger(0, 4)).toBe(0);
    expect(stagger(3, 4)).toBe(12);
    expect(stagger(2, 5, 10)).toBe(20);
  });
});

import { beatPulse } from "./motion";
describe("beatPulse", () => {
  const beats = [1, 2];
  it("is 1 on a beat and decays to 0 after decayMs", () => {
    expect(beatPulse(30, 30, beats, 300)).toBeCloseTo(1);
    expect(beatPulse(34, 30, beats, 300)).toBeCloseTo(1 - 4 / 9, 2); // 300ms = 9 frames
    expect(beatPulse(45, 30, beats, 300)).toBe(0);
  });
  it("is 0 before the first beat and without beats", () => {
    expect(beatPulse(10, 30, beats, 300)).toBe(0);
    expect(beatPulse(10, 30, [], 300)).toBe(0);
  });
});
