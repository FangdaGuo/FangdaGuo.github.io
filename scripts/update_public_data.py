#!/usr/bin/env python3
"""Refresh publication, repository, and news snapshots from DBLP and GitHub."""

from __future__ import annotations

import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OWNER = "FangdaGuo"
DBLP_URL = "https://dblp.org/pid/154/6298.xml"
GITHUB_API = "https://api.github.com"
USER_AGENT = "FangdaGuoAcademicHomepage/1.0 (weekly metadata refresh)"


def load_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return default


def write_json(path: Path, value) -> bool:
    encoded = json.dumps(value, ensure_ascii=False, indent=2) + "\n"
    if path.exists() and path.read_text(encoding="utf-8") == encoded:
        return False
    path.write_text(encoded, encoding="utf-8")
    return True


def fetch(url: str, *, github: bool = False, retries: int = 3):
    headers = {"User-Agent": USER_AGENT, "Accept": "application/xml, application/vnd.github+json"}
    token = os.environ.get("GITHUB_TOKEN")
    if github and token:
        headers["Authorization"] = f"Bearer {token}"
        headers["X-GitHub-Api-Version"] = "2022-11-28"
    request = urllib.request.Request(url, headers=headers)
    last_error = None
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(request, timeout=35) as response:
                return response.read()
        except urllib.error.HTTPError as error:
            if error.code == 404:
                return None
            last_error = error
            if error.code not in (429, 500, 502, 503, 504):
                break
        except (urllib.error.URLError, TimeoutError) as error:
            last_error = error
        if attempt + 1 < retries:
            time.sleep(2 ** attempt)
    raise RuntimeError(f"Unable to fetch {url}: {last_error}") from last_error


def local_name(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]


def first_text(element: ET.Element, name: str) -> str:
    for child in element.iter():
        if local_name(child.tag) == name and child.text:
            return " ".join(child.text.split())
    return ""


def parse_dblp_publications(xml_bytes: bytes) -> list[dict]:
    root = ET.fromstring(xml_bytes)
    record_tags = {
        "article", "inproceedings", "proceedings", "book", "incollection",
        "phdthesis", "mastersthesis", "www", "data", "reference"
    }
    records = []
    for element in root.iter():
        kind = local_name(element.tag)
        key = element.attrib.get("key")
        if kind not in record_tags or not key:
            continue
        title = first_text(element, "title").rstrip(" .")
        if not title:
            continue
        authors = [" ".join(child.text.split()) for child in element if local_name(child.tag) == "author" and child.text]
        year = first_text(element, "year")
        venue = first_text(element, "journal") or first_text(element, "booktitle") or first_text(element, "publisher")
        doi = first_text(element, "ee")
        if doi.startswith("https://doi.org/"):
            paper_url = doi
        else:
            paper_url = "https://dblp.org/rec/" + urllib.parse.quote(key, safe="/") + ".html"
        category = "International Journal" if kind == "article" else "International Conference"
        record = {
            "key": key,
            "title": title,
            "authors": authors,
            "year": year,
            "venue": venue,
            "category": category,
            "url": paper_url,
            "type": kind,
        }
        records.append(record)
    unique = {record["key"]: record for record in records}
    return sorted(unique.values(), key=lambda item: (item.get("year", "0"), item["title"]), reverse=True)


def github_json(url: str):
    body = fetch(url, github=True)
    return json.loads(body.decode("utf-8")) if body else None


def current_repositories(old_records: list[dict]) -> list[dict]:
    api_records = github_json(f"{GITHUB_API}/users/{OWNER}/repos?per_page=100&sort=updated&type=owner&visibility=public")
    if not isinstance(api_records, list):
        raise RuntimeError("GitHub did not return a repository list")
    old_by_name = {item.get("name", "").lower(): item for item in old_records}
    refreshed = []
    for item in api_records:
        if item.get("owner", {}).get("login", "").lower() != OWNER.lower() or item.get("fork") or item.get("private"):
            continue
        previous = old_by_name.get(item["name"].lower(), {})
        refreshed.append({
            **previous,
            "name": item["name"],
            "title": previous.get("title", {"en": item["name"], "zh": item["name"]}),
            "description": previous.get("description") or {
                "en": item.get("description") or "Public research repository.",
                "zh": item.get("description") or "公开研究代码仓库。",
            },
            "topics": previous.get("topics", []),
            "url": item.get("html_url"),
            "language": item.get("language") or "",
            "stars": item.get("stargazers_count", 0),
            "lastUpdated": item.get("updated_at", ""),
            "archived": item.get("archived", False),
        })
    return sorted(refreshed, key=lambda item: (item.get("stars", 0), item.get("lastUpdated", ""), item["name"]), reverse=True)


