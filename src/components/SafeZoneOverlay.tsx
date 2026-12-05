import React from "react";
import { AbsoluteFill, getRemotionEnvironment } from "remotion";
import { COLORS, SAFE_ZONE, safeZoneStyle, TYPE } from "../design/tokens";

export interface SafeZoneOverlayProps {
  /** Force display (QA stills: --props='{"showSafeZone":true}'). Always visible in the Studio. */
  force?: boolean;
}

/** QA helper: draws the platform-UI dead zones. Hidden in final renders unless forced. */
export const SafeZoneOverlay: React.FC<SafeZoneOverlayProps> = ({ force = false }) => {
  const { isStudio } = getRemotionEnvironment();
  if (!isStudio && !force) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          ...safeZoneStyle,
          border: `3px dashed ${COLORS.magenta}`,
          boxSizing: "border-box",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: SAFE_ZONE.left,
          top: SAFE_ZONE.top - TYPE.label - 8,
          fontFamily: "monospace",
          fontSize: TYPE.label - 6,
          color: COLORS.magenta,
        }}
      >
        SAFE {SAFE_ZONE.width}x{SAFE_ZONE.height}
      </div>
      {/* dead zones */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: SAFE_ZONE.top, background: "rgba(255,46,151,0.12)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: SAFE_ZONE.bottom, background: "rgba(255,46,151,0.12)" }} />
      <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: SAFE_ZONE.right, background: "rgba(255,46,151,0.12)" }} />
    </AbsoluteFill>
  );
};
