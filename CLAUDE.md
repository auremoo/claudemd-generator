# Project Instructions

> claudemd-gen — Generate customized CLAUDE.md files by assembling modular sections based on project context.

**Stack**: TypeScript / Next.js / SQLite / pnpm monorepo
**Type**: monorepo | **Team**: solo | **Target**: open-source

## Architecture

This is a pnpm monorepo with 3 packages:

- `packages/core` (`@claudemd-gen/core`) — Shared business logic: config schemas (Zod), template engine (Handlebars + gray-matter), generator/assembler, auto-detection, SQLite profiles (Drizzle), plugins, exporters
- `packages/cli` (`claudemd-gen`) — Interactive CLI using @clack/prompts + Commander. Entry point: `src/bin/claudemd-gen.ts`
- `packages/web` (`@claudemd-gen/web`) — Next.js 15 App Router web interface with wizard, live preview, profile management

Templates live in `templates/` at the repo root (not in a package):
- `templates/sections/*.md` — 14 module templates with YAML frontmatter + Handlebars
- `templates/stacks/*.yaml` — Tech stack presets
- `templates/domains/*.yaml` — Business domain presets
- `templates/base/*.md` — Header, footer, enterprise base

## Development Commands

```bash
pnpm install              # Install all dependencies
pnpm build                # Build all packages
pnpm dev                  # Dev mode (watch) for all packages
pnpm test                 # Run all tests
pnpm --filter @claudemd-gen/core build    # Build core only
pnpm --filter claudemd-gen build          # Build CLI only
pnpm --filter @claudemd-gen/web dev       # Run web dev server
```

## Code Conventions

- TypeScript strict mode, ESM only (`"type": "module"`)
- All imports use `.js` extension (ESM requirement)
- Zod schemas are the single source of truth for types (inferred with `z.infer<>`)
- Template files use YAML frontmatter parsed by gray-matter, content rendered by Handlebars
- Custom Handlebars helpers: `eq`, `neq`, `includes`, `oneOf`, `ifModule`, `gt`, `lt`, `and`, `or`, `not`
- SQLite database stored at `~/.claudemd-gen/profiles.db`
- Plugins loaded from `~/.claudemd-gen/plugins/`

## Key Files

- `packages/core/src/config/schema.ts` — All Zod schemas (source of truth for types)
- `packages/core/src/generator/assembler.ts` — Main generation orchestrator
- `packages/core/src/templates/loader.ts` — Template file loading with gray-matter
- `packages/core/src/profiles/repository.ts` — Profile CRUD with inheritance
- `packages/core/src/detector/index.ts` — Auto-detection orchestrator
- `packages/cli/src/commands/generate.ts` — Main CLI generation flow
- `packages/web/lib/store.ts` — Zustand wizard state

## Template Authoring

Section templates in `templates/sections/` follow this format:

```markdown
---
id: module-id
name: Human Name
category: workflow|quality|architecture|operations|standards
order: 10
requires: []
compatibleWith: all
version: "1.0.0"
variables: []
---

## Section Title

{{#if moduleId}}
{{#if (eq moduleId.option "value")}}
Conditional content...
{{/if}}
{{else}}
Default content...
{{/if}}
```

## Testing

- Use Vitest for all tests
- Test files: `*.test.ts` alongside source files
- Core tests verify: schema validation, template loading/rendering, assembly pipeline
- CLI tests are integration-level (mock prompts)

## Git Conventions

- Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`
- PR-based workflow on `main`
