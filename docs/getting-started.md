# Getting Started

## Prerequisites

- **Node.js** 20 or later
- **pnpm** 9 or later (install: `npm install -g pnpm`)

## Installation

### CLI (recommended)

```bash
# Use directly with npx
npx claudemd-gen generate

# Or install globally
npm install -g claudemd-gen
```

### From Source

```bash
git clone https://github.com/your-repo/claudemd-generator.git
cd claudemd-generator
pnpm install
pnpm build
```

## Your First CLAUDE.md

### Interactive Mode

```bash
claudemd-gen generate
```

This launches a step-by-step wizard:

1. **Project Context** — Select your business domain, project type, team size, and target audience
2. **Tech Stack** — Choose your language, framework, database, and infrastructure
3. **Modules** — Toggle which sections to include (git, testing, security, etc.)
4. **Module Options** — Configure each module's specific settings
5. **Custom Sections** — Optionally add your own markdown sections
6. **Output** — The generated CLAUDE.md is written to your project root

### Quick Init (Auto-Detection)

If you're in an existing project, use `init` to auto-detect your stack:

```bash
cd my-project
claudemd-gen init
```

This scans for `package.json`, `tsconfig.json`, `Dockerfile`, `.github/workflows/`, etc. and pre-fills the wizard.

### Using a Profile

Save time by reusing configurations:

```bash
# Generate and save as a profile
claudemd-gen generate
# > When prompted, save as "my-nextjs-stack"

# Reuse later
claudemd-gen generate --profile my-nextjs-stack
```

### Web Interface

```bash
pnpm --filter @claudemd-gen/web dev
# Open http://localhost:3000
```

The web interface provides a visual wizard with live markdown preview.

## Export Formats

Generate for different AI coding tools:

```bash
# Default CLAUDE.md
claudemd-gen generate

# Cursor rules
claudemd-gen generate --format cursorrules

# Vendor-neutral AGENTS.md
claudemd-gen generate --format agents-md

# Windsurf rules
claudemd-gen generate --format windsurfrules
```

## Next Steps

- [Template Authoring Guide](./template-authoring.md) — Create and modify templates
- [Plugin Development Guide](./plugin-development.md) — Extend with custom functionality
- [Architecture Overview](./architecture.md) — Understand the system design
