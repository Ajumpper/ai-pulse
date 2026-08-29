# AI Pulse

Hourly AI blog for filmmakers, creators, and studios. **Grok** researches; **LM Studio** writes; Astro publishes.

If `XAI_API_KEY` is missing, the researcher loads `fixtures/news_items.json`. Stories already in `state/seen.json` from the last 48 hours are skipped. A post is published only when at least two items are new.

## Setup

```bash
copy .env.example .env
python -m venv .venv
.venv\Scripts\activate
pip install -e ".[dev]"
npm install
```

LM Studio defaults: `http://localhost:1234/v1` model `qwen/qwen3.8-27b`.

## Commands

```bash
ai-pulse check-writer
ai-pulse run
ai-pulse run --no-push
npm run dev
npm run build
pytest
```

`ai-pulse run` writes `src/content/posts/YYYY-MM-DD-HHMM-slug.md` (IST timestamps in frontmatter), updates `state/seen.json`, then git commits and pushes unless `--no-push`.

## Hourly schedule

Import `scheduler/ai-pulse-hourly.xml` in Task Scheduler, or:

```bash
schtasks /Create /TN "AI Pulse Hourly" /XML scheduler\ai-pulse-hourly.xml
```

## Layout

| Path | Role |
| --- | --- |
| `src/ai_pulse/` | Researcher, writer, dedupe, publish |
| `src/content/posts/` | Astro posts |
| `src/pages/` | Index (newest first) and post pages with sources |
| `state/seen.json` | 48h URL dedupe |
| `fixtures/news_items.json` | Offline news pack |
| `scheduler/` | Windows hourly task |
