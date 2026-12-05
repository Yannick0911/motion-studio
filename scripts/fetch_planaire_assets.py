#!/usr/bin/env python3
"""
Planaire v2 images: download free-licensed files from Wikimedia Commons, cut them out, write credits.

Output (git-ignored): public/inputs/planaire_v2/img/<key>.png + credits.json
Output (committed):   docs/credits-planaire-v2.md (attribution to paste in the video description)

Usage: scripts/.venv/bin/python scripts/fetch_planaire_assets.py
Only CC0, public domain and CC BY files are listed (no share-alike, no non-commercial).
"""
from __future__ import annotations

import io
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "inputs" / "planaire_v2" / "img"
DOC = ROOT / "docs" / "credits-planaire-v2.md"
UA = {"User-Agent": "motion-studio-asset-fetch/0.1 (generic client)"}
ALLOWED = ("CC0", "Public domain", "CC BY 2.5", "CC BY 3.0", "CC BY 4.0")

# key -> (Commons title, download width, cutout mode, crop box as fractions or None)
ASSETS = {
    "worm": ("File:Smediterranea.jpg", 1493, "white", None),
    "morgan": ("File:Thomas Hunt Morgan.jpg", 1100, "vignette", None),
    "neoblasts": ("File:Neoblastos.jpg", 1200, "noblue", (0, 0, 1, 0.635)),  # drop the English "Pharynx" label and arrow
    "scissors": ("File:Scissors (NIH BioArt 488).png", 900, "none", None),
    "stream": ("File:Freshwater stream on White Island.jpg", 1200, "none", None),
    "sem": ("File:SEM photo of S. mediterranea.jpg", 1280, "none", (0, 0, 1, 0.9)),  # drop the SEM info bar
}


def api_info(title: str, width: int) -> dict:
    q = dict(action="query", format="json", titles=title, prop="imageinfo", iiprop="url|extmetadata",
             iiurlwidth=width, iiextmetadatafilter="LicenseShortName|LicenseUrl|Artist")
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(q)
    page = next(iter(json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA)))["query"]["pages"].values()))
    return page["imageinfo"][0]


def get(url: str) -> bytes:
    for attempt in range(4):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA)).read()
        except urllib.error.HTTPError as e:  # 429: Commons rate limit
            if e.code != 429 or attempt == 3:
                raise
            time.sleep(10 * (attempt + 1))
    raise RuntimeError("unreachable")


def white_cutout(im: Image.Image) -> Image.Image:
    """Dark subject on white paper: alpha from darkness, soft edge, cropped to the subject."""
    rgb = np.asarray(im.convert("RGB"), dtype=np.float32)
    lum = rgb.mean(axis=2)
    alpha = np.clip((235 - lum) / 45, 0, 1)
    h, w = alpha.shape
    alpha[: int(h * 0.25), : int(w * 0.04)] = 0  # scale bar in the top-left corner
    a = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    out = im.convert("RGB")
    out.putalpha(a)
    return out.crop(a.point(lambda v: 255 if v > 40 else 0).getbbox())


def no_blue(im: Image.Image) -> Image.Image:
    """Paint over the blue label arrow with real texture copied from just beside it (the arrow runs at about 30 degrees)."""
    out = np.asarray(im.convert("RGB"), dtype=np.float32)
    for shift in ((-30, -17), (30, 17)):  # 34 px across the arrow, then back for what the first copy brought along
        r, g, b = out[..., 0], out[..., 1], out[..., 2]
        mask = Image.fromarray((((b > r + 12) & (b > g + 5) & (b > 60)) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13))
        soft = np.asarray(mask.filter(ImageFilter.GaussianBlur(3)), dtype=np.float32)[..., None] / 255
        out = out * (1 - soft) + np.roll(out, shift=shift, axis=(0, 1)) * soft
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).convert("RGBA")


def vignette(im: Image.Image) -> Image.Image:
    """Photo on a light backdrop: elliptic alpha fade so it melts into the black stage."""
    w, h = im.size
    y, x = np.mgrid[0:h, 0:w]
    d = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h * 0.45) / (h * 0.55)) ** 2)
    alpha = np.clip((1.0 - d) / 0.25, 0, 1)
    out = im.convert("RGB")
    out.putalpha(Image.fromarray((alpha * 255).astype(np.uint8)))
    return out


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    credits = []
    for key, (title, width, mode, box) in ASSETS.items():
        info = api_info(title, width)
        meta = info["extmetadata"]
        lic = meta["LicenseShortName"]["value"]
        if not lic.startswith(ALLOWED):
            print(f"[SKIP] {title}: licence {lic}")
            continue
        im = Image.open(io.BytesIO(get(info.get("thumburl") or info["url"])))
        if box:
            w, h = im.size
            im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
        im = {"white": white_cutout, "vignette": vignette, "noblue": no_blue}.get(mode, lambda x: x.convert("RGBA"))(im)
        im.save(OUT / f"{key}.png", optimize=True)
        artist = " ".join(re.sub(r"<[^>]+>", " ", meta.get("Artist", {}).get("value", "inconnu")).split())
        artist = re.sub(r"^(.+?)\s*\1$", r"\1", artist)  # Commons repeats "Unknown author"
        credits.append({"key": key, "title": title[5:], "author": artist, "license": lic,
                        "licenseUrl": meta.get("LicenseUrl", {}).get("value", ""), "page": info["descriptionurl"]})
        print(f"[OK] {key}: {im.size} {lic}")
        time.sleep(2)
    (OUT / "credits.json").write_text(json.dumps(credits, ensure_ascii=False, indent=1), encoding="utf-8")
    lines = ["# Crédits images, Planaire v2", "",
             "Généré par `scripts/fetch_planaire_assets.py`. À copier dans la description de la vidéo.", "",
             "| Image | Auteur | Licence | Source |", "|---|---|---|---|"]
    lines += [f"| {c['title']} | {c['author']} | {c['license']} | {c['page']} |" for c in credits]
    lines += ["", "Voix de synthèse : Piper, modèle `fr_FR-siwis-medium` (CC BY 4.0).", ""]
    DOC.write_text("\n".join(lines), encoding="utf-8")
    print(f"[OK] {len(credits)} images -> {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
