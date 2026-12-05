import { staticFile } from "remotion";
import type { SubtitlesFile } from "../types";

/** Loads public/inputs/subtitles.json, or null when absent/invalid. Safe in calculateMetadata(). */
export async function loadSubtitles(path = "inputs/subtitles.json"): Promise<SubtitlesFile | null> {
  try {
    const res = await fetch(staticFile(path));
    if (!res.ok) return null;
    const json = (await res.json()) as SubtitlesFile;
    return Array.isArray(json.captions) && json.meta?.durationSec ? json : null;
  } catch {
    return null;
  }
}
