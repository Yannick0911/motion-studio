/** Planaire v2 shots 1 to 9: hook, halves, twins, portrait, fresh water, size, "not all", three pieces, regrowth. */
import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { FONT } from "../../design/fonts";
import { COLORS, TYPE, rgba } from "../../design/tokens";
import { HandCircle } from "./parts";
import { Annotation, DRAW, DrawLine, EnterEl, Photo, SZ, Svg, Typed, WORM, Worm, win } from "./fx";
import { IMG, at } from "./script";

const wiggle = (f: number, seed: number, amp = 2.5) => Math.sin(f / 9 + seed) * amp;

/** 1. "Coupe ce ver en deux": the worm rises, scissors arrive, a red cut line, the halves split. */
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const cut = at("hook", 0, "deux") + 2;
  const split = win(f, cut + 3, 10) * 110;
  const scale = 1.02;
  const cy = 1000;
  return (
    <AbsoluteFill>
      <EnterEl at={0} dir="bottom" len={10}>
        {f < cut + 3 ? (
          <Worm src={IMG.worm} cx={540} cy={cy} scale={scale} vertical extra={`rotate(${wiggle(f, 0, 1.5)}deg)`} />
        ) : (
          <>
            <Worm src={IMG.worm} cx={540} cy={cy - split} scale={scale} vertical u1={0.5} extra={`rotate(${-split / 30}deg)`} />
            <Worm src={IMG.worm} cx={540} cy={cy + split} scale={scale} vertical u0={0.5} extra={`rotate(${split / 30}deg)`} />
          </>
        )}
      </EnterEl>
      <EnterEl at={6} dir="right" len={8}>
        <Img
          src={IMG.scissors}
          style={{
            position: "absolute",
            width: 300,
            left: 760 - interpolate(f, [cut - 4, cut], [0, 170], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            top: cy - 330,
            transform: `rotate(-90deg) rotate(${f >= cut ? -8 : 0}deg)`,
            filter: `drop-shadow(0 0 22px ${rgba(COLORS.ink, 0.35)})`,
          }}
        />
      </EnterEl>
      <DrawLine x1={240} y1={cy} x2={840} y2={cy} at={cut - 3} width={9} />
      <Typed text="coupe ce ver en deux" at={1} y={330} width={SZ.width} />
    </AbsoluteFill>
  );
};

/** 2. "Tu n'obtiens pas deux moitiés mortes": two halves side by side, "mortes" struck out in red. */
export const Halves: React.FC = () => {
  const f = useCurrentFrame();
  const kw = at("halves", 0, "deux", 1);
  const dead = at("halves", 0, "mortes");
  const s = 0.82;
  const L = WORM.w * s;
  return (
    <AbsoluteFill>
      <Worm src={IMG.worm} cx={320} cy={1010 + L / 4} scale={s} vertical u1={0.5} extra={`rotate(${-6 + wiggle(f, 1)}deg)`} />
      <Worm src={IMG.worm} cx={760} cy={1010 - L / 4} scale={s} vertical u0={0.5} extra={`rotate(${6 + wiggle(f, 2)}deg)`} />
      <Typed text={"deux moitiés\nmortes ?"} at={kw} y={400} />
      <DrawLine x1={300} y1={462} x2={700} y2={442} at={dead + 6} width={12} />
    </AbsoluteFill>
  );
};

/** 3. "Tu obtiens deux vers": each half grows back into a whole worm. */
export const Twins: React.FC = () => {
  const f = useCurrentFrame();
  const kw = at("twins", 0, "deux", 2);
  const g = win(f, 2, 16);
  const s = 0.6;
  return (
    <AbsoluteFill>
      <Worm src={IMG.worm} cx={320} cy={1050} scale={s} vertical u1={0.5 + 0.5 * g} extra={`rotate(${wiggle(f, 3)}deg)`} />
      <Worm src={IMG.worm} cx={760} cy={1050} scale={s} vertical u0={0.5 - 0.5 * g} extra={`rotate(${wiggle(f, 4)}deg)`} />
      <Typed text="deux vers" at={kw} y={380} variant="formula" />
      <HandCircle cx={320} cy={1050} rx={170} ry={500} from={kw + 6} seed={3} len={DRAW} />
      <HandCircle cx={760} cy={1050} rx={170} ry={500} from={kw + 9} seed={4} len={DRAW} />
    </AbsoluteFill>
  );
};

/** 4. "C'est une planaire": the worm comes from far away, the name is typed over it. */
export const Portrait: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Worm src={IMG.worm} cx={540} cy={960} scale={1.1} vertical extra={`rotate(${8 + wiggle(f, 5, 2)}deg)`} />
      <Typed text="planaire" at={at("planaire", 1, "planaire")} y={960} variant="formula" />
    </AbsoluteFill>
  );
};

/** 5. "Un ver plat d'eau douce": free stream photo, the worm glides, red label "ver plat". */
export const Water: React.FC = () => {
  const f = useCurrentFrame();
  const x = 470 + f * 3;
  return (
    <AbsoluteFill>
      <Photo src={IMG.stream} dim={0.35} position="50% 70%" />
      <Worm src={IMG.worm} cx={x} cy={1180} scale={0.46} extra={`rotate(${-4 + wiggle(f, 6, 1.5)}deg)`} />
      <Annotation text="ver plat" at={at("water", 1, "plat")} x={360} y={860} tx={x - 80} ty={1150} />
      <Typed text="eau douce" at={at("water", 1, "d'eau")} y={420} variant="formula" />
    </AbsoluteFill>
  );
};

