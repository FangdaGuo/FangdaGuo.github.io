#!/usr/bin/env python3
"""Recompute homepage metrics from the current bibliography and repository data."""

from __future__ import annotations

import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"


def read_json(name: str, default):
    try:
        return json.loads((DATA / name).read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return default


def write_json(name: str, value) -> bool:
    path = DATA / name
    encoded = json.dumps(value, ensure_ascii=False, indent=2) + "\n"
    if path.exists() and path.read_text(encoding="utf-8") == encoded:
        return False
    path.write_text(encoded, encoding="utf-8")
    return True


def title_key(title: str) -> str:
    return re.sub(r"[^a-z0-9\u4e00-\u9fff]+", " ", str(title or "").lower()).strip()


def author_list(value) -> list[str]:
    if isinstance(value, list):
        return [str(item).strip() for item in value if str(item).strip()]
    if isinstance(value, str):
        return [item.strip() for item in value.split(",") if item.strip()]
    return []


def has_first_or_corresponding_authorship(record: dict) -> bool:
    raw_authors = record.get("authors")
    authors = author_list(raw_authors)
    if not authors:
        return False
    first = re.sub(r"\s*\*+$", "", authors[0]).strip().lower()
    first_author = first == "fangda guo"
    if isinstance(raw_authors, str):
        corresponding = bool(re.search(r"\bFangda\s+Guo\s*\*", raw_authors, re.IGNORECASE))
    else:
        corresponding = any("Fangda Guo*" in name for name in authors)
    return first_author or corresponding


def main() -> int:
    legacy = read_json("publications.json", [])
    dblp = read_json("publications-dblp.json", [])
    repositories = read_json("repositories.json", [])

    unique = {}
    for record in [*legacy, *dblp]:
        key = title_key(record.get("title"))
        if key and key not in unique:
            unique[key] = record
    publications = list(unique.values())

    first_or_corresponding = sum(has_first_or_corresponding_authorship(item) for item in publications)
    ccf_a = ccf_b = 0
    for item in publications:
        venue = str(item.get("venue") or "")
        ccf_a += bool(re.search(r"\bCCF\s*[-–]?\s*A\b", venue, re.IGNORECASE))
        ccf_b += bool(re.search(r"\bCCF\s*[-–]?\s*B\b", venue, re.IGNORECASE))

    research = read_json("research.json", {})
    research["snapshot"] = {
        "en": "Metrics are recomputed weekly from the merged legacy and DBLP bibliography and the public GitHub repository list. Publication totals include listed published, accepted, and under-review records; CCF totals count only explicitly tagged entries. Citation counts are omitted because no live citation source is configured.",
        "zh": "指标每周根据旧主页与 DBLP 合并论文记录及公开 GitHub 仓库列表重新核算。论文总数包含已发表、已录用和在审记录；CCF 数量仅统计来源中明确标注的条目。当前未接入可核验的实时引用数据源，因此不展示引用数。",
    }
    research["metrics"] = [
        {"value": str(len(publications)), "label": {"en": "listed publication records", "zh": "条论文记录"}},
        {"value": str(first_or_corresponding), "label": {"en": "first / corresponding-author records", "zh": "条一作 / 通讯作者记录"}},
        {"value": f"{ccf_a} / {ccf_b}", "label": {"en": "CCF-A / CCF-B records", "zh": "条 CCF-A / CCF-B 记录"}},
        {"value": str(len(repositories)), "label": {"en": "public repositories", "zh": "个公开仓库"}},
    ]
    changed = write_json("research.json", research)
    print(f"Metrics: {len(publications)} bibliography records; {first_or_corresponding} first/corresponding-author records; CCF-A/B {ccf_a}/{ccf_b}; {len(repositories)} public repositories")
    print("Research metrics updated" if changed else "Research metrics already current")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
