# Linear MCP — Claude Code Guide

MCP server exposing Linear's API as tools for MCP-compatible clients such as Cline, Claude Code, and Copilot CLI.

## Current state

- Default runtime is **stdio**. Set `LINEAR_MCP_TRANSPORT=stream` to expose MCP streamable HTTP at `LINEAR_MCP_PATH` (default `/mcp`). `/sse` is intentionally unsupported.
- Auth supports both `LINEAR_API_KEY` and the tool-driven OAuth flow through `linear_auth` and `linear_auth_callback`. OAuth callback state is single-use and must not be reused from stale links.
- `linear_search_issues` is the query-backed search path. Keep the free-text `query` separate from filter fields and route it through `LinearGraphQLClient.searchIssues(query, ...)`.
- The released server surface includes issues, comments, projects, milestones, cycles, teams, users, attachments, webhooks, portfolio entities, agent workflows, and runtime capability/subscription tools.
- Release validation is `npm run verify:release` (build + built tool catalog + fresh packaged-install smoke test).

## Stack

- TypeScript (ESM, `"type": "module"`)
- `@modelcontextprotocol/sdk` for the MCP server and stdio client smoke tests
- `@linear/sdk` plus raw GraphQL (`graphql`, `graphql-tag`) for Linear API access
- Jest + ts-jest for unit and integration tests
- Auth via `LINEAR_API_KEY` or the MCP OAuth helper flow

## Commands

- `npm run build` — compile TS to `build/` and chmod the entry
- `npm start` — run `build/index.js`
- `npm run dev` — nodemon: rebuild + restart on `src/` changes
- `npm test` — Jest (all)
- `npm run test:watch` / `npm run test:coverage`
- `npm run test:integration` — only `*.integration.test.ts`
- `npm run verify:tool-catalog` — compare built `ListTools` output with the expected release surface
- `npm run verify:package-install` — pack, install into a temp directory, and smoke-test the packaged server
- `npm run verify:release` — run build + tool-catalog verification + packaged-install verification

## Layout

```
src/
├── index.ts                # MCP server entrypoint + stdio/stream transport bootstrap
├── auth.ts                 # API key and OAuth helpers
├── core/
│   ├── capabilities.ts     # Runtime transport/capability metadata
│   ├── handlers/           # Base handler + handler factory
│   ├── interfaces/         # Tool handler interfaces
│   └── types/              # MCP tool schemas and shared tool types
├── features/
│   ├── agents/
│   ├── attachments/
│   ├── auth/
│   ├── comments/
│   ├── cycles/
│   ├── issues/
│   ├── milestones/
│   ├── portfolio/
│   ├── projects/
│   ├── subscriptions/
│   ├── teams/
│   ├── users/
│   └── webhooks/
├── graphql/                # GraphQL client, queries, and mutations
├── types/                  # SDK helpers and shared mapping utilities
└── __tests__/              # Jest tests, including runtime and tool-surface regressions
```

Architecture is domain-driven and layered. New Linear capability = new folder under `src/features/<domain>/` with `handlers/` + `types/`, registration in `src/core/handlers/handler.factory.ts`, and schema exposure in `src/core/types/tool.types.ts`.

## Conventions

- ESM imports require `.js` extensions in TS source.
- Tool schemas live in `src/core/types/tool.types.ts`; handler routing lives in `src/core/handlers/handler.factory.ts`.
- Runtime-aware tools must respect `src/core/capabilities.ts` so subscription/stream behavior matches the active transport.
- `linear_list_issues` is filter-first; `linear_search_issues` is query-first and must stay query-backed.
- Tests live under `src/__tests__/`; keep search regressions in `graphql-client.test.ts` and `issue-handler.test.ts`.
- Update `README.md` and release verification when the advertised tool surface or runtime behavior changes.

## Notes for Claude

- Read the existing feature handler before changing behavior; most domains already have patterns to copy.
- Do not edit `build/`; it is generated.
- Keep `/sse` unsupported unless the runtime design changes everywhere, including docs and capability metadata.
- For tool-surface changes, update schemas, handler routing, docs, and release verification together.
- After non-trivial edits, run `npm run build`, `npm test`, and `npm run verify:release`.
- See `architecture.md` for the architectural rationale and cross-feature behavior.

<!-- gitnexus:start -->
# GitNexus — Code Intelligence

This project is indexed by GitNexus as **linear-mcp** (899 symbols, 2670 relationships, 67 execution flows). Use the GitNexus MCP tools to understand code, assess impact, and navigate safely.

> If any GitNexus tool warns the index is stale, run `npx gitnexus analyze` in terminal first.

## Always Do

