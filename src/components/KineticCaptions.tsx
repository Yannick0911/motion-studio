import React, { useMemo } from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { createTikTokStyleCaptions, type Caption } from "@remotion/captions";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import { SPRING_PRESETS } from "../utils/motion";

const { fontFamily } = loadFont("normal", {
  weights: ["700"],
  subsets: ["latin"],
});

export interface KineticCaptionsProps {
  captions: Caption[];
  /** Combine words into pages within this window (ms). Default: 1100ms (2-4 words per beat). */
  combineTokensWithinMilliseconds?: number;
  /** Highlight color for the active word. Default: neon cyan #00F0FF. */
  highlightColor?: string;
  /** Vertical offset from bottom of the 900x1500 safe zone (px). Default: 180px. */
  bottomOffset?: number;
}

export const KineticCaptions: React.FC<KineticCaptionsProps> = ({
  captions,
  combineTokensWithinMilliseconds = 1100,
  highlightColor = "#00F0FF",
  bottomOffset = 180,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTimeMs = (frame / fps) * 1000;

  const { pages } = useMemo(() => {
    return createTikTokStyleCaptions({
      captions,
      combineTokensWithinMilliseconds,
    });
  }, [captions, combineTokensWithinMilliseconds]);

  const currentPage = useMemo(() => {
    return pages.find(
      (page) =>
        currentTimeMs >= page.startMs &&
        currentTimeMs < page.startMs + page.durationMs
    );
  }, [pages, currentTimeMs]);

  if (!currentPage) {
    return null;
  }

  const pageStartFrame = Math.round((currentPage.startMs / 1000) * fps);
  const popProgress = spring({
    frame: Math.max(0, frame - pageStartFrame),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const scale = 0.88 + popProgress * 0.12;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: bottomOffset,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: 840,
          textAlign: "center",
          fontFamily,
          fontSize: 64,
          fontWeight: 700,
          lineHeight: 1.15,
          letterSpacing: "-0.02em",
          textTransform: "uppercase",
          transform: `scale(${scale})`,
          padding: "14px 28px",
          borderRadius: 20,
          backgroundColor: "rgba(13, 17, 23, 0.78)",
          border: "1px solid rgba(48, 54, 61, 0.85)",
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.55)",
          whiteSpace: "pre-wrap",
        }}
      >
        {currentPage.tokens.map((token) => {
          const isActive =
            currentTimeMs >= token.fromMs && currentTimeMs < token.toMs;

          return (
            <span
              key={`${token.fromMs}-${token.text}`}
              style={{
                color: isActive ? highlightColor : "#F0F6FC",
                textShadow: isActive
                  ? `0 0 24px ${highlightColor}88, 0 4px 12px rgba(0,0,0,0.9)`
                  : "0 4px 12px rgba(0,0,0,0.9)",
              }}
            >
              {token.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
