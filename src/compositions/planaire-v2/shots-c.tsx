/** Planaire v2 shots 18 to 24: wound, rebuild, head under the lens, mouth, in and out, no anus, call to action. */
import React from "react";
import { AbsoluteFill, Img, interpolate, random, useCurrentFrame } from "remotion";
import { FONT } from "../../design/fonts";
import { COLORS, TYPE, rgba } from "../../design/tokens";
import { HandCircle } from "./parts";
import { Annotation, DRAW, DrawLine, PopWords, SZ, Svg, Typed, WORM, Worm, win, wormXY } from "./fx";
import { IMG, at } from "./script";

const CUT_U = 0.6;

/** 18. "Après une coupure, elles migrent vers la plaie": glowing cells travel to the cut end. */
export const Wound: React.FC = () => {
  const f = useCurrentFrame();
  const go = at("wound", 6, "migrent");
  const place = { cx: 690, cy: 1000, scale: 0.8 };
  const [wx, wy] = wormXY(CUT_U * WORM.w, WORM.h / 2, place);
  const zig = Array.from({ length: 9 }, (_, i) => `${wx + (i % 2 ? 14 : -14)} ${wy - 150 + i * 37.5}`).join(" L ");
  const cells = Array.from({ length: 16 }, (_, i) => {
    const [sx, sy] = wormXY((0.08 + random(`w-u-${i}`) * 0.45) * WORM.w, (0.3 + random(`w-v-${i}`) * 0.4) * WORM.h, place);
    const p = win(f, go + i * 1.5, 18);
    return { x: interpolate(p, [0, 1], [sx, wx - 30]), y: interpolate(p, [0, 1], [sy, wy + (random(`w-t-${i}`) - 0.5) * 200]) };
  });
  return (
    <AbsoluteFill>
      <Worm src={IMG.worm} {...place} u1={CUT_U} />
      <Svg>
        <path d={`M ${zig}`} fill="none" stroke={COLORS.accent} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - win(f, 2, DRAW)} style={{ filter: `drop-shadow(0 0 10px ${rgba(COLORS.accent, 0.9)})` }} />
        {cells.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r={11} fill={COLORS.ink} opacity={0.6 + 0.4 * Math.sin(f / 3 + i)} style={{ filter: `drop-shadow(0 0 12px ${rgba(COLORS.ink, 0.95)})` }} />
        ))}
      </Svg>
      <Typed text="après une coupure" at={at("wound", 6, "après")} y={330} until={go} />
      <Typed text="elles migrent" at={go} y={330} />
      <Annotation text="plaie" at={at("wound", 6, "plaie")} x={760} y={700} tx={wx} ty={wy - 120} />
    </AbsoluteFill>
  );
};

/** 19. "Et reconstruisent tout": the missing tail grows back. */
export const Rebuild: React.FC = () => {
  const f = useCurrentFrame();
  const g = win(f, 2, 16);
  const s = 0.68;
  const L = WORM.w * s;
  const u1 = CUT_U + (1 - CUT_U) * g;
  const cx = 540 + (0.5 - u1 / 2) * L;
  return (
    <AbsoluteFill>
      <Worm src={IMG.worm} cx={cx} cy={1000} scale={s} u1={u1} />
      <Typed text="reconstruisent tout" at={0} y={420} />
    </AbsoluteFill>
  );
};

/** 20. "La tête, le cerveau, les yeux": magnifying lens on the head, labels and circles. */
export const Head: React.FC = () => {
  const R = 380;
  const lens = { x: 540, y: 900 };
  const zoom = 4;
  const focus = WORM.brain;
  const local = (u: number, v: number) => [lens.x + (u - focus[0]) * zoom, lens.y + (v - focus[1]) * zoom] as const;
  const [e1x, e1y] = local(WORM.eyes[0][0], WORM.eyes[0][1]);
  const [e2x, e2y] = local(WORM.eyes[1][0], WORM.eyes[1][1]);
  const [bx, by] = local(focus[0] + 40, focus[1]);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: lens.x - R, top: lens.y - R, width: 2 * R, height: 2 * R, borderRadius: "50%", overflow: "hidden", backgroundColor: COLORS.bg }}>
        <Worm src={IMG.worm} cx={R - (focus[0] - WORM.w / 2) * zoom} cy={R - (focus[1] - WORM.h / 2) * zoom} scale={zoom} halo={0} />
      </div>
      <Svg>
        <circle cx={lens.x} cy={lens.y} r={R} fill="none" stroke={COLORS.ink} strokeWidth={16} style={{ filter: `drop-shadow(0 0 20px ${rgba(COLORS.ink, 0.6)})` }} />
        <line x1={lens.x + R * 0.72} y1={lens.y + R * 0.72} x2={lens.x + R * 1.25} y2={lens.y + R * 1.25} stroke={COLORS.ink} strokeWidth={44} strokeLinecap="round" />
      </Svg>
      <Annotation text="tête" at={at("head", 6, "tête")} x={790} y={360} tx={680} ty={560} />
      <Annotation text="cerveau" at={at("head", 6, "cerveau")} x={330} y={1420} tx={bx} ty={by} />
      <HandCircle cx={e1x} cy={e1y} rx={70} ry={55} from={at("head", 6, "yeux")} seed={41} len={DRAW} />
      <HandCircle cx={e2x} cy={e2y} rx={70} ry={55} from={at("head", 6, "yeux") + 3} seed={42} len={DRAW} />
      <Typed text="les yeux" at={at("head", 6, "yeux")} y={330} x={330} variant="annot" />
    </AbsoluteFill>
  );
};

