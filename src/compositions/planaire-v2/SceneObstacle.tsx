import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../../design/fonts";
import { COLORS, SPRING, rgba, safeZoneStyle } from "../../design/tokens";
import { Keyword, Place } from "./parts";
import { CUE } from "./script";

/** Scene 4: the false obstacle, "mais attends, comment ?" (R3, R8). */
export const SceneObstacle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { wait, how } = CUE.obstacle;
  const p = frame < how ? 0 : spring({ frame: frame - how, fps, config: SPRING.punchy });
  return (
    <div style={safeZoneStyle}>
      <Keyword text="MAIS ATTENDS" from={wait} y={400} />
      {frame >= how ? (
        <Place x={440} y={780} extra={`scale(${0.5 + 0.5 * p})`} style={{ opacity: Math.min(1, p * 2) }}>
          <div style={{ fontFamily: FONT.keyword, fontWeight: 800, fontSize: 560, lineHeight: 1, color: COLORS.accent, textShadow: `0 0 70px ${rgba(COLORS.accent, 0.75)}` }}>?</div>
        </Place>
      ) : null}
      <Keyword text="COMMENT ?" from={how + 4} y={1130} />
    </div>
  );
};
