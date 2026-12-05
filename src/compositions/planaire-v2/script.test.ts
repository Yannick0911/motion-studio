import { describe, expect, it } from "vitest";
import timing from "./timing.json";
import { CUE, SCENE_FRAMES, STARTS, TOTAL_FRAMES } from "./script";

describe("planaire v2 script", () => {
  it("scene starts are the cumulative voice slots and the total is their sum", () => {
    let acc = 0;
    timing.slotFrames.forEach((s, i) => {
      expect(STARTS[i]).toBe(acc);
      acc += s;
    });
    expect(TOTAL_FRAMES).toBe(acc);
  });

  it("every cue falls inside its scene", () => {
    const groups = [CUE.hook, CUE.portrait, CUE.regen, CUE.obstacle, CUE.neo, CUE.anatomy, CUE.outro];
    groups.forEach((g, i) => {
      Object.values(g).forEach((f) => {
        expect(f).toBeGreaterThanOrEqual(0);
        expect(f).toBeLessThan(SCENE_FRAMES[i]);
      });
    });
  });

  it("hook cues are ordered like the narration", () => {
    expect(CUE.hook.kwA).toBeLessThan(CUE.hook.kwB);
    expect(CUE.hook.cut).toBeLessThan(CUE.hook.kwB);
    expect(CUE.hook.kwB).toBeLessThan(CUE.hook.kwC);
  });

  it("anatomy cues are ordered like the narration", () => {
    const a = CUE.anatomy;
    expect([a.brain, a.eyes, a.mouth, a.anus, a.heart]).toEqual([a.brain, a.eyes, a.mouth, a.anus, a.heart].sort((x, y) => x - y));
  });
});
