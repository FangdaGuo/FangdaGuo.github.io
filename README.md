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

The GitHub Actions workflow checks DBLP and the public GitHub account weekly (Sunday, 02:17 UTC; 10:17 in China Standard Time). It refreshes publications, repository metadata, and linked news from DBLP and GitHub Releases; recomputes Research/CV selected metrics; then rebuilds the complete `assets/data.js` bundle, including the curated CV and People datasets. The workflow stages all JSON sources and commits only when the data changes. It can also be run manually from the Actions tab.

The updater uses DBLP's author export for Fangda Guo (PID `154/6298`) and GitHub's public REST API. It does not need a personal access token; Actions supplies its short-lived `GITHUB_TOKEN` for API requests and committing generated data.

CV and People are curated from the supplied 2026 CV and prior public homepage; they are rebuilt with the rest of the site data each week, but the workflow does not invent new appointments or current team members without a source update. To edit manually maintained content, update the relevant JSON file and run `python3 scripts/update_metrics.py` followed by `python3 scripts/build_site_data.py`. Selected metrics count listed bibliography records, marked first/corresponding authors, explicit CCF-A/B tags, and public repositories. Citation counts are omitted until a live, verifiable citation source is available. Generated snapshots live in `data/publications-dblp.json`, `data/news-auto.json`, and `data/update-meta.json`.
