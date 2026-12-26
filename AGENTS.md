# AGENTS.md

## Agent skills

### Issue tracker

GitHub Issues on `DT180888/ECOMMERCE_PROJECT`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context (`GLOSSARY.md` and `docs/adr/` at repo root). See `docs/agents/domain.md`.

### Graphify (Codebase Navigation & Token Optimization)

- Scope: `.graphifyignore` excludes `apps/ecommerce-client/` (frozen for Next.js migration) and docs/assets, indexing `apps/crm-admin/`.
- When `graphify-out/graph.json` exists, query the graph BEFORE scanning or reading multiple source files:
  - `graphify def <Symbol>` / `graphify callers <Symbol>` / `graphify callees <Symbol>` / `graphify outline <File>` / `graphify query "<question>" --budget 1500`
- Only read the exact line ranges (`StartLine`/`EndLine`) returned by graphify before editing.
- Keep `graphify-out/` updated after code-only edits via `graphify update .` (auto-runs on `git commit` via post-commit hook; 0 LLM tokens).

### OpenAPI Type Sync (`crm-admin`)

- When `ECommerce_BE` DTOs or endpoints change, regenerate `apps/crm-admin/src/lib/api-schema.generated.ts`:
  - With BE running on `http://localhost:5152`: `npm run gen:api:admin` (or `npm --prefix apps/crm-admin run gen:api`)
  - From an exported `apps/crm-admin/swagger.json`: `npm --prefix apps/crm-admin run gen:api:file`
- Run `npm run build:admin` and `npm --prefix apps/crm-admin run lint` after regenerating.
