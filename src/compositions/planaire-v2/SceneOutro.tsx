import React from "react";
import { Bell } from "lucide-react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../../design/fonts";
import { COLORS, EASE, SPRING, TYPE, rgba, safeZoneStyle } from "../../design/tokens";
import { Planarian } from "../planaire/Planarian";
import { Keyword, Place } from "./parts";
import { CUE } from "./script";

const L = 700;
const T = 170;

/** Scene 7: call to action, then a held final shot (R2, R10). */
export const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { sub, more } = CUE.outro;
  const enter = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp", easing: EASE.out });
  const pillAt = more + 30;
  const pill = frame < pillAt ? 0 : spring({ frame: frame - pillAt, fps, config: SPRING.punchy });
  const beat = 1 + 0.03 * Math.sin(frame / 5);
  return (
    <div style={safeZoneStyle}>
      <Keyword text="Abonne-toi" from={sub} to={more} y={430} />
      <Keyword text="plus de bêtes bizarres" from={more} y={430} size={92} color={COLORS.cyan} />
      <Place x={440} y={780} width={L} extra={`scale(${0.9 + 0.1 * enter})`} style={{ opacity: enter }}>
        <Planarian length={L} thickness={T} phase={frame * 0.2} amplitude={34} glow={24} />
      </Place>
      {frame >= pillAt ? (
        <Place x={440} y={1090} extra={`scale(${(0.6 + 0.4 * pill) * beat})`} style={{ opacity: Math.min(1, pill * 2) }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 20,
              padding: "20px 44px",
              borderRadius: 999,
              backgroundColor: COLORS.accent,
              boxShadow: `0 0 50px ${rgba(COLORS.accent, 0.6)}`,
              color: COLORS.textStrong,
              fontFamily: FONT.keyword,
              fontWeight: 800,
              fontSize: TYPE.annotation,
              whiteSpace: "nowrap",
            }}
          >
            <Bell size={TYPE.annotation} color={COLORS.textStrong} />
            <span>S'ABONNER</span>
          </div>
        </Place>
      ) : null}
    </div>
  );
};
