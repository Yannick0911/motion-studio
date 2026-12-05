import { Config } from "@remotion/cli/config";
import { enableTailwind } from "@remotion/tailwind-v4";

// Quality: ONE lossy H.264 encode at render time (master_export.sh copies the video stream).
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95); // default 80 bands on dark gradients / neon glows
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709"); // real RGB->YUV bt709 conversion (default is bt601)
Config.setCrf(15);
Config.setX264Preset("slow");

// Machine limits: override per machine with REMOTION_CONCURRENCY (8 GB laptop => 2).
Config.setConcurrency(Number(process.env.REMOTION_CONCURRENCY ?? 2));
Config.setOverwriteOutput(true);
Config.setCachingEnabled(false); // avoids WasmHash crashes on Linux

Config.overrideWebpackConfig((currentConfiguration) => {
  return enableTailwind(currentConfiguration);
});
