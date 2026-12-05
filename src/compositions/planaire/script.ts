/**
 * Planaire demo: single source for scene durations, narration captions and sound cues.
 * No voice-over in this demo: captions are generated from timed lines (captionsFromLines).
 */
import { staticFile } from "remotion";
import type { SfxCue } from "../../components/AudioMix";
import { VIDEO } from "../../design/tokens";
import { beatsFromBpm, captionsFromLines, sceneStarts, totalDuration, type TimedLine } from "../../utils/timeline";

export const BPM = 100;
export const TRANSITION_FRAMES = 9;

/** Scene durations in frames @30 fps: hook, portrait, regeneration, neoblasts, anatomy, outro. */
export const SCENE_FRAMES = [135, 195, 255, 180, 195, 120] as const;
export const SCENE = { hook: 0, portrait: 1, regen: 2, neoblasts: 3, anatomy: 4, outro: 5 } as const;

export const STARTS = sceneStarts([...SCENE_FRAMES], TRANSITION_FRAMES);
export const TOTAL_FRAMES = totalDuration([...SCENE_FRAMES], TRANSITION_FRAMES);
export const BEATS_SEC = beatsFromBpm(BPM, TOTAL_FRAMES / VIDEO.fps, 0.3);

/** Stage geometry inside the safe zone (880x1280): title on top, art in the middle, captions at the bottom. */
export const STAGE = { width: 880, height: 1280, titleBottom: 230, captionTop: 1080 } as const;
export const ART_CENTER_Y = (STAGE.titleBottom + STAGE.captionTop) / 2; // 655

/** Absolute frame of a moment given as (scene, local frame). */
export const at = (scene: number, local: number) => STARTS[scene] + local;
const ms = (frame: number) => Math.round((frame / VIDEO.fps) * 1000);

/** Narration, as absolute-time lines. */
const line = (scene: number, from: number, to: number, text: string): TimedLine => ({
  text,
  startMs: ms(at(scene, from)),
  endMs: ms(at(scene, to)),
});

export const CAPTIONS = captionsFromLines([
  line(SCENE.hook, 12, 62, "Coupe ce ver en deux."),
  line(SCENE.hook, 78, 128, "Tu obtiens deux vers."),
  line(SCENE.portrait, 14, 84, "La planaire, un ver plat d'eau douce."),
  line(SCENE.portrait, 96, 186, "De quelques millimètres à quelques centimètres."),
  line(SCENE.regen, 10, 56, "Coupe-la en trois."),
  line(SCENE.regen, 104, 176, "Chaque morceau reforme un ver complet."),
  line(SCENE.regen, 190, 236, "Même 1/279e du ver suffit."),
  line(SCENE.neoblasts, 14, 70, "Son secret, ce sont les néoblastes."),
  line(SCENE.neoblasts, 80, 172, "Des cellules souches adultes."),
  line(SCENE.anatomy, 10, 70, "Un cerveau en deux lobes."),
  line(SCENE.anatomy, 76, 118, "Deux yeux simples."),
  line(SCENE.anatomy, 124, 160, "Une bouche au ventre."),
  line(SCENE.anatomy, 164, 192, "Pas d'anus."),
  line(SCENE.outro, 14, 112, "Le ver qui se reconstruit."),
]);

const sfx = (name: string) => staticFile(`sounds/generated/${name}.wav`);

export const SFX_CUES: SfxCue[] = [
  // transitions
  ...STARTS.slice(1).map((s) => ({ src: sfx("whoosh"), frame: s - 2, volume: 0.55 })),
  // hook: intro pop, cut, counter pop
  { src: sfx("pop"), frame: at(SCENE.hook, 4), volume: 0.7 },
  { src: sfx("slice"), frame: at(SCENE.hook, 66), volume: 0.9 },
  { src: sfx("pop"), frame: at(SCENE.hook, 68), volume: 0.7 },
  // portrait chips
  ...[0, 1, 2, 3].map((i) => ({ src: sfx("pop"), frame: at(SCENE.portrait, 100 + i * 10), volume: 0.5 })),
  // regeneration: two cuts, then the stat
  { src: sfx("slice"), frame: at(SCENE.regen, 40), volume: 0.9 },
  { src: sfx("slice"), frame: at(SCENE.regen, 56), volume: 0.9 },
  { src: sfx("ding"), frame: at(SCENE.regen, 190), volume: 0.6 },
  // neoblasts arriving
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ src: sfx("sparkle"), frame: at(SCENE.neoblasts, 70 + i * 16), volume: 0.4 })),
  // anatomy callouts
  ...[14, 80, 128, 166].map((f) => ({ src: sfx("pop"), frame: at(SCENE.anatomy, f), volume: 0.55 })),
  // outro
  ...[0, 1, 2].map((i) => ({ src: sfx("pop"), frame: at(SCENE.outro, 10 + i * 18), volume: 0.6 })),
  { src: sfx("ding"), frame: at(SCENE.outro, 70), volume: 0.7 },
];

export const MUSIC_SRC = staticFile("sounds/generated/planaire_music.wav");
