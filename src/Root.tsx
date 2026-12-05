import React from "react";
import { Composition } from "remotion";
import "./styles/index.css";
import "./design/fonts";
import { VIDEO } from "./design/tokens";
import { Planaire, planaireDefaults } from "./compositions/Planaire";
import { TOTAL_FRAMES } from "./compositions/planaire/script";
import {
  MainVertical,
  calculateMainVerticalMetadata,
  mainVerticalDefaults,
} from "./compositions/MainVertical";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MainVertical"
        component={MainVertical}
        durationInFrames={VIDEO.fps * 10}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={mainVerticalDefaults}
        calculateMetadata={calculateMainVerticalMetadata}
      />
      <Composition
        id="Planaire"
        component={Planaire}
        durationInFrames={TOTAL_FRAMES}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={planaireDefaults}
      />
    </>
  );
};
