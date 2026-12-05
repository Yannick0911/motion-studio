/**
 * Planaire v2 motion primitives, built from the frame-by-frame reading of the inspiration
 * (docs/inspiration-analysis.md section 10): cut-outs that arrive and leave with directional motion blur,
 * a slow push-in on every shot, text typed character by character, words that pop, lines drawn then labelled.
 * Coordinates are canvas pixels (1080x1920); text must stay inside SAFE_ZONE.
 */
import React, { createContext, useContext, useId } from "react";
import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../../design/fonts";
import { COLORS, MOTION, SAFE_ZONE, TYPE, VIDEO, framesFor, rgba } from "../../design/tokens";
import { motionBlur, typedCount } from "./timing";

export const ENTER = framesFor(MOTION.enterMs);
export const EXIT = framesFor(MOTION.exitMs);
export const DRAW = framesFor(MOTION.drawMs);
/** Horizontal center of the safe zone and its vertical bounds, in canvas px. */
export const SZ = {
  cx: SAFE_ZONE.left + SAFE_ZONE.width / 2,
  top: SAFE_ZONE.top,
  bottom: SAFE_ZONE.top + SAFE_ZONE.height,
  width: SAFE_ZONE.width,
} as const;

const MAX_PUSH = 0.08;

export type Dir = "bottom" | "top" | "left" | "right" | "far" | "zoom" | "cut";

/** Shot window (absolute start, duration) shared with the shot content. */
export const ShotContext = createContext<{ from: number; dur: number }>({ from: 0, dur: 60 });
export const useShot = () => useContext(ShotContext);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const win = (frame: number, from: number, len: number, easing = Easing.bezier(0.16, 1, 0.3, 1)) =>
  interpolate(frame, [from, from + len], [0, 1], { ...clamp, easing });

/** Offset of a subject that is `p` of the way in (0 = off screen, 1 = in place). */
const pose = (dir: Dir, p: number) => {
  const k = 1 - p;
  switch (dir) {
    case "bottom":
      return { x: 0, y: k * 1800, s: 1 };
    case "top":
      return { x: 0, y: -k * 1800, s: 1 };
    case "left":
      return { x: -k * 1300, y: 0, s: 1 };
    case "right":
      return { x: k * 1300, y: 0, s: 1 };
    case "far":
      return { x: 0, y: 0, s: 0.03 + 0.97 * p };
    case "zoom":
      return { x: 0, y: 0, s: 1 + k * 2.4 };
    default:
      return { x: 0, y: 0, s: 1 };
  }
};

