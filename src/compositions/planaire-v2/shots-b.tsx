/** Planaire v2 shots 10 to 17: 1898, Morgan, fragment, 1/279, the question, neoblasts, stem cells, adults. */
import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { COLORS, TYPE, rgba } from "../../design/tokens";
import { HandCircle } from "./parts";
import { Annotation, Cutout, DRAW, Photo, PopWords, SZ, Svg, Typed, WORM, Worm, win } from "./fx";
import { IMG, at } from "./script";

/** 10. "En 1898": Morgan's portrait slides in, the year is typed. */
export const Year: React.FC = () => (
  <AbsoluteFill>
    <Cutout src={IMG.morgan} style={{ left: 60, top: 560, width: 1080 }} />
    <Typed text="1898" at={at("year", 3, "mille")} y={400} variant="formula" />
  </AbsoluteFill>
);

/** 11. "Le biologiste Thomas Hunt Morgan": zoom on the face, red name label. */
export const Morgan: React.FC = () => (
  <AbsoluteFill>
    <Cutout src={IMG.morgan} style={{ left: -174, top: 180, width: 1700 }} halo={0} />
    <Typed text="biologiste" at={at("morgan", 3, "biologiste")} y={1400} variant="annot" />
    <Annotation text="Thomas Hunt Morgan" at={at("morgan", 3, "thomas")} x={SZ.cx} y={300} tx={420} ty={560} />
  </AbsoluteFill>
);

/** 12. "Un fragment": a tiny piece leaves the worm and gets circled. */
export const Fragment: React.FC = () => {
  const f = useCurrentFrame();
  const c = at("fragment", 3, "fragment");
  const move = win(f, c - 4, 12);
  const s = 0.72;
  const piece = { u0: 0.46, u1: 0.5 };
  const px = interpolate(move, [0, 1], [300, 760]);
  const py = interpolate(move, [0, 1], [0, -60]);
  return (
    <AbsoluteFill>
      <Worm src={IMG.worm} cx={300} cy={980} scale={s} vertical u1={piece.u0} />
      <Worm src={IMG.worm} cx={300} cy={980} scale={s} vertical u0={piece.u1} />
      <Worm src={IMG.worm} cx={px} cy={980 + py} scale={s} vertical u0={piece.u0} u1={piece.u1} extra={`rotate(${move * 30}deg)`} />
      <HandCircle cx={760} cy={920 + ((piece.u0 + piece.u1) / 2 - 0.5) * WORM.w * s} rx={120} ry={90} from={c + 6} seed={21} len={DRAW} />
      <Typed text="un fragment" at={c} y={420} />
    </AbsoluteFill>
  );
};

/** 13. "1/279 du ver suffisait": the reference formula shot, circled in red. */
export const Fraction: React.FC = () => {
  const ring = at("fraction", 3, "soixante-dix-neuvième");
  return (
    <AbsoluteFill>
      <Typed text="1/279" at={0} y={880} variant="formula" size={TYPE.formula * 1.6} />
      <HandCircle cx={540} cy={880} rx={360} ry={170} from={ring} seed={22} len={DRAW} />
      <Annotation text="du ver" at={at("fraction", 3, "ver")} x={SZ.cx} y={1300} tx={600} ty={1000} />
      <Typed text="suffisait" at={at("fraction", 3, "suffisait")} y={420} />
    </AbsoluteFill>
  );
};

/** Red question mark path, centered on (0, 0), about 640 px tall. */
const QMARK = "M -165 -150 C -165 -380, 175 -380, 175 -180 C 175 -60, 0 -50, 0 90";

