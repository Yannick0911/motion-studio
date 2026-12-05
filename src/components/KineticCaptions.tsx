import React, { useMemo } from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { createTikTokStyleCaptions, type Caption } from "@remotion/captions";
import { FONT } from "../design/fonts";
import { COLORS, SAFE_ZONE, SPRING, TYPE, safeZoneStyle } from "../design/tokens";

export interface KineticCaptionsProps {
  captions: Caption[];
  /** Combine words into pages within this window (ms). Default: 900ms (2-4 words per beat). */
  combineTokensWithinMilliseconds?: number;
  /** Highlight color for the active word. Default: neon cyan. */
  highlightColor?: string;
  /** Extra offset (px) above the bottom edge of the SAFE ZONE (not of the canvas). Default: 0. */
  bottomOffset?: number;
}

/** Word-by-word captions, positioned relative to SAFE_ZONE (never hidden by platform UI). */
export const KineticCaptions: React.FC<KineticCaptionsProps> = ({
  captions,
  combineTokensWithinMilliseconds = 900,
  highlightColor = COLORS.cyan,
  bottomOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTimeMs = (frame / fps) * 1000;

  const { pages } = useMemo(
    () => createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds }),
    [captions, combineTokensWithinMilliseconds]
  );

  const currentPage = pages.find(
    (page) => currentTimeMs >= page.startMs && currentTimeMs < page.startMs + page.durationMs
  );
  if (!currentPage) return null;

  const pageStartFrame = Math.round((currentPage.startMs / 1000) * fps);
  const pop = spring({
    frame: Math.max(0, frame - pageStartFrame),
    fps,
    config: SPRING.punchy,
  });
  const scale = 0.86 + pop * 0.14;

  return (
    <div
      style={{
        ...safeZoneStyle,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
        paddingBottom: bottomOffset,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: SAFE_ZONE.width,
          textAlign: "center",
          fontFamily: FONT.display,
          fontSize: TYPE.caption,
          fontWeight: 700,
          lineHeight: 1.15,
          letterSpacing: "-0.02em",
          textTransform: "uppercase",
          transform: `scale(${scale})`,
          padding: "14px 28px",
          borderRadius: 24,
          backgroundColor: "rgba(13, 17, 23, 0.82)",
          border: `2px solid ${COLORS.border}`,
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.55)",
          whiteSpace: "pre-wrap",
        }}
      >
        {currentPage.tokens.map((token) => {
          const isActive = currentTimeMs >= token.fromMs && currentTimeMs < token.toMs;
          return (
            <span
              key={`${token.fromMs}-${token.text}`}
              style={{
                color: isActive ? highlightColor : COLORS.textStrong,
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
    </div>
  );
};