const poseAt = (f: number, dur: number, enter: Dir, exit: Dir) => {
  const pin = enter === "cut" ? 1 : win(f, 0, ENTER);
  const pout = exit === "cut" ? 0 : interpolate(f, [dur - EXIT, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const a = pose(enter, pin);
  const b = pose(exit, 1 - pout);
  return { x: a.x + b.x, y: a.y + b.y, s: a.s * b.s };
};

/** SVG Gaussian blur with separate x / y deviations (directional motion blur). */
const BlurFilter: React.FC<{ id: string; x: number; y: number }> = ({ id, x, y }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation={`${x.toFixed(2)} ${y.toFixed(2)}`} />
    </filter>
  </svg>
);

const useBlurId = () => `mb${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

/**
 * Moves its children in and out like the reference: fast ease-out entrance with motion blur, slow push-in,
 * accelerating exit with motion blur. A "cut" exit disappears when the next shot starts.
 */
export const Moving: React.FC<{ enter: Dir; exit: Dir; push?: number; punchAt?: number; origin?: string; children: React.ReactNode; overlap: number }> = ({
  enter,
  exit,
  push = MOTION.pushInPerSec,
  punchAt,
  origin = "50% 50%",
  children,
  overlap,
}) => {
  const f = useCurrentFrame();
  const { dur } = useShot();
  const id = useBlurId();
  if (exit === "cut" && f >= dur - overlap) return null;
  // Mid-shot reframe (reference 11.6 s and 36 s): a quick 10 % zoom; its speed feeds the blur below.
  const punch = (t: number) => (punchAt === undefined ? 1 : 1 + 0.1 * win(t, punchAt, 8));
  const a0 = poseAt(f, dur, enter, exit);
  const b0 = poseAt(f - 1, dur, enter, exit);
  const a = { ...a0, s: a0.s * punch(f) };
  const b = { ...b0, s: b0.s * punch(f - 1) };
  const mb = motionBlur(a.x - b.x, a.y - b.y, MOTION.blurPerPx, 60);
  const zb = Math.min(28, Math.abs(a.s - b.s) * 40);
  const bx = mb.x + zb;
  const by = mb.y + zb;
  const blurred = bx + by > 0.6;
  // Push-in capped at 8 % so text placed near the safe-zone edges stays inside it on long shots.
  const scale = a.s * (1 + Math.min(MAX_PUSH, (push * f) / VIDEO.fps));
  return (
    <AbsoluteFill style={{ transformOrigin: origin, filter: blurred ? `url(#${id})` : undefined, transform: `translate(${a.x}px, ${a.y}px) scale(${scale})` }}>
      {blurred ? <BlurFilter id={id} x={bx} y={by} /> : null}
      {children}
    </AbsoluteFill>
  );
};

/** One element entering on its own (inside a shot) with the same blur-motion language. */
export const EnterEl: React.FC<{ at: number; dir: Dir; len?: number; children: React.ReactNode }> = ({ at, dir, len = ENTER, children }) => {
  const f = useCurrentFrame();
  const id = useBlurId();
  if (f < at) return null;
  const a = pose(dir, win(f, at, len));
  const b = pose(dir, win(f - 1, at, len));
  const mb = motionBlur(a.x - b.x, a.y - b.y, MOTION.blurPerPx, 50);
  const zb = Math.min(24, Math.abs(a.s - b.s) * 40);
  const blurred = mb.x + mb.y + zb > 0.6;
  return (
    <AbsoluteFill style={{ filter: blurred ? `url(#${id})` : undefined, transform: `translate(${a.x}px, ${a.y}px) scale(${a.s})` }}>
      {blurred ? <BlurFilter id={id} x={mb.x + zb} y={mb.y + zb} /> : null}
      {children}
    </AbsoluteFill>
  );
};

type Variant = "keyword" | "formula" | "caps" | "annot";

/** Dark rounded plate behind a label, for labels over busy or red photos. */
const PLATE: React.CSSProperties = { backgroundColor: rgba(COLORS.bg, 0.82), borderRadius: 18, padding: "6px 22px", display: "inline-block" };

const variantStyle = (v: Variant, size?: number): React.CSSProperties => {
  const ink = COLORS.ink;
  switch (v) {
    case "annot":
      return {
        fontFamily: FONT.keyword,
        fontWeight: 800,
        fontSize: size ?? TYPE.annotation,
        color: COLORS.accent,
        textShadow: `0 0 18px ${rgba(COLORS.accent, 0.75)}, 0 2px 10px ${rgba(COLORS.bg, 0.9)}`,
      };
    case "caps":
      return {
        fontFamily: FONT.keyword,
        fontWeight: 800,
        fontSize: size ?? TYPE.keyword,
        color: ink,
        textTransform: "uppercase",
        WebkitTextStroke: `16px ${COLORS.bg}`,
        paintOrder: "stroke fill",
        textShadow: `0 8px 30px ${rgba(COLORS.bg, 0.9)}`,
      };
    default:
      return {
        fontFamily: FONT.keyword,
        fontWeight: 800,
        fontSize: size ?? (v === "formula" ? TYPE.formula : TYPE.keyword),
        color: ink,
        textShadow: `0 0 26px ${rgba(ink, 0.55)}, 0 0 3px ${rgba(ink, 0.6)}, 0 6px 24px ${rgba(COLORS.bg, 0.9)}`,
      };
  }
};

/** Center-anchored text box in canvas px; width defaults to the safe-zone width. */
const TextBox: React.FC<{ x: number; y: number; width?: number; style: React.CSSProperties; children: React.ReactNode }> = ({ x, y, width = SZ.width, style, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width,
      lineHeight: 1.02,
      letterSpacing: "-0.01em",
      textAlign: "center",
      whiteSpace: "pre-wrap",
      ...style,
      transform: "translate(-50%, -50%)",
    }}
  >
    {children}
  </div>
);

/** Text typed character by character from local frame `at` (reference: about 24 characters per second). */
export const Typed: React.FC<{ text: string; at: number; x?: number; y: number; variant?: Variant; size?: number; width?: number; until?: number; plate?: boolean }> = ({
  text,
  at,
  x = SZ.cx,
  y,
  variant = "keyword",
  size,
  width,
  until,
  plate = false,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at || (until !== undefined && f >= until)) return null;
  const n = typedCount(f, at, MOTION.typeCps, fps, text.length);
  return (
    <TextBox x={x} y={y} width={width} style={variantStyle(variant, size)}>
      <span style={plate ? PLATE : undefined}>
        {[...text].map((c, i) => (
          <span key={i} style={{ opacity: Math.max(0, Math.min(1, n - i)) }}>
            {c}
          </span>
        ))}
      </span>
    </TextBox>
  );
};

/** Words that pop one by one (each at its own local frame), like the reference question in capitals. */
export const PopWords: React.FC<{ lines: { text: string; at: number }[][]; x?: number; y: number; variant?: Variant; size?: number }> = ({
  lines,
  x = SZ.cx,
  y,
  variant = "caps",
  size,
}) => {
  const f = useCurrentFrame();
  return (
    <TextBox x={x} y={y} style={variantStyle(variant, size)}>
      {lines.map((ws, li) => (
        <div key={li}>
          {ws.map((w, wi) => {
            const p = win(f, w.at, 3);
            return (
              <span key={wi} style={{ display: "inline-block", margin: "0 0.12em", opacity: f < w.at ? 0 : 1, transform: `scale(${1.35 - 0.35 * p})` }}>
                {w.text}
              </span>
            );
          })}
        </div>
      ))}
    </TextBox>
  );
};

