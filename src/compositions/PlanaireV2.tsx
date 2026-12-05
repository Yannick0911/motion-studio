import React from "react";
import { AbsoluteFill } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { AudioMix } from "../components/AudioMix";
import { SafeZoneOverlay } from "../components/SafeZoneOverlay";
import { EASE } from "../design/tokens";
import type { CommonProps } from "../types";
import { GridBackground } from "./planaire-v2/parts";
import { SceneAnatomy } from "./planaire-v2/SceneAnatomy";
import { SceneHook } from "./planaire-v2/SceneHook";
import { SceneNeoblasts } from "./planaire-v2/SceneNeoblasts";
import { SceneObstacle } from "./planaire-v2/SceneObstacle";
import { SceneOutro } from "./planaire-v2/SceneOutro";
import { ScenePortrait } from "./planaire-v2/ScenePortrait";
import { SceneRegen } from "./planaire-v2/SceneRegen";
import { CAPTIONS, MUSIC_SRC, OVERLAP, SCENE_FRAMES, SFX_CUES, VOICE_SRC } from "./planaire-v2/script";

export type PlanaireV2Props = CommonProps & { withAudio?: boolean };
export const planaireV2Defaults: PlanaireV2Props = { showSafeZone: false, withAudio: true };

const SCENES: React.FC[] = [SceneHook, ScenePortrait, SceneRegen, SceneObstacle, SceneNeoblasts, SceneAnatomy, SceneOutro];

/** "La planaire" v2: 7 voice-synced scenes joined by whip slides (see docs/storyboard-planaire-v2.md). */
export const PlanaireV2: React.FC<PlanaireV2Props> = ({ showSafeZone, withAudio = true }) => {
  const children = SCENES.flatMap((Scene, i) => {
    const seq = (
      <TransitionSeries.Sequence key={`s${i}`} durationInFrames={SCENE_FRAMES[i]}>
        <Scene />
      </TransitionSeries.Sequence>
    );
    if (i === SCENES.length - 1) return [seq];
    return [
      seq,
      <TransitionSeries.Transition key={`t${i}`} presentation={slide({ direction: "from-right" })} timing={linearTiming({ durationInFrames: OVERLAP, easing: EASE.whip })} />,
    ];
  });

  return (
    <AbsoluteFill>
      <GridBackground />
      <TransitionSeries>{children}</TransitionSeries>
      {withAudio ? <AudioMix voiceSrc={VOICE_SRC} musicSrc={MUSIC_SRC} musicVolume={0.4} captions={CAPTIONS} sfx={SFX_CUES} /> : null}
      <SafeZoneOverlay force={showSafeZone} />
    </AbsoluteFill>
  );
};
