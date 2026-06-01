# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

- **Backend**: FastAPI + Supabase (postgrest) + Groq LLM API. Python 3.10+ (`X | Y` unions, `dict[..]` generics).
- **Frontend**: React 19 + TypeScript + Vite + Tailwind v4 (`@tailwindcss/vite`) + Recharts + lucide-react. Path alias `@/* -> src/*`.
- **State**: Local React state only — no Redux/Zustand/Query. Data fetched via `src/api/http-client.ts` (`apiGet/apiPost/apiPut/apiDelete`).

## Commands

Root `package.json` orchestrates both halves:

```
npm run dev       # frontend Vite dev (http://127.0.0.1:5173)
npm run build     # tsc -b && vite build  (type-check is part of build)
npm run preview   # built frontend on :4173
npm run api       # uvicorn backend.app.main:app --reload on :8000
```

Backend deps: `pip install -r backend/requirements.txt`. Module is invoked as `backend.app.main:app` from the repo root — the package path includes `backend.` (see absolute imports in every file).

No test suite, no lint config. Type-checking is enforced via `tsc -b` during `npm run build`.

## Backend architecture

Layered, all imports absolute from `backend.app.*`:

- `api/routes/` — FastAPI routers, mounted under `/api` in `main.py`. CORS origins come from `settings.cors_origins` (defaults to 5173).
- `services/` — Business logic. Functions take primitives/Pydantic, call Supabase/Groq, raise `HTTPException`.
- `schemas/` — Pydantic v2 request/response models.
- `db/supabase.py` — `get_supabase_client()` is `lru_cache`'d; raises `RuntimeError` if env vars missing (services convert to HTTP 503).
- `services/groq_service.py` — Thin async wrapper around Groq's OpenAI-compatible chat endpoint.

### Config (`backend/app/core/config.py`)

Pydantic-Settings reads `.env` at the repo root. Required for full functionality: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `GROQ_API_KEY`. Optional: `GROQ_MODEL` (default `llama-3.3-70b-versatile`), `SUPABASE_STORAGE_BUCKET` (default `documents`).

### Demo-mode pattern (important)

`ai_application_review_service.py` has a demo-mode fallback: when `application_id == "demo-application-1"` AND any of supabase/groq env vars are missing, returns a hardcoded `_demo_review(...)` instead of hitting real services. This is how the frontend `ApplicationDetailPage` works without secrets configured. Preserve this pattern when adding new AI flows that the demo UI exercises.

### AI review write path

`run_application_review` writes results into two Supabase tables: updates `tenant_applications` (status/score/summary) and inserts into `ai_extractions` (extraction_type `income_review`, with the full review JSON in `extracted_json`). `_fetch_latest_review` reads from `ai_extractions` filtered by `extracted_json->>application_id`. If you add new AI artifacts, follow the same "store full payload in ai_extractions, denormalize a few fields onto the parent row" pattern.

## Frontend architecture

- `src/app.tsx` — Single-component router. `useState<PageId>` selects which page renders; `pageMeta` dict drives titles/subtitles. No react-router. Add new pages by extending `PageId` (`src/types/navigation.ts`), `pageMeta`, the navItems list in `layouts/app-shell.tsx`, and the switch in `App`.
- `src/layouts/app-shell.tsx` — Sidebar + header chrome. Sidebar groups (`Workspace/Portfolio/Operations/Intelligence`) are hand-sliced from `navItems`; reordering items will shift those slices.
- `src/features/<feature>/` — Per-feature `api.ts` + `types.ts` (+ page component for owners of a page). `api.ts` modules wrap `apiGet/...` with concrete paths and types.
- `src/pages/` — Top-level page components consumed by `app.tsx`. Some pages live here, some live inside `features/<feature>/`; the page in `features/` is the canonical implementation when both exist.
- `src/components/ui/` — shadcn-style primitives (no shadcn CLI in use; see `components.json`).
- Styling: utility classes from Tailwind v4 alongside hand-written CSS classes prefixed `eo-` (defined in `src/index.css` / repo-root `styles.css`). The `.eo-app` shell controls accent color via the `accent-emerald` class.

## Design bundle (`real-estate-project/`, `EstateOps AI*.html`, `*.jsx` at root)

This repo contains a **Claude Design handoff bundle**. The root-level `.jsx` files (`app.jsx`, `page-*.jsx`, `components.jsx`, `shell.jsx`, etc.) and the `EstateOps AI*.html` files are **design prototypes, not production code** — they are the source of truth for visual design, not implementation. The actual app lives in `frontend/` and `backend/`. When recreating designs:

- Read `real-estate-project/chats/chat1.md` first — captures user intent.
- Match the prototype's visual output, not its internal structure.
- Don't edit the bundle files to "fix" the implementation; edit `frontend/src/`.

## Conventions worth knowing

- Python: absolute imports rooted at `backend.app.*` everywhere — don't introduce relative imports, the uvicorn entrypoint (`backend.app.main:app`) depends on this layout.
- Service functions raise `HTTPException` directly (no custom exception hierarchy). Missing config → 503; not found → 404; validation → 422.
- Frontend `fetch` errors throw raw `Error` with `await response.text()` as the message — UI code is expected to surface that text.
- TypeScript is `strict: true` and the build fails on type errors. No ESLint configured, so types are the only static gate.
