# AI Pulse

Daily AI briefing. **Grok** (xAI) researches the last 48 hours; a **local LM Studio** model writes the copy so drafts stay on your machine.

If `XAI_API_KEY` is missing, the researcher loads `fixtures/news_items.json` instead of calling xAI.

## Setup

Python 3.11+. Copy env, then install:

```bash
copy .env.example .env
python -m venv .venv
.venv\Scripts\activate
pip install -e ".[dev]"
```

Add your xAI key to `.env` when you have one. LM Studio defaults:

```
LM_STUDIO_BASE_URL=http://localhost:1234/v1
LM_STUDIO_MODEL=qwen/qwen3.8-27b
```

Start the LM Studio local server with that model loaded.

## Commands

```bash
ai-pulse check-writer
ai-pulse run
pytest
```

`ai-pulse run` writes `output/briefing-YYYY-MM-DD.md`. Without an xAI key it still runs: fixture items in, live writer out.

## Layout

| Path | Role |
| --- | --- |
| `src/ai_pulse/researcher.py` | Grok Responses API + `web_search`, or fixtures |
| `src/ai_pulse/writer.py` | OpenAI-compatible chat completions against LM Studio |
| `src/ai_pulse/pipeline.py` | Glue + markdown output |
| `fixtures/news_items.json` | Offline news pack |

## Tests

Unit tests cover JSON extraction and fixtures. Writer tests hit the real LM Studio server (no mock).
