import React from "react";
import { AbsoluteFill } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AudioMix } from "../components/AudioMix";
import { KineticCaptions } from "../components/KineticCaptions";
import { SafeZoneOverlay } from "../components/SafeZoneOverlay";
import { SPRING } from "../design/tokens";
import type { CommonProps } from "../types";
import { Background } from "./planaire/Background";
import { SceneAnatomy } from "./planaire/SceneAnatomy";
import { SceneHook } from "./planaire/SceneHook";
import { SceneNeoblasts } from "./planaire/SceneNeoblasts";
import { SceneOutro } from "./planaire/SceneOutro";
import { ScenePortrait } from "./planaire/ScenePortrait";
import { SceneRegen } from "./planaire/SceneRegen";
import { BEATS_SEC, CAPTIONS, MUSIC_SRC, SCENE_FRAMES, SFX_CUES, TRANSITION_FRAMES } from "./planaire/script";

export type PlanaireProps = CommonProps & { withAudio?: boolean };

export const planaireDefaults: PlanaireProps = { showSafeZone: false, withAudio: true };

const SCENES = [SceneHook, ScenePortrait, SceneRegen, SceneNeoblasts, SceneAnatomy, SceneOutro];
const timing = () => springTiming({ config: SPRING.smooth, durationInFrames: TRANSITION_FRAMES, durationRestThreshold: 0.001 });

/** "La planaire" demo: 6 scenes chained with TransitionSeries, beat-synced, no voice-over. */
export const Planaire: React.FC<PlanaireProps> = ({ showSafeZone, withAudio = true }) => {
  const children = SCENES.flatMap((Scene, i) => {
    const seq = (
      <TransitionSeries.Sequence key={`s${i}`} durationInFrames={SCENE_FRAMES[i]}>
        <Scene />
      </TransitionSeries.Sequence>
    );
    if (i === SCENES.length - 1) return [seq];
    const presentation = i % 2 === 0 ? slide({ direction: "from-bottom" }) : fade();
    return [seq, <TransitionSeries.Transition key={`t${i}`} presentation={presentation} timing={timing()} />];
  });

  return (
    <AbsoluteFill>
      <Background beatsSec={BEATS_SEC} />
      <TransitionSeries>{children}</TransitionSeries>
      <KineticCaptions captions={CAPTIONS} combineTokensWithinMilliseconds={600} />
      {withAudio ? <AudioMix musicSrc={MUSIC_SRC} musicVolume={0.85} sfx={SFX_CUES} /> : null}
      <SafeZoneOverlay force={showSafeZone} />
    </AbsoluteFill>
  );
};
