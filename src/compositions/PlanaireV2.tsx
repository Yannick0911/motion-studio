import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { AudioMix } from "../components/AudioMix";
import { SafeZoneOverlay } from "../components/SafeZoneOverlay";
import type { CommonProps } from "../types";
import { type Dir, EXIT, Moving, ShotContext } from "./planaire-v2/fx";
import { GridBackground } from "./planaire-v2/parts";
import { CAPTIONS, MUSIC_SRC, SFX_CUES, SHOTS, SHOT_KEYS, type ShotKey, VOICE_SRC, at } from "./planaire-v2/script";
import { Halves, Hook, NotAll, Portrait, Regrow, Ruler, Three, Twins, Water } from "./planaire-v2/shots-a";
import { Adult, Fraction, Fragment, Morgan, Neoblasts, Question, Stem, Year } from "./planaire-v2/shots-b";
import { Anus, Head, InOut, Mouth, Outro, Rebuild, Wound } from "./planaire-v2/shots-c";

export type PlanaireV2Props = CommonProps & { withAudio?: boolean };
export const planaireV2Defaults: PlanaireV2Props = { showSafeZone: false, withAudio: true };

/** Content, entrance and exit of every shot (docs/storyboard-planaire-v2.md). "cut" = dry cut, as for the gags of the reference. */
const PLAN: Record<ShotKey, { C: React.FC; enter: Dir; exit: Dir; punch?: [line: number, word: string] }> = {
  hook: { C: Hook, enter: "cut", exit: "left" },
  halves: { C: Halves, enter: "right", exit: "top" },
  twins: { C: Twins, enter: "bottom", exit: "zoom" },
  planaire: { C: Portrait, enter: "far", exit: "left" },
  water: { C: Water, enter: "bottom", exit: "left" },
  ruler: { C: Ruler, enter: "right", exit: "cut" },
  notAll: { C: NotAll, enter: "cut", exit: "left" },
  three: { C: Three, enter: "right", exit: "left" },
  regrow: { C: Regrow, enter: "right", exit: "top" },
  year: { C: Year, enter: "right", exit: "zoom" },
  morgan: { C: Morgan, enter: "zoom", exit: "top" },
  fragment: { C: Fragment, enter: "bottom", exit: "left" },
  fraction: { C: Fraction, enter: "far", exit: "bottom", punch: [3, "ver"] },
  question: { C: Question, enter: "bottom", exit: "zoom", punch: [4, "sait-il"] },
  neoblasts: { C: Neoblasts, enter: "zoom", exit: "left" },
  stem: { C: Stem, enter: "right", exit: "bottom" },
  adult: { C: Adult, enter: "top", exit: "left" },
  wound: { C: Wound, enter: "right", exit: "cut" },
  rebuild: { C: Rebuild, enter: "cut", exit: "zoom" },
  head: { C: Head, enter: "zoom", exit: "left" },
  mouth: { C: Mouth, enter: "right", exit: "top" },
  inout: { C: InOut, enter: "bottom", exit: "cut" },
  anus: { C: Anus, enter: "cut", exit: "left" },
  outro: { C: Outro, enter: "far", exit: "cut" },
};

const LAST = SHOT_KEYS[SHOT_KEYS.length - 1];

/** "La planaire" v2: 24 voice-synced shots with blur-motion entrances and exits, cut-out photos, typed text. */
export const PlanaireV2: React.FC<PlanaireV2Props> = ({ showSafeZone, withAudio = true }) => (
  <AbsoluteFill>
    <GridBackground />
    {SHOT_KEYS.map((k) => {
      const { C, enter, exit, punch } = PLAN[k];
      const span = SHOTS[k];
      return (
        <Sequence key={k} name={k} from={span.from} durationInFrames={span.dur} layout="none">
          <ShotContext.Provider value={span}>
            <Moving enter={enter} exit={exit} overlap={k === LAST ? 0 : EXIT} punchAt={punch ? at(k, punch[0], punch[1]) : undefined}>
              <C />
            </Moving>
          </ShotContext.Provider>
        </Sequence>
      );
    })}
    {withAudio ? <AudioMix voiceSrc={VOICE_SRC} musicSrc={MUSIC_SRC} musicVolume={0.4} captions={CAPTIONS} sfx={SFX_CUES} /> : null}
    <SafeZoneOverlay force={showSafeZone} />
  </AbsoluteFill>
);
