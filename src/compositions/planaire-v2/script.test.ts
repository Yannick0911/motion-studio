import { describe, expect, it } from "vitest";
import { VIDEO } from "../../design/tokens";
import timing from "./timing.json";
import { LINE, SFX_CUES, SHOTS, SHOT_KEYS, TOTAL_FRAMES } from "./script";

const sec = (f: number) => f / VIDEO.fps;

describe("planaire v2 timeline", () => {
  it("lines start at the cumulative voice slots and the total is their sum", () => {
    let acc = 0;
    timing.slotFrames.forEach((s, i) => {
      expect(LINE[i]).toBe(acc);
      acc += s;
    });
    expect(TOTAL_FRAMES).toBe(acc);
  });

  it("shots start in order and cover the whole video", () => {
    const starts = SHOT_KEYS.map((k) => SHOTS[k].from);
    expect(starts[0]).toBe(0);
    expect([...starts].sort((a, b) => a - b)).toEqual(starts);
    const last = SHOTS[SHOT_KEYS[SHOT_KEYS.length - 1]];
    expect(last.from + last.dur).toBe(TOTAL_FRAMES);
  });

  // Rules measured on the inspiration (docs/inspiration-analysis.md, R1 and section 10).
  it("R1: shots average 1.5 to 2.7 s, none shorter than 0.8 s, none longer than 4 s except the final hold", () => {
    const lens = SHOT_KEYS.slice(0, -1).map((k, i) => SHOTS[SHOT_KEYS[i + 1]].from - SHOTS[k].from);
    const mean = sec(TOTAL_FRAMES) / SHOT_KEYS.length;
    expect(mean).toBeGreaterThanOrEqual(1.5);
    expect(mean).toBeLessThanOrEqual(2.7);
    lens.forEach((l) => {
      expect(sec(l)).toBeGreaterThanOrEqual(0.8);
      expect(sec(l)).toBeLessThanOrEqual(4);
    });
  });

  it("R10: the final shot holds at least 2.5 s after the last word", () => {
    const lastWordMs = timing.captions[timing.captions.length - 1].endMs;
    expect(sec(TOTAL_FRAMES) - lastWordMs / 1000).toBeGreaterThanOrEqual(2.5);
  });

  it("every sound cue falls inside the video", () => {
    SFX_CUES.forEach((c) => {
      expect(c.frame).toBeGreaterThanOrEqual(0);
      expect(c.frame).toBeLessThan(TOTAL_FRAMES);
    });
  });
});
