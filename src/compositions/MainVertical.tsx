import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction } from "remotion";
import type { Caption } from "@remotion/captions";
import { Layers, Zap } from "lucide-react";
import { FONT } from "../design/fonts";
import { COLORS, TYPE, VIDEO, framesFor, safeZoneStyle } from "../design/tokens";
import { AudioMix } from "../components/AudioMix";
import { KineticCaptions } from "../components/KineticCaptions";
import { MockWorkspace } from "../components/MockWorkspace";
import { SafeZoneOverlay } from "../components/SafeZoneOverlay";
import type { CommonProps } from "../types";
import { framesSinceLastBeat, useSnappySpring } from "../utils/motion";
import { loadSubtitles } from "../utils/loadSubtitles";

// Short lines on purpose: ~36 chars max (phone legibility).
const SAMPLE_CODE = `const pulse = (f: number) =>
  spring({ frame: f, fps: 30 });`;

export type MainVerticalProps = CommonProps & {
  captions: Caption[];
  beatsSec: number[];
  voiceSrc?: string;
  musicSrc?: string;
};

export const mainVerticalDefaults: MainVerticalProps = { captions: [], beatsSec: [], showSafeZone: false };

/** Duration follows the voice-over (subtitles.json) when present, else 10 s. */
export const calculateMainVerticalMetadata: CalculateMetadataFunction<MainVerticalProps> = async ({ props }) => {
  const sub = await loadSubtitles();
  if (!sub) return { durationInFrames: VIDEO.fps * 10 };
  return {
    durationInFrames: Math.ceil(sub.meta.durationSec * VIDEO.fps) + framesFor(1000),
    props: {
      ...props,
      captions: sub.captions,
      beatsSec: sub.beats?.beatsSec ?? [],
      voiceSrc: staticFile("inputs/voice.wav"),
    },
  };
};

export const MainVertical: React.FC<MainVerticalProps> = ({ captions, beatsSec, voiceSrc, musicSrc, showSafeZone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headerSpring = useSnappySpring(frame, fps, 0, "snappy");
  const headerOpacity = interpolate(headerSpring, [0, 1], [0, 1]);
  const headerY = interpolate(headerSpring, [0, 1], [-30, 0]);

  // Beat pulse: decays over ~0.25 s after each beat (no beats => no pulse)
  const since = framesSinceLastBeat(frame, fps, beatsSec);
  const pulse = Number.isFinite(since) ? interpolate(since, [0, framesFor(250)], [1, 0], { extrapolateRight: "clamp" }) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg, color: COLORS.text, fontFamily: FONT.sans }}>
      <AudioMix voiceSrc={voiceSrc} musicSrc={musicSrc} captions={captions} />

      <div style={{ ...safeZoneStyle, display: "flex", flexDirection: "column", justifyContent: "flex-start", gap: 48 }}>
        <div style={{ opacity: headerOpacity, transform: `translateY(${headerY}px)`, display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              alignSelf: "flex-start",
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 24px",
              borderRadius: 999,
              border: `2px solid ${COLORS.cyan}66`,
              backgroundColor: `${COLORS.cyan}${pulse > 0.5 ? "26" : "14"}`,
              color: COLORS.cyan,
              fontFamily: FONT.mono,
              fontSize: TYPE.label,
            }}
          >
            <Zap size={TYPE.label} />
            <span>MOTION STUDIO // 30 FPS</span>
          </div>
          <h1 style={{ margin: 0, fontFamily: FONT.display, fontSize: TYPE.title, lineHeight: 1.1, color: COLORS.textStrong }}>
            Pipeline Motion Design IA
          </h1>
        </div>

        <MockWorkspace code={SAMPLE_CODE} language="typescript" filename="pulse.ts" enterDelayFrames={framesFor(400)} />

        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: FONT.mono, fontSize: TYPE.label, color: COLORS.muted }}>
          <Layers size={TYPE.label} color={COLORS.magenta} />
          <span>SAFE ZONE 880x1280</span>
        </div>
      </div>

      <KineticCaptions captions={captions} />
      <SafeZoneOverlay force={showSafeZone} />
    </AbsoluteFill>
  );
};
