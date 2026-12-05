import React from "react";
import { Sequence, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import type { Caption } from "@remotion/captions";
import { duckingVolume, type DuckingOptions } from "../utils/audio";

export interface SfxCue {
  /** staticFile() path of the sound. */
  src: string;
  /** Start frame in the composition. */
  frame: number;
  volume?: number;
}

export interface AudioMixProps {
  voiceSrc?: string;
  musicSrc?: string;
  /** Music volume used when there is no voice (and the "high" level when ducking). */
  musicVolume?: number;
  /** Captions drive the ducking: music goes down while someone speaks. */
  captions?: Caption[];
  ducking?: DuckingOptions;
  sfx?: SfxCue[];
}

/** Voice + ducked music + sound effects, all frame-deterministic. */
export const AudioMix: React.FC<AudioMixProps> = ({
  voiceSrc,
  musicSrc,
  musicVolume = 0.5,
  captions = [],
  ducking,
  sfx = [],
}) => {
  const { fps } = useVideoConfig();
  const hasVoice = Boolean(voiceSrc) && captions.length > 0;

  return (
    <>
      {voiceSrc ? <Audio src={voiceSrc} volume={1} /> : null}
      {musicSrc ? (
        <Audio
          src={musicSrc}
          volume={(f) =>
            hasVoice ? duckingVolume(f, fps, captions, { high: musicVolume, ...ducking }) : musicVolume
          }
        />
      ) : null}
      {sfx.map((cue, i) => (
        <Sequence key={`${cue.src}-${cue.frame}-${i}`} from={cue.frame} layout="none">
          <Audio src={cue.src} volume={cue.volume ?? 0.8} />
        </Sequence>
      ))}
    </>
  );
};