/** 6. "De quelques millimètres à quelques centimètres": a ruler that zooms out while the worm grows. */
export const Ruler: React.FC = () => {
  const f = useCurrentFrame();
  const mm = at("ruler", 1, "millimètres");
  const cm = at("ruler", 1, "centimètres");
  const zoom = interpolate(win(f, cm - 2, 12), [0, 1], [40, 15]);
  const wormMm = interpolate(win(f, cm - 2, 14), [0, 1], [6, 40]);
  const x0 = 110;
  const y = 1200;
  const ticks = Array.from({ length: 61 }, (_, i) => i).filter((i) => x0 + i * zoom <= 1010);
  const len = wormMm * zoom;
  return (
    <AbsoluteFill>
      <Svg>
        <line x1={x0} y1={y} x2={1010} y2={y} stroke={COLORS.ink} strokeWidth={4} />
        {ticks.map((i) => {
          const h = i % 10 === 0 ? 70 : i % 5 === 0 ? 46 : 26;
          return <line key={i} x1={x0 + i * zoom} y1={y} x2={x0 + i * zoom} y2={y + h} stroke={COLORS.ink} strokeWidth={i % 10 === 0 ? 5 : 3} />;
        })}
      </Svg>
      {ticks
        .filter((i) => i % 10 === 0 && i > 0 && x0 + i * zoom <= 900)
        .map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x0 + i * zoom,
              top: y + 110,
              fontFamily: FONT.keyword,
              fontWeight: 800,
              fontSize: TYPE.label * 1.6,
              color: COLORS.ink,
              opacity: win(f, cm, 6),
              transform: "translateX(-50%)",
            }}
          >
            {`${i / 10} cm`}
          </div>
        ))}
      <Worm src={IMG.worm} cx={x0 + len / 2} cy={y - 90} scale={len / WORM.w} />
      <HandCircle cx={x0 + 3 * zoom} cy={y - 40} rx={4 * zoom + 30} ry={110} from={mm} seed={7} len={DRAW} />
      <Typed text="quelques mm" at={mm} y={420} until={cm} />
      <Typed text="à quelques cm" at={cm} y={420} />
    </AbsoluteFill>
  );
};

/** 7. "Et ce n'est pas tout": dry cut onto the electron microscope picture. */
export const NotAll: React.FC = () => (
  <AbsoluteFill>
    <Photo src={IMG.sem} dim={0.3} position="40% 50%" scale={1.15} />
    <Typed text="et ce n'est pas tout" at={2} y={960} />
  </AbsoluteFill>
);

/** 8. "Coupe-la en trois": two red cuts, three pieces drift apart. */
export const Three: React.FC = () => {
  const f = useCurrentFrame();
  const c = at("three", 2, "trois");
  const gap = win(f, c + 8, 10) * 80;
  const s = 0.78;
  const L = WORM.w * s;
  const cy = 1010;
  const top = cy - L / 2;
  const pieces = [0, 1, 2].map((k) => (
    <Worm key={k} src={IMG.worm} cx={540} cy={cy + (k - 1) * gap} scale={s} vertical u0={k / 3} u1={(k + 1) / 3} extra={`rotate(${(k - 1) * gap * 0.06}deg)`} />
  ));
  return (
    <AbsoluteFill>
      {pieces}
      <DrawLine x1={300} y1={top + L / 3} x2={780} y2={top + L / 3} at={c - 2} width={9} />
      <DrawLine x1={300} y1={top + (2 * L) / 3} x2={780} y2={top + (2 * L) / 3} at={c + 4} width={9} />
      <Typed text="en trois" at={c - 4} y={300} />
    </AbsoluteFill>
  );
};

/** 9. "Chaque morceau reforme un ver complet": each piece grows back into a smaller whole worm. */
export const Regrow: React.FC = () => {
  const f = useCurrentFrame();
  const g = win(f, at("regrow", 2, "reforme"), 20);
  const done = at("regrow", 2, "complet");
  const s = interpolate(g, [0, 1], [0.62, 0.5]);
  const L = WORM.w * s;
  return (
    <AbsoluteFill>
      {[0, 1, 2].map((k) => {
        const u0 = (k / 3) * (1 - g);
        const u1 = ((k + 1) / 3) * (1 - g) + g;
        const uc = (u0 + u1) / 2;
        const x = 250 + k * 290;
        return <Worm key={k} src={IMG.worm} cx={x} cy={1040 - (uc - 0.5) * L} scale={s} vertical u0={u0} u1={u1} extra={`rotate(${wiggle(f, k)}deg)`} />;
      })}
      <Typed text="un ver complet" at={at("regrow", 2, "un")} y={330} />
      {[0, 1, 2].map((k) => (
        <HandCircle key={k} cx={250 + k * 290} cy={1040} rx={135} ry={420} from={done + k * 3} seed={10 + k} len={DRAW} />
      ))}
    </AbsoluteFill>
  );
};