/** 14. "Comment un si petit morceau sait-il ce qui lui manque ?": capitals pop word by word over a red "?" that turns into a cell. */
export const Question: React.FC = () => {
  const f = useCurrentFrame();
  const q = (word: string) => at("question", 4, word);
  const draw = win(f, q("comment"), 12);
  const morph = q("manque") + 10;
  const qScale = 1 - win(f, morph, 5);
  const cell = win(f, morph + 2, 8);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, filter: "blur(7px) brightness(0.45)" }}>
        <Worm src={IMG.worm} cx={1500} cy={960} scale={3.4} halo={0} />
      </div>
      <Svg>
        <g transform={`translate(540 860) scale(${qScale})`} style={{ filter: `drop-shadow(0 0 16px ${rgba(COLORS.accent, 0.9)})` }}>
          <path d={QMARK} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} fill="none" stroke={COLORS.accent} strokeWidth={26} strokeLinecap="round" />
          <circle cx={0} cy={230} r={34 * draw} fill={COLORS.accent} />
        </g>
        <g transform={`translate(540 860) scale(${cell * (1 + 0.15 * Math.sin(cell * Math.PI))})`}>
          <circle r={170} fill={COLORS.accent} style={{ filter: `drop-shadow(0 0 40px ${rgba(COLORS.accent, 0.9)})` }} />
          <circle r={70} cx={20} cy={-10} fill={rgba(COLORS.ink, 0.35)} />
        </g>
      </Svg>
      {f < morph ? (
        <PopWords
          y={860}
          lines={[
            [{ text: "comment", at: q("comment") }],
            [{ text: "sait-il", at: q("sait-il") }],
            [
              { text: "ce", at: q("ce") },
              { text: "qui", at: q("qui") },
              { text: "lui", at: q("lui") },
            ],
            [{ text: "manque ?", at: q("manque") }],
          ]}
        />
      ) : null}
      <Typed text="un si petit morceau" at={q("petit")} y={1420} variant="annot" until={morph} />
    </AbsoluteFill>
  );
};

/** 15. "Son secret, les néoblastes": radial zoom into the stained worm, the word is typed. */
export const Neoblasts: React.FC = () => (
  <AbsoluteFill>
    <Photo src={IMG.neoblasts} dim={0.3} position="50% 30%" />
    <Typed text="son secret" at={at("neoblasts", 5, "secret")} y={330} variant="annot" plate />
    <Typed text="néoblastes" at={at("neoblasts", 5, "néoblastes")} y={900} variant="formula" />
  </AbsoluteFill>
);

/** 16. "Des cellules souches présentes partout": close-up, red label, quick circles everywhere. */
export const Stem: React.FC = () => {
  const p = at("stem", 5, "partout");
  const spots = [
    [330, 980],
    [720, 1150],
    [520, 1370],
    [780, 800],
  ];
  return (
    <AbsoluteFill>
      <Photo src={IMG.neoblasts} dim={0.3} position="50% 45%" scale={1.9} />
      <Annotation text="cellules souches" at={at("stem", 5, "cellules")} x={SZ.cx} y={380} tx={560} ty={760} plate />
      {spots.map(([x, y], i) => (
        <HandCircle key={i} cx={x} cy={y} rx={85} ry={75} from={p + i * 4} seed={30 + i} len={DRAW} color={COLORS.ink} />
      ))}
    </AbsoluteFill>
  );
};

/** 17. "Même chez l'adulte": the whole adult worm, keyword on top. */
export const Adult: React.FC = () => {
  const f = useCurrentFrame();
  const sparks = Array.from({ length: 18 }, (_, i) => {
    const u = 0.08 + random(`sp-u-${i}`) * 0.84;
    const v = 0.3 + random(`sp-v-${i}`) * 0.4;
    const on = 0.5 + 0.5 * Math.sin(f / 4 + i * 1.7);
    return { x: 540 - (v * WORM.h - WORM.h / 2) * 0.95, y: 1010 + (u * WORM.w - WORM.w / 2) * 0.95, on };
  });
  return (
    <AbsoluteFill>
      <Worm src={IMG.worm} cx={540} cy={1010} scale={0.95} vertical />
      <Svg>
        {sparks.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={9} fill={COLORS.ink} opacity={s.on} style={{ filter: `drop-shadow(0 0 10px ${rgba(COLORS.ink, 0.9)})` }} />
        ))}
      </Svg>
      <Typed text="même chez l'adulte" at={at("adult", 5, "même")} y={330} />
    </AbsoluteFill>
  );
};

