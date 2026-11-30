#!/usr/bin/env python3
"""Bundle the site's JSON content so pages also work from file:// URLs."""

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OUTPUT = ROOT / "assets" / "data.js"
FILES = {
    "profile": "profile.json",
    "research": "research.json",
    "cv": "cv.json",
    "people": "people.json",
    "publications": "publications.json",
    "publicationsDblp": "publications-dblp.json",
    "repositories": "repositories.json",
    "news": "news.json",
    "newsAuto": "news-auto.json",
    "updateMeta": "update-meta.json",
}

payload = {}
for key, filename in FILES.items():
    source = DATA / filename
    if not source.exists() and key in {"newsAuto", "updateMeta", "publicationsDblp"}:
        payload[key] = [] if key != "updateMeta" else {}
        continue
    payload[key] = json.loads(source.read_text(encoding="utf-8"))
encoded = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
encoded = encoded.replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
OUTPUT.write_text(f"window.FG_DATA = {encoded};\n", encoding="utf-8")
print(f"Built offline data bundle: {OUTPUT.relative_to(ROOT)}")
