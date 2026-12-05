import React, { useEffect, useState } from "react";
import {
  continueRender,
  delayRender,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { codeToTokens, type ThemedToken } from "shiki";
import { Code2, Cpu, Terminal as TerminalIcon } from "lucide-react";
import { useSnappySpring } from "../utils/motion";

export interface MockWorkspaceProps {
  title?: string;
  filename?: string;
  code: string;
  language?: string;
  terminalLines?: string[];
  screenshotFile?: string;
  enterDelayFrames?: number;
}

export const MockWorkspace: React.FC<MockWorkspaceProps> = ({
  title = "motion-studio — Antigravity IDE",
  filename = "src/compositions/MainVertical.tsx",
  code,
  language = "tsx",
  terminalLines = [
    "$ npx remotion render src/index.ts MainVertical out/video.mp4",
    "[ok] 60 fps | 1080x1920 | libx264 + aac",
  ],
  screenshotFile,
  enterDelayFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [tokens, setTokens] = useState<ThemedToken[][] | null>(null);
  const [handle] = useState(() =>
    delayRender("Shiki syntax highlighting in MockWorkspace")
  );

  useEffect(() => {
    let cancelled = false;
    codeToTokens(code, {
      lang: language as Parameters<typeof codeToTokens>[1]["lang"],
      theme: "github-dark-default",
    })
      .then((res) => {
        if (!cancelled) {
          setTokens(res.tokens);
          continueRender(handle);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTokens([]);
          continueRender(handle);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [code, language, handle]);

  const progress = useSnappySpring(frame, fps, enterDelayFrames, "snappy");
  const translateY = interpolate(progress, [0, 1], [60, 0]);
  const scale = interpolate(progress, [0, 1], [0.94, 1]);
  const opacity = interpolate(progress, [0, 1], [0, 1]);

  return (
    <div
      style={{
        transform: `translateY(${translateY}px) scale(${scale})`,
        opacity,
      }}
      className="w-full rounded-2xl border border-[#30363D] bg-[#0D1117] shadow-[0_0_50px_rgba(0,240,255,0.12)] overflow-hidden flex flex-col"
    >
      {/* Window chrome */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-[#161B22] border-b border-[#30363D]">
        <div className="flex items-center gap-2.5">
          <span className="w-3 h-3 rounded-full bg-[#FF2E97] inline-block" />
          <span className="w-3 h-3 rounded-full bg-[#FFB800] inline-block" />
          <span className="w-3 h-3 rounded-full bg-[#39FF14] inline-block" />
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-[#8B949E]">
          <Cpu className="w-3.5 h-3.5 text-[#00F0FF]" />
          <span>{title}</span>
        </div>
        <div className="w-12" />
      </div>

      {/* Optional real capture template */}
      {screenshotFile ? (
        <div className="border-b border-[#30363D] bg-[#0D1117]">
          <Img
            src={staticFile(`templates/${screenshotFile}`)}
            className="w-full h-auto object-cover"
          />
        </div>
      ) : null}

      {/* Code editor pane */}
      <div className="p-5 border-b border-[#30363D]">
        <div className="flex items-center gap-2 mb-3 text-xs font-mono text-[#00F0FF]">
          <Code2 className="w-4 h-4" />
          <span>{filename}</span>
        </div>
        <pre className="m-0 font-mono text-[20px] leading-[1.55] overflow-hidden">
          {tokens && tokens.length > 0 ? (
            tokens.map((line, lineIdx) => (
              <div key={lineIdx} className="whitespace-pre-wrap break-words">
                <span className="inline-block w-8 select-none text-[#484F58] text-right mr-4">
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
            <code className="text-[#E6EDF3]">{code}</code>
          )}
        </pre>
      </div>

      {/* Terminal pane */}
      <div className="p-5 bg-[#090D12]">
        <div className="flex items-center gap-2 mb-2.5 text-xs font-mono text-[#39FF14]">
          <TerminalIcon className="w-4 h-4" />
          <span>bash — motion-studio</span>
        </div>
        <div className="flex flex-col gap-1.5 font-mono text-[18px] leading-snug">
          {terminalLines.map((line, idx) => {
            const isCommand = line.startsWith("$");
            return (
              <div
                key={idx}
                className={isCommand ? "text-[#00F0FF]" : "text-[#8B949E]"}
              >
                {line}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
