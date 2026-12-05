import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Layers, Zap } from "lucide-react";
import { MockWorkspace } from "../components/MockWorkspace";
import { SAFE_ZONE, useSnappySpring } from "../utils/motion";

const SAMPLE_CODE = `export const renderBeat = (frame: number) => {
  return spring({
    frame,
    fps: 60,
    config: { damping: 20, stiffness: 240 },
  });
};`;

export const MainVertical: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headerSpring = useSnappySpring(frame, fps, 0, "snappy");
  const headerOpacity = interpolate(headerSpring, [0, 1], [0, 1]);
  const headerY = interpolate(headerSpring, [0, 1], [-30, 0]);

  return (
    <AbsoluteFill className="bg-[#0D1117] text-[#E6EDF3] flex items-center justify-center">
      {/* Safe Zone 900x1500 */}
      <div
        style={{
          width: SAFE_ZONE.width,
          height: SAFE_ZONE.height,
        }}
        className="flex flex-col justify-between py-10"
      >
        <div
          style={{
            opacity: headerOpacity,
            transform: `translateY(${headerY}px)`,
          }}
          className="flex flex-col gap-4"
        >
          <div className="inline-flex items-center gap-2 self-start px-4 py-1.5 rounded-full border border-[#00F0FF]/40 bg-[#00F0FF]/10 text-[#00F0FF] font-mono text-sm">
            <Zap className="w-4 h-4" />
            <span>MOTION STUDIO // 60 FPS</span>
          </div>
          <h1 className="text-5xl font-bold tracking-tight text-white leading-tight m-0">
            Pipeline Motion Design IA
          </h1>
        </div>

        <MockWorkspace
          code={SAMPLE_CODE}
          language="ts"
          enterDelayFrames={12}
        />

        <div className="flex items-center justify-between text-sm font-mono text-[#8B949E] border-t border-[#30363D] pt-5">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#FF2E97]" />
            <span>SAFE ZONE 900x1500</span>
          </div>
          <span className="text-[#39FF14]">1080x1920 @ 60FPS</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