- **MUST run impact analysis before editing any symbol.** Before modifying a function, class, or method, run `gitnexus_impact({target: "symbolName", direction: "upstream"})` and report the blast radius (direct callers, affected processes, risk level) to the user.
- **MUST run `gitnexus_detect_changes()` before committing** to verify your changes only affect expected symbols and execution flows.
- **MUST warn the user** if impact analysis returns HIGH or CRITICAL risk before proceeding with edits.
- When exploring unfamiliar code, use `gitnexus_query({query: "concept"})` to find execution flows instead of grepping. It returns process-grouped results ranked by relevance.
- When you need full context on a specific symbol — callers, callees, which execution flows it participates in — use `gitnexus_context({name: "symbolName"})`.

## When Debugging

1. `gitnexus_query({query: "<error or symptom>"})` — find execution flows related to the issue
2. `gitnexus_context({name: "<suspect function>"})` — see all callers, callees, and process participation
3. `READ gitnexus://repo/linear-mcp/process/{processName}` — trace the full execution flow step by step
4. For regressions: `gitnexus_detect_changes({scope: "compare", base_ref: "main"})` — see what your branch changed

## When Refactoring

- **Renaming**: MUST use `gitnexus_rename({symbol_name: "old", new_name: "new", dry_run: true})` first. Review the preview — graph edits are safe, text_search edits need manual review. Then run with `dry_run: false`.
- **Extracting/Splitting**: MUST run `gitnexus_context({name: "target"})` to see all incoming/outgoing refs, then `gitnexus_impact({target: "target", direction: "upstream"})` to find all external callers before moving code.
- After any refactor: run `gitnexus_detect_changes({scope: "all"})` to verify only expected files changed.

## Never Do

- NEVER edit a function, class, or method without first running `gitnexus_impact` on it.
- NEVER ignore HIGH or CRITICAL risk warnings from impact analysis.
- NEVER rename symbols with find-and-replace — use `gitnexus_rename` which understands the call graph.
- NEVER commit changes without running `gitnexus_detect_changes()` to check affected scope.

## Tools Quick Reference

| Tool | When to use | Command |
|------|-------------|---------|
| `query` | Find code by concept | `gitnexus_query({query: "auth validation"})` |
| `context` | 360-degree view of one symbol | `gitnexus_context({name: "validateUser"})` |
| `impact` | Blast radius before editing | `gitnexus_impact({target: "X", direction: "upstream"})` |
| `detect_changes` | Pre-commit scope check | `gitnexus_detect_changes({scope: "staged"})` |
| `rename` | Safe multi-file rename | `gitnexus_rename({symbol_name: "old", new_name: "new", dry_run: true})` |
| `cypher` | Custom graph queries | `gitnexus_cypher({query: "MATCH ..."})` |

## Impact Risk Levels

| Depth | Meaning | Action |
|-------|---------|--------|
| d=1 | WILL BREAK — direct callers/importers | MUST update these |
| d=2 | LIKELY AFFECTED — indirect deps | Should test |
| d=3 | MAY NEED TESTING — transitive | Test if critical path |

## Resources

| Resource | Use for |
|----------|---------|
| `gitnexus://repo/linear-mcp/context` | Codebase overview, check index freshness |
| `gitnexus://repo/linear-mcp/clusters` | All functional areas |
| `gitnexus://repo/linear-mcp/processes` | All execution flows |
| `gitnexus://repo/linear-mcp/process/{name}` | Step-by-step execution trace |

## Self-Check Before Finishing

Before completing any code modification task, verify:
1. `gitnexus_impact` was run for all modified symbols
2. No HIGH/CRITICAL risk warnings were ignored
3. `gitnexus_detect_changes()` confirms changes match expected scope
4. All d=1 (WILL BREAK) dependents were updated

## Keeping the Index Fresh

After committing code changes, the GitNexus index becomes stale. Re-run analyze to update it:

```bash
npx gitnexus analyze
```

If the index previously included embeddings, preserve them by adding `--embeddings`:

```bash
npx gitnexus analyze --embeddings
```

To check whether embeddings exist, inspect `.gitnexus/meta.json` — the `stats.embeddings` field shows the count (0 means no embeddings). **Running analyze without `--embeddings` will delete any previously generated embeddings.**

> Claude Code users: A PostToolUse hook handles this automatically after `git commit` and `git merge`.

## CLI

| Task | Read this skill file |
|------|---------------------|
| Understand architecture / "How does X work?" | `.claude/skills/gitnexus/gitnexus-exploring/SKILL.md` |
| Blast radius / "What breaks if I change X?" | `.claude/skills/gitnexus/gitnexus-impact-analysis/SKILL.md` |
| Trace bugs / "Why is X failing?" | `.claude/skills/gitnexus/gitnexus-debugging/SKILL.md` |
| Rename / extract / split / refactor | `.claude/skills/gitnexus/gitnexus-refactoring/SKILL.md` |
| Tools, resources, schema reference | `.claude/skills/gitnexus/gitnexus-guide/SKILL.md` |
| Index, status, clean, wiki CLI commands | `.claude/skills/gitnexus/gitnexus-cli/SKILL.md` |

<!-- gitnexus:end -->
