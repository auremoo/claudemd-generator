# claudemd-gen

> Créé par Aurélien Moote - Moo - 2026. Logiciel libre (licence MIT) :
> réutilisable à condition de conserver la mention de l'auteur.

Generate customized **CLAUDE.md** files for your projects. Not a simple static template — an intelligent section assembler that creates context-aware AI coding instructions based on your project's domain, tech stack, and preferences.

## Features

- **15 Module Templates** — Git, Testing, Documentation, CI/CD, Security, Code Style, API Design, Database, Logging, Performance, Accessibility, i18n, Error Handling, Dependencies, Industrial
- **Industrial / OT Support** — SCADA-HMI, PLC programs, Industrial Gateways with CTRL, VBScript, WinCC OA, Ignition, AVEVA, InfluxDB, on-premise/hybrid-cloud infrastructure
- **Smart Assembly** — Modules are assembled with Handlebars conditionals based on your exact configuration
- **Output Options** — Control version number, generation date, table of contents, update policy, and changelog in the generated file
- **Tech Stack Presets** — Pre-configured setups for TypeScript+Next.js, .NET+Azure, Python+FastAPI, Go microservices, Rust CLI, Java+Spring
- **Domain Presets** — Fintech, E-Commerce, Healthcare, SaaS, IoT, Gaming, Industrial — each with domain-specific compliance and best practices
- **Auto-Detection** — Scan an existing project to pre-fill configuration from package.json, Dockerfile, .csproj, etc.
- **Reusable Profiles** — Save configurations to SQLite (CLI) or localStorage (Web) and reuse across projects
- **Profile Inheritance** — Base templates (enterprise, startup) with per-project overrides
- **Multi-Format Export** — Generate CLAUDE.md, AGENTS.md, .cursorrules, .windsurfrules
- **Plugin System** — Extend with custom templates, Handlebars helpers, detectors, and export formats
- **CLI + Web** — Interactive terminal wizard and Next.js web interface with live preview

## Quick Start

### CLI

```bash
# Run directly with npx
npx claudemd-gen generate

# Or install globally
npm install -g claudemd-gen
claudemd-gen generate
```

### Web

```bash
git clone https://github.com/your-repo/claudemd-generator.git
cd claudemd-generator
pnpm install
pnpm --filter @claudemd-gen/web dev
# Open http://localhost:3000
```

## CLI Commands

```bash
# Interactive generation wizard
claudemd-gen generate

# Generate with a saved profile
claudemd-gen generate --profile my-stack

# Generate in a specific format
claudemd-gen generate --format cursorrules

# Auto-detect and generate
claudemd-gen init

# Scan project without generating
claudemd-gen detect

# Profile management
claudemd-gen profile list
claudemd-gen profile show my-stack
claudemd-gen profile delete my-stack

# Export to another format
claudemd-gen export CLAUDE.md --format agents-md
```

## How It Works

1. **Configure** — Choose your business domain, project type (including industrial: SCADA-HMI, PLC, gateway), team size, and target audience
2. **Select Stack** — Pick your language, framework, database, and infrastructure (adapts dynamically for industrial projects)
3. **Choose Modules** — Toggle the modules you want (git, testing, security, industrial, etc.) with smart recommendations
4. **Customize Options** — Fine-tune each module (branching strategy, test framework, OWASP level, etc.)
5. **Review & Configure Output** — Set version, date, TOC, update policy, and changelog options
6. **Generate** — The assembler loads templates, resolves dependencies, renders with Handlebars, and outputs your CLAUDE.md

## Template Architecture

Templates use YAML frontmatter + Handlebars:

```markdown
---
id: git
name: Git Workflow
category: workflow
order: 10
requires: []
compatibleWith: all
---

## Git Workflow

{{#if (eq git.branchingStrategy "trunk")}}
### Trunk-Based Development
- `main` — single source of truth
- Short-lived feature branches (max 1-2 days)
{{/if}}
```

## Export Formats

| Format | File | Description |
|--------|------|-------------|
| `claude-md` | `CLAUDE.md` | Default — optimized for Claude Code |
| `agents-md` | `AGENTS.md` | Vendor-neutral AI coding instructions |
| `cursorrules` | `.cursorrules` | Cursor AI editor rules |
| `windsurfrules` | `.windsurfrules` | Windsurf AI editor rules |

## Plugin Development

Create a `.js` file in `~/.claudemd-gen/plugins/`:

```javascript
export default {
  name: "my-plugin",
  version: "1.0.0",
  templates: [{
    id: "my-custom-section",
    name: "My Section",
    category: "custom",
    content: "## My Custom Section\n\nCustom content here.",
    frontmatter: { order: 80 }
  }],
  helpers: {
    myHelper: (value) => value.toUpperCase()
  }
};
```

## Project Structure

```
claudemd-generator/
├── packages/
│   ├── core/          # @claudemd-gen/core — shared business logic
│   ├── cli/           # claudemd-gen — interactive CLI
│   └── web/           # @claudemd-gen/web — Next.js web app
├── templates/
│   ├── sections/      # 15 module templates (.md + YAML frontmatter)
│   ├── stacks/        # 6 tech stack presets (.yaml)
│   ├── domains/       # 7 domain presets (.yaml)
│   └── base/          # Header, footer, enterprise templates
├── docs/              # Documentation
└── CLAUDE.md          # This project's own CLAUDE.md (meta!)
```

## Development

```bash
pnpm install           # Install dependencies
pnpm build             # Build all packages
pnpm dev               # Watch mode for all packages
pnpm test              # Run tests
```

## License

MIT

## Auteur & licence

**Aurélien Moote - Moo - 2026**

Ce projet est distribué sous licence MIT. Vous êtes libre de l'utiliser,
le modifier et le redistribuer à condition de conserver la mention de l'auteur.

- Auteur / Author : Aurélien Moote - Moo - 2026
- Copyright (c) 2026 Aurélien Moote ("Moo")
- Repository : https://github.com/auremoo/claudemd-generator
