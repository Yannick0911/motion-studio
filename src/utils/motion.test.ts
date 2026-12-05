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
