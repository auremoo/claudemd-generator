# Architecture

## Overview

claudemd-gen is a pnpm monorepo with 3 packages sharing a common core library. The system generates customized CLAUDE.md files by assembling modular Handlebars templates based on user configuration.

## Package Dependency Graph

```
@claudemd-gen/core          (no internal deps)
    ├── claudemd-gen         (CLI → depends on core)
    └── @claudemd-gen/web    (Web → depends on core)
```

## Core Package (`@claudemd-gen/core`)

### Config Module (`src/config/`)
- **`schema.ts`** — Zod schemas defining all configuration axes, tech stack options, module IDs, per-module options, and the top-level `GenerationConfig`
- **`types.ts`** — TypeScript types inferred from Zod schemas
- **`defaults.ts`** — Constants: module labels, descriptions, language-framework mappings, industrial project helpers (`isIndustrialProject`, `getRecommendedModules`, `INDUSTRIAL_PROJECT_TYPES`)

### Template Module (`src/templates/`)
- **`loader.ts`** — Reads `.md` files from disk, parses YAML frontmatter with `gray-matter`, validates against `TemplateFrontmatterSchema`
- **`registry.ts`** — In-memory cache of loaded templates, stack presets, and domain presets with query methods
- **`helpers.ts`** — Custom Handlebars helper registration (`eq`, `neq`, `includes`, `oneOf`, etc.)

### Generator Module (`src/generator/`)
- **`renderer.ts`** — Wraps Handlebars compilation. Builds the template context from `GenerationConfig` including computed flags
- **`resolver.ts`** — Topological sort of modules based on `requires` dependencies (Kahn's algorithm)
- **`ordering.ts`** — Sorts rendered sections by `order` field and places custom sections at specified positions
- **`assembler.ts`** — Main orchestrator: load → resolve → render → filter empty → order → inject custom → assemble markdown. Generates header (with optional version, date, update policy), optional table of contents, and footer (with optional changelog)

### Generation Flow

```
GenerationConfig
    │
    ▼
┌─────────────────┐
│  DependencyResolver │ → Resolve requires, topological sort
└────────┬────────┘
         │
    ▼
┌─────────────────┐
│  TemplateRegistry  │ → Load ParsedTemplate for each module
└────────┬────────┘
         │
    ▼
┌─────────────────┐
│  TemplateRenderer  │ → Build context + Handlebars compile
└────────┬────────┘
         │
    ▼
┌─────────────────┐
│  orderSections()   │ → Sort by order, inject custom sections
└────────┬────────┘
         │
    ▼
┌─────────────────┐
│  assembleMarkdown()│ → Header + sections + footer
└────────┬────────┘
         │
    ▼
  AssemblyResult { markdown, sections, metadata }
```

### Detector Module (`src/detector/`)
Scans a project directory for indicator files:
- `language.ts` — tsconfig.json, .csproj, go.mod, Cargo.toml, etc.
- `framework.ts` — next.config, angular.json, dependencies in package.json
- `database.ts` — Prisma schema, docker-compose services, .env DB URLs
- `infra.ts` — Dockerfile, k8s manifests, terraform, Vercel/Netlify configs
- `tooling.ts` — ESLint, Vitest, GitHub Actions, Dependabot configs

### Profiles Module (`src/profiles/`)
- SQLite via `better-sqlite3` + Drizzle ORM
- Database at `~/.claudemd-gen/profiles.db`
- Tables: `profiles`, `custom_sections`, `generation_history`
- Supports inheritance: `resolveWithBase()` deep-merges a profile with its parent

### Exporters Module (`src/exporters/`)
Transforms rendered sections into format-specific output:
- `claude-md.ts` — Default CLAUDE.md with header/footer
- `agents-md.ts` — Vendor-neutral AGENTS.md format
- `cursorrules.ts` — Cursor AI .cursorrules format
- `windsurfrules.ts` — Windsurf .windsurfrules format

### Plugins Module (`src/plugins/`)
- `types.ts` — `ClaudemdPlugin` interface
- `manager.ts` — Plugin registration and query
- `loader.ts` — Dynamic import from `~/.claudemd-gen/plugins/`

## CLI Package (`claudemd-gen`)

Interactive terminal interface using:
- **Commander** — Command parsing and subcommands
- **@clack/prompts** — Beautiful interactive prompts (select, multiselect, confirm, text)

Commands: `generate`, `init`, `detect`, `profile`, `export`

## Web Package (`@claudemd-gen/web`)

Next.js 15 App Router application:
- **Zustand** store manages wizard state across 6 steps (config axes, tech stack, modules, module options, custom sections, review & output options)
- **API routes** call `@claudemd-gen/core` directly
- **react-markdown** + rehype-highlight for live preview
- **Profiles page** — save/load/duplicate/delete configurations via localStorage
- Tailwind CSS for styling
- Dynamic adaptation for industrial projects (different languages, frameworks, databases, and infrastructure options)

## Template System

Templates are plain markdown files with YAML frontmatter:

```
templates/
├── sections/     # Module templates (Handlebars + YAML frontmatter)
├── stacks/       # Tech stack presets (YAML config objects)
├── domains/      # Domain presets (YAML config + additional sections)
└── base/         # Header, footer, enterprise base templates
```

Templates live at the repo root (not inside a package) and are resolved at runtime via `import.meta.url` relative path resolution.

## Browser-Safe Exports

The core package provides a browser-safe entry point at `@claudemd-gen/core/browser` that re-exports types, constants, and pure functions (no Node.js dependencies). This is used by the web package for shared logic like:
- `MODULE_LABELS`, `MODULE_DESCRIPTIONS`, `DEFAULT_MODULES`
- `LANGUAGE_FRAMEWORKS`, `INDUSTRIAL_LANGUAGE_FRAMEWORKS`
- `INDUSTRIAL_PROJECT_TYPES`, `isIndustrialProject()`, `getRecommendedModules()`
- All Zod-inferred TypeScript types