def latest_releases(repositories: list[dict], now: datetime) -> list[dict]:
    results = []
    cutoff_year = now.year - 1
    for repo in repositories:
        slug = urllib.parse.quote(repo["name"], safe="")
        releases = github_json(f"{GITHUB_API}/repos/{OWNER}/{slug}/releases?per_page=1")
        if not releases:
            continue
        release = releases[0]
        published = release.get("published_at") or release.get("created_at") or ""
        if not published or int(published[:4]) < cutoff_year:
            continue
        title = release.get("name") or release.get("tag_name") or repo["name"]
        results.append({
            "date": published[:10],
            "type": "GitHub Release",
            "title": {"en": f"New release: {title}", "zh": f"代码仓库发布新版本：{title}"},
            "summary": {
                "en": f"A new public release is available for {repo['name']}.",
                "zh": f"{repo['name']} 发布了新的公开版本。",
            },
            "url": release.get("html_url") or repo["url"],
            "source": "GitHub Releases",
            "automatic": True,
            "id": f"github:{repo['name']}:{release.get('id', release.get('tag_name', 'latest'))}",
        })
    return results


def publication_news(publications: list[dict], now: datetime) -> list[dict]:
    cutoff_year = now.year - 1
    entries = []
    for publication in publications:
        year = int(publication.get("year") or 0)
        if year < cutoff_year:
            continue
        venue = publication.get("venue") or ("Journal article" if publication.get("type") == "article" else "Conference paper")
        title = publication["title"]
        entries.append({
            "date": f"{year:04d}-01-01",
            "type": "DBLP publication",
            "title": {"en": f"New publication: {title}", "zh": f"DBLP 收录新论文：{title}"},
            "summary": {
                "en": f"{venue} · {year}",
                "zh": f"{venue} · {year}",
            },
            "url": publication["url"],
            "source": "DBLP",
            "automatic": True,
            "id": f"dblp:{publication['key']}",
        })
    return entries


def main() -> int:
    DATA.mkdir(parents=True, exist_ok=True)
    old_repositories = load_json(DATA / "repositories.json", [])
    old_publications = load_json(DATA / "publications-dblp.json", [])
    old_news = load_json(DATA / "news-auto.json", [])

    xml_bytes = fetch(DBLP_URL)
    if not xml_bytes:
        raise RuntimeError("DBLP returned no bibliography data")
    publications = parse_dblp_publications(xml_bytes)
    if not publications:
        raise RuntimeError("No publication records found in the DBLP author export")

    repositories = current_repositories(old_repositories)
    now = datetime.now(timezone.utc)
    news = publication_news(publications, now) + latest_releases(repositories, now)
    news.sort(key=lambda item: (item["date"], item["id"]), reverse=True)
    news = news[:45]

    changed = False
    changed |= write_json(DATA / "publications-dblp.json", publications)
    changed |= write_json(DATA / "repositories.json", repositories)
    changed |= write_json(DATA / "news-auto.json", news)
    if changed:
        changed |= write_json(DATA / "update-meta.json", {
            "updatedAt": now.strftime("%Y-%m-%d"),
            "schedule": "weekly",
            "sources": ["DBLP", "GitHub Releases", "GitHub public repository metadata"],
        })
    print(f"DBLP records: {len(publications)}")
    print(f"Public repositories: {len(repositories)}")
    print(f"Generated news links: {len(news)}")
    print("Files changed" if changed else "No public data changes")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as error:  # Preserve the last good snapshots if a source is unavailable.
        print(f"Update failed; existing snapshots were left intact: {error}", file=sys.stderr)
        raise SystemExit(1)
