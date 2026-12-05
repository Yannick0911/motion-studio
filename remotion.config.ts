import { Config } from "@remotion/cli/config";
import { enableTailwind } from "@remotion/tailwind-v4";

Config.setVideoImageFormat("jpeg");
Config.setPixelFormat("yuv420p");
Config.setConcurrency(2);
Config.setOverwriteOutput(true);
Config.setCachingEnabled(false);
Config.overrideWebpackConfig((currentConfiguration) => {
  return enableTailwind(currentConfiguration);
});
