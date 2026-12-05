import React, { useEffect, useState } from "react";
import { Img, interpolate, staticFile, useCurrentFrame, useDelayRender, useVideoConfig } from "remotion";
import { createHighlighterCore, type HighlighterCore, type ThemedToken } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { Code2, Cpu, Terminal as TerminalIcon } from "lucide-react";
import { FONT } from "../design/fonts";
import { COLORS, SAFE_ZONE, TYPE } from "../design/tokens";
import { useSnappySpring } from "../utils/motion";

const THEME = "github-dark-default";
let highlighterPromise: Promise<HighlighterCore> | null = null;

/** Lightweight shiki: JS regex engine (no WASM) and only the languages we actually show. */
function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes: [import("@shikijs/themes/github-dark-default")],
      langs: [
        import("@shikijs/langs/typescript"),
        import("@shikijs/langs/tsx"),
        import("@shikijs/langs/bash"),
        import("@shikijs/langs/python"),
      ],
      engine: createJavaScriptRegexEngine(),
    });
  }
  return highlighterPromise;
}

export interface MockWorkspaceProps {
  title?: string;
  filename?: string;
  /** Keep lines short: ~36 characters max and 6-10 lines (phone legibility). */
  code: string;
  language?: "typescript" | "tsx" | "bash" | "python";
  terminalLines?: string[];
  screenshotFile?: string;
  enterDelayFrames?: number;
}

export const MockWorkspace: React.FC<MockWorkspaceProps> = ({
  title = "motion-studio",
  filename = "scene.tsx",
  code,
  language = "tsx",
  terminalLines = ["$ npm run render", "[ok] 30 fps | 1080x1920"],
  screenshotFile,
  enterDelayFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [tokens, setTokens] = useState<ThemedToken[][] | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Shiki syntax highlighting in MockWorkspace"));

  useEffect(() => {
    let cancelled = false;
    getHighlighter()
      .then((hl) => {
        if (cancelled) return;
        setTokens(hl.codeToTokens(code, { lang: language, theme: THEME }).tokens);
        continueRender(handle);
      })
      .catch((err) => cancelRender(err));
    return () => {
      cancelled = true;
    };
  }, [code, language, handle, continueRender, cancelRender]);

  const progress = useSnappySpring(frame, fps, enterDelayFrames, "snappy");
  const translateY = interpolate(progress, [0, 1], [60, 0]);
  const scale = interpolate(progress, [0, 1], [0.94, 1]);
  const opacity = interpolate(progress, [0, 1], [0, 1]);

  return (
    <div
      style={{
        width: SAFE_ZONE.width,
        transform: `translateY(${translateY}px) scale(${scale})`,
        opacity,
        borderRadius: 28,
        border: `2px solid ${COLORS.border}`,
        backgroundColor: COLORS.bg,
        boxShadow: "0 0 60px rgba(0,240,255,0.14)",
        overflow: "hidden",
        fontFamily: FONT.mono,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "20px 28px",
          backgroundColor: COLORS.surface,
          borderBottom: `2px solid ${COLORS.border}`,
        }}
      >
        <div style={{ display: "flex", gap: 12 }}>
          {[COLORS.magenta, COLORS.amber, COLORS.green].map((c) => (
            <span key={c} style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: c }} />
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: TYPE.label, color: COLORS.muted }}>
          <Cpu size={TYPE.label} color={COLORS.cyan} />
          <span>{title}</span>
        </div>
        <div style={{ width: 66 }} />
      </div>

      {screenshotFile ? (
        <Img src={staticFile(`templates/${screenshotFile}`)} style={{ width: "100%", height: "auto", display: "block" }} />
      ) : null}

      <div style={{ padding: 28, borderBottom: `2px solid ${COLORS.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, fontSize: TYPE.label, color: COLORS.cyan }}>
          <Code2 size={TYPE.label} />
          <span>{filename}</span>
        </div>
        <pre style={{ margin: 0, fontFamily: FONT.mono, fontSize: TYPE.code, lineHeight: 1.5, overflow: "hidden" }}>
          {tokens && tokens.length > 0 ? (
            tokens.map((line, lineIdx) => (
              <div key={lineIdx} style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                <span style={{ display: "inline-block", width: 44, textAlign: "right", marginRight: 20, color: COLORS.dim }}>
                  {lineIdx + 1}
                </span>
                {line.map((token, tokenIdx) => (
                  <span key={tokenIdx} style={{ color: token.color }}>
                    {token.content}
                  </span>
                ))}
              </div>
            ))
          ) : (
            <code style={{ color: COLORS.text }}>{code}</code>
          )}
        </pre>
      </div>

      <div style={{ padding: 28, backgroundColor: COLORS.terminal }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, fontSize: TYPE.label, color: COLORS.green }}>
          <TerminalIcon size={TYPE.label} />
          <span>bash</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: TYPE.label + 2, lineHeight: 1.35 }}>
          {terminalLines.map((line, idx) => (
            <div key={idx} style={{ color: line.startsWith("$") ? COLORS.cyan : COLORS.muted }}>
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
