# AGENTS.md

## Project

«Запись на звонок» — учебный сервис бронирования времени. Контракт описан на TypeSpec, из него генерируются OpenAPI и TypeScript SDK. API — Fastify, фронтенд — React + Vite.

## Commands

- Setup: `mise run setup`
- Dev: `mise run dev` (API `:3000`, web `:5173`)
- Dev status / logs / stop: `mise run dev:status`, `mise run dev:logs`, `mise run dev:stop`
- All checks: `mise run check`
- Lint: `mise run lint`
- Typecheck: `mise run typecheck`
- Tests: `mise run test`
- Build: `mise run build`
- Fix formatting and lint: `mise run check:fix`
- Regenerate contract and SDK: `mise run generate`

## Layout

- `packages/contract` — TypeSpec-контракт и сгенерированный `openapi/openapi.yaml`
- `packages/api-client` — сгенерированные types, SDK и Zod-схемы
- `apps/api` — Fastify API
- `apps/web` — React + Vite
- `mise.toml` — версии инструментов и задачи
- `hk.pkl` — Git-хуки
- `.github/workflows/ci.yml` — CI

## Rules

- Коммиты — Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `build:`, `ci:`. Сообщение в императиве, <= 72 символов.
- Не редактируй `packages/contract/openapi/**` и `packages/api-client/src/generated/**` вручную. Меняй TypeSpec и запускай `mise run generate`.
- Не редактируй `.github/workflows/hexlet-check.yml`.
- TypeScript зафиксирован на 6.0.3: hey-api 0.99 несовместим с TypeScript 7.
- Перед коммитом должен проходить `mise run check`.
- Доменные правила живут в TypeSpec-контракте; сервер реализует контракт и проверяется тестами.
- Окно записи: 14 календарных дат сегодня…сегодня+13, `Europe/Moscow`, Пн–Пт 09:00–17:00 без праздников, шаг 15 минут.

## Agent skills

### Issue tracker

Tasks and specs live in this repo's GitHub Issues, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles, each label string equal to its name. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
