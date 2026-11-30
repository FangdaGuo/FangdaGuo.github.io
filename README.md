# Fangda Guo — Academic Homepage

A bilingual, multi-page academic profile for GitHub Pages.

## Pages

- `index.html` — Home and recent news
- `research.html` — Complex network intelligence and underwater embodied intelligence
- `publications.html` — Full bibliography, searchable by title, author, venue, and category
- `repositories.html` — Public GitHub research repositories
- `cv.html` — Appointments, education, projects, honors, service, and patents
- `people.html` — Students and mentees listed on the prior ICT profile
- `news.html` — Manual updates plus automatically discovered publication and release news

## Automatic updates

The GitHub Actions workflow checks DBLP and the public GitHub account weekly (Sunday, 02:17 UTC; 10:17 in China Standard Time). It refreshes the DBLP publication snapshot, public repository metadata, and linked news items from DBLP records and GitHub Releases. It then rebuilds `assets/data.js`, the static content bundle used by the pages. This lets the site work both on GitHub Pages and when an HTML page is opened locally. The workflow commits only when generated data changes and can also be run manually from the Actions tab.

The updater uses DBLP's author export for Fangda Guo (PID `154/6298`) and GitHub's public REST API. It does not need a personal access token; Actions supplies its short-lived `GITHUB_TOKEN` for API requests and committing generated data.

To edit manually maintained content, update `data/profile.json`, `data/research.json`, `data/publications.json`, `data/repositories.json`, `data/cv.json`, `data/people.json`, or `data/news.json`, then run `python3 scripts/build_site_data.py`. Generated snapshots live in `data/publications-dblp.json`, `data/news-auto.json`, and `data/update-meta.json`.