/** 21. "Sa bouche est au milieu du ventre": the pharynx on the stained picture, circled. */
export const Mouth: React.FC = () => {
  const z = 1.55;
  const img = { w: 1280, h: 1458 };
  const target = { u: 0.56 * img.w, v: 0.86 * img.h };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 540 - target.u * z, top: 860 - target.v * z, width: img.w * z, height: img.h * z }}>
        <Img src={IMG.neoblasts} style={{ width: "100%", height: "100%" }} />
      </div>
      <HandCircle cx={540} cy={860} rx={230} ry={200} from={at("mouth", 7, "bouche")} seed={51} len={DRAW} color={COLORS.ink} />
      <Annotation text="bouche" at={at("mouth", 7, "bouche")} x={SZ.cx} y={420} tx={540} ty={650} plate />
      <Annotation text="au milieu du ventre" at={at("mouth", 7, "milieu")} x={SZ.cx} y={1380} tx={540} ty={1070} plate />
    </AbsoluteFill>
  );
};

/** 22. "Elle sert d'entrée et de sortie": one opening, an arrow in and an arrow out. */
export const InOut: React.FC = () => {
  const f = useCurrentFrame();
  const place = { cx: 540, cy: 990, scale: 0.92, vertical: true };
  const [mx, my] = wormXY(0.55 * WORM.w, WORM.h / 2, place);
  const inn = at("inout", 7, "d'entrée");
  const out = at("inout", 7, "sortie");
  return (
    <AbsoluteFill>
      <Worm src={IMG.worm} {...place} extra={`rotate(${Math.sin(f / 9) * 1.5}deg)`} />
      <DrawLine x1={150} y1={my - 330} x2={mx - 40} y2={my - 30} at={inn} width={10} arrow />
      <Typed text="entrée" at={inn + 3} x={230} y={my - 420} variant="annot" width={340} />
      <DrawLine x1={mx + 40} y1={my + 30} x2={930} y2={my + 330} at={out} width={10} arrow />
      <Typed text="sortie" at={out + 3} x={800} y={my + 430} variant="annot" width={300} />
    </AbsoluteFill>
  );
};

/** 23. "Car la planaire n'a pas d'anus": dry cut, tail circled, capitals pop. */
export const Anus: React.FC = () => {
  const place = { cx: 540, cy: 1000, scale: 0.6, vertical: true };
  const [tx, ty] = wormXY(0.95 * WORM.w, WORM.h / 2, place);
  const pas = at("anus", 7, "pas");
  return (
    <AbsoluteFill>
      <Worm src={IMG.worm} {...place} />
      <HandCircle cx={tx} cy={ty - 20} rx={110} ry={90} from={2} seed={61} len={DRAW} />
      <DrawLine x1={tx - 110} y1={ty - 110} x2={tx + 110} y2={ty + 70} at={pas} width={12} />
      <DrawLine x1={tx + 110} y1={ty - 110} x2={tx - 110} y2={ty + 70} at={pas + 3} width={12} />
      <PopWords
        y={700}
        size={TYPE.formula}
        lines={[
          [{ text: "pas", at: pas }],
          [{ text: "d'anus", at: at("anus", 7, "d'anus") }],
        ]}
      />
    </AbsoluteFill>
  );
};

/** 24. "Abonne-toi pour plus de bêtes bizarres": the worm, the call to action, a generic button clicked; held about 3 s. */
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const click = at("outro", 8, "bizarres") + 18;
  const btn = win(f, at("outro", 8, "plus"), 8);
  const cur = win(f, click - 16, 14);
  const pressed = f >= click;
  const press = f >= click && f < click + 4 ? 0.92 : 1;
  const bw = 560;
  const by = 1400;
  return (
    <AbsoluteFill>
      <Worm src={IMG.worm} cx={540} cy={930} scale={0.58} vertical extra={`rotate(${Math.sin(f / 10) * 3}deg)`} />
      <Typed text="abonne-toi" at={0} y={300} variant="formula" />
      <Typed text="pour plus de bêtes bizarres" at={at("outro", 8, "plus")} y={450} variant="annot" />
      <div
        style={{
          position: "absolute",
          left: 540 - bw / 2,
          top: by - 60,
          width: bw,
          height: 120,
          borderRadius: 60,
          backgroundColor: pressed ? COLORS.surface : COLORS.accent,
          border: `4px solid ${pressed ? COLORS.border : COLORS.accent}`,
          color: COLORS.ink,
          fontFamily: FONT.keyword,
          fontWeight: 800,
          fontSize: 58,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: btn,
          boxShadow: pressed ? "none" : `0 0 40px ${rgba(COLORS.accent, 0.7)}`,
          transform: `scale(${(0.6 + 0.4 * btn) * press})`,
        }}
      >
        {pressed ? "abonné" : "s'abonner"}
      </div>
      <Svg>
        <path
          transform={`translate(${interpolate(cur, [0, 1], [1100, 600])} ${interpolate(cur, [0, 1], [1800, by + 10])}) scale(2.2)`}
          d="M 0 0 L 0 34 L 9 26 L 15 40 L 21 37 L 15 24 L 27 24 Z"
          fill={COLORS.ink}
          stroke={COLORS.bg}
          strokeWidth={2}
          opacity={f >= click - 16 ? 1 : 0}
        />
      </Svg>
    </AbsoluteFill>
  );
};
