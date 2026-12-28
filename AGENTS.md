# AGENTS.md

## Agent skills

### Issue tracker

GitHub Issues on `DT180888/ECOMMERCE_PROJECT`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context (`GLOSSARY.md` and `docs/adr/` at repo root). See `docs/agents/domain.md`.

### Graphify (Codebase Navigation & Token Optimization)

- Scope: `.graphifyignore` excludes `apps/web/.next/` and docs/assets, indexing both `apps/crm-admin/` and `apps/web/`.
- When `graphify-out/graph.json` exists, query the graph BEFORE scanning or reading multiple source files:
  - `graphify def <Symbol>` / `graphify callers <Symbol>` / `graphify callees <Symbol>` / `graphify outline <File>` / `graphify query "<question>" --budget 1500`
- Only read the exact line ranges (`StartLine`/`EndLine`) returned by graphify before editing.
- Keep `graphify-out/` updated after code-only edits via `graphify update .` (auto-runs on `git commit` via post-commit hook; 0 LLM tokens).

### OpenAPI Type Sync (`crm-admin` & `web`)

- When `ECommerce_BE` DTOs or endpoints change, regenerate `src/lib/api-schema.generated.ts`:
  - With BE running on `http://localhost:5152`: `npm run gen:api:admin` and `npm run gen:api:web`
  - From an exported `swagger.json`: `npm --prefix apps/crm-admin run gen:api:file` / `npm --prefix apps/web run gen:api:file`
- Run `npm run build:admin`, `npm run build:web`, and `npm run lint` after regenerating (or `npm run preview:web` / `npm run preview:admin` for local production preview).
