import React from "react";
import { Composition } from "remotion";
import "./styles/index.css";
import { MainVertical } from "./compositions/MainVertical";

export const VIDEO_FPS = 60;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVertical"
        component={MainVertical}
        durationInFrames={VIDEO_FPS * 10}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
    </>
  );
};