/** Full-canvas SVG layer. */
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
    {children}
  </svg>
);

/** Red line drawn from (x1, y1) to (x2, y2) from local frame `at`, ending on a dot. */
export const DrawLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; at: number; width?: number; arrow?: boolean; color?: string }> = ({
  x1,
  y1,
  x2,
  y2,
  at,
  width = 6,
  arrow = false,
  color = COLORS.accent,
}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = win(f, at, DRAW);
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = (s: number) => `${ex + Math.cos(ang + s) * -34} ${ey + Math.sin(ang + s) * -34}`;
  return (
    <Svg>
      <g style={{ filter: `drop-shadow(0 0 10px ${rgba(color, 0.85)})` }}>
        <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={width} strokeLinecap="round" />
        {arrow ? (
          <path d={`M ${head(0.5)} L ${ex} ${ey} L ${head(-0.5)}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p} />
        ) : (
          <circle cx={x2} cy={y2} r={10 * p} fill={color} />
        )}
      </g>
    </Svg>
  );
};

/** Reference annotation: the line is drawn first, then the red label is typed at the line start. */
export const Annotation: React.FC<{ text: string; at: number; x: number; y: number; tx: number; ty: number; size?: number; plate?: boolean }> = ({
  text,
  at,
  x,
  y,
  tx,
  ty,
  size,
  plate,
}) => {
  const s = size ?? TYPE.annotation;
  const startY = ty > y ? y + s * 0.65 : y - s * 0.65;
  return (
    <>
      <DrawLine x1={x} y1={startY} x2={tx} y2={ty} at={at} color={plate ? COLORS.ink : COLORS.accent} />
      <Typed text={text} at={at + Math.round(DRAW / 2)} x={x} y={y} variant="annot" size={s} width={SZ.width - 40} plate={plate} />
    </>
  );
};

/** Cut-out image with the soft white halo of the reference. */
export const Cutout: React.FC<{ src: string; style?: React.CSSProperties; halo?: number }> = ({ src, style, halo = 0.32 }) => (
  <Img src={src} style={{ position: "absolute", maxWidth: "none", ...style, filter: halo ? `drop-shadow(0 0 26px ${rgba(COLORS.ink, halo)})` : undefined }} />
);

/** Full-bleed photo, cover-fitted, darkened so white text stays readable. */
export const Photo: React.FC<{ src: string; dim?: number; blur?: number; position?: string; scale?: number }> = ({ src, dim = 0.35, blur = 0, position = "50% 50%", scale = 1 }) => (
  <AbsoluteFill>
    <Img
      src={src}
      style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: position, filter: blur ? `blur(${blur}px)` : undefined, transform: `scale(${scale})` }}
    />
    <AbsoluteFill style={{ backgroundColor: rgba(COLORS.bg, dim) }} />
  </AbsoluteFill>
);

/** Planarian photo geometry (public/inputs/planaire_v2/img/worm.png, head on the left). */
export const WORM = { w: 1480, h: 399, eyes: [[82, 152], [74, 218]] as const, brain: [118, 186] as const, tip: [8, 186] as const, mid: [800, 200] as const };

export type WormPlace = { cx: number; cy: number; scale: number; vertical?: boolean };

/** Canvas position of image pixel (u, v) for a worm placed at (cx, cy); vertical = head up. */
export function wormXY(u: number, v: number, { cx, cy, scale, vertical }: WormPlace): [number, number] {
  const du = (u - WORM.w / 2) * scale;
  const dv = (v - WORM.h / 2) * scale;
  return vertical ? [cx - dv, cy + du] : [cx + du, cy + dv];
}

/** The planarian cut-out, optionally clipped to the image-x range [u0, u1] (fractions) to show a piece. */
export const Worm: React.FC<WormPlace & { src: string; u0?: number; u1?: number; halo?: number; extra?: string }> = ({
  src,
  cx,
  cy,
  scale,
  vertical,
  u0 = 0,
  u1 = 1,
  halo,
  extra = "",
}) => (
  <Cutout
    src={src}
    halo={halo}
    style={{
      left: cx - (WORM.w * scale) / 2,
      top: cy - (WORM.h * scale) / 2,
      width: WORM.w * scale,
      height: WORM.h * scale,
      clipPath: `inset(-20% ${((1 - u1) * 100).toFixed(2)}% -20% ${(u0 * 100).toFixed(2)}%)`,
      transform: `${vertical ? "rotate(90deg)" : ""} ${extra}`,
    }}
  />
);
