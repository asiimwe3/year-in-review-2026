# 2026 — The year the ideas became products

A personal archive of 2026 by **Asiimwe Derick**, founder of DeryCode Technologies, Fort Portal, Uganda.

**Live:** https://asiimwe3.github.io/year-in-review-2026/

Built for the [DEV New Year Challenge](https://dev.to/challenges/new-year-2026-12-30) — *Build Your 2026 Archive* prompt.

## What's inside

- **130 days I showed up** — the full 2026 GitHub contribution calendar as an interactive heatmap (1,832 contributions, 130 active days, peak of 90 on 28 July).
- **Month by month** — what started in each month of the year, with commit counts.
- **Six things I'm proud of** — School Report Maker, DeryCode POS, Relie Motel, DeryAccount, Tooro Music and Dery Studio.
- **The whole shelf** — all 73 public repositories started in 2026, searchable and filterable by category, with a dice button to rediscover one at random.
- **What I reached for** — the language breakdown (HTML, JavaScript, TypeScript, Kotlin, Python and more).
- **What I learned and 2027 goals.**

## The year in numbers

| | |
|---|---|
| Public repositories started | 73 |
| Commits pushed | 2,548 |
| GitHub contributions | 1,832 |
| Active days | 130 |
| Live sites | 60 |
| Languages | 10 |

## How it works

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies.

- `index.html` — the page
- `styles.css` — the design (navy, cream, teal and gold, matching the DeryCode look)
- `app.js` — heatmap, timeline, explorer, search, modal and animations
- `data.js` / `data.json` — the 2026 dataset, generated from the GitHub API

The data was pulled from the GitHub REST and GraphQL APIs on 30 December 2026: every public repository created in 2026 (excluding forks), its commit count since 1 January 2026, its primary language, homepage and description, plus the contribution calendar for the year.

## Run it locally

Open `index.html` in a browser, or:

```
python3 -m http.server 8000
```

## License

MIT
