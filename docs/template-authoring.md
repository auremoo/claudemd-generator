# Template Authoring Guide

## Overview

Templates are markdown files with YAML frontmatter in `templates/sections/`. They are the building blocks of generated CLAUDE.md files. Each template represents one module (e.g., "git", "testing", "security").

## Template Format

```markdown
---
id: my-module
name: My Module
category: quality
order: 50
requires: []
compatibleWith: all
version: "1.0.0"
variables: []
---

## My Module Section

Content here with {{Handlebars}} expressions.
```

### Frontmatter Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique module identifier. Must match the ModuleId enum if it's a built-in module. |
| `name` | string | Yes | Human-readable display name |
| `category` | enum | Yes | One of: `workflow`, `quality`, `architecture`, `operations`, `standards` |
| `order` | number | No | Sort order in output (lower = earlier). Default: 50 |
| `requires` | string[] | No | Other module IDs this depends on. Auto-included if not selected. |
| `compatibleWith` | string[] or "all" | No | Language/framework constraints. Default: "all" |
| `incompatibleWith` | string[] | No | Modules that conflict with this one |
| `version` | string | No | Semantic version. Default: "1.0.0" |
| `variables` | array | No | Variable definitions for documentation purposes |

### Order Guidelines

| Range | Category |
|-------|----------|
| 10-19 | Git, Code Style (workflow basics) |
| 20-29 | Testing, Documentation |
| 30-39 | CI/CD, Security |
| 40-49 | API Design, Database |
| 50-59 | Logging, Performance |
| 60-69 | Accessibility, i18n |
| 70-79 | Error Handling, Dependencies |
| 80-89 | Industrial / OT |

## Template Context

Templates receive a Handlebars context object with all configuration values:

### Config Axes
- `domain` — fintech, ecommerce, health, saas, iot, gaming, industrial, etc.
- `projectType` — api, webapp, mobile, cli, library, monorepo, scada-hmi, plc-program, industrial-gateway, etc.
- `teamSize` — solo, small, large
- `clientTarget` — internal, open-source, enterprise, startup

### Tech Stack
- `language` — typescript, csharp, python, go, rust, java, ctrl, vbscript, structured-text, ladder, etc.
- `framework` — nextjs, dotnet, fastapi, spring, wincc-oa, ignition, aveva, tia-portal, codesys, etc.
- `database` — postgresql, mysql, mongodb, influxdb, timescaledb, etc.
- `infrastructure` — docker, kubernetes, aws, azure, vercel, on-premise, hybrid-cloud, etc.

### Module Options
Each module's options are available as a nested object:
- `git.branchingStrategy`, `git.commitConvention`, `git.prTemplate`
- `testing.framework`, `testing.coverageThreshold`, `testing.e2eFramework`
- `security.owaspLevel`, `security.secretsManagement`, `security.authPattern`
- etc.

### Computed Flags
- `isEnterprise` — clientTarget === "enterprise"
- `isOpenSource` — clientTarget === "open-source"
- `isSolo` — teamSize === "solo"
- `isLargeTeam` — teamSize === "large"
- `hasDocker` — infrastructure is docker or kubernetes
- `hasCI` — modules includes "ci-cd"
- `isIndustrial` — projectType is scada-hmi, plc-program, or industrial-gateway

### Available Modules Array
- `modules` — Array of selected module IDs

## Handlebars Helpers

### Built-in
- `{{#if}}`, `{{#unless}}`, `{{#each}}`, `{{#with}}`

### Custom
| Helper | Usage | Description |
|--------|-------|-------------|
| `eq` | `{{#if (eq a b)}}` | Equality check |
| `neq` | `{{#if (neq a b)}}` | Inequality check |
| `includes` | `{{#if (includes arr val)}}` | Array contains value |
| `oneOf` | `{{#if (oneOf val "a" "b" "c")}}` | Value is one of options |
| `ifModule` | `{{#ifModule "git"}}...{{/ifModule}}` | Check if module is selected |
| `gt` | `{{#if (gt a b)}}` | Greater than |
| `lt` | `{{#if (lt a b)}}` | Less than |
| `and` | `{{#if (and a b)}}` | Logical AND |
| `or` | `{{#if (or a b)}}` | Logical OR |
| `not` | `{{#if (not a)}}` | Logical NOT |
| `upper` | `{{upper str}}` | Uppercase string |
| `lower` | `{{lower str}}` | Lowercase string |

## Best Practices

1. **Always provide a fallback** — Use `{{#if moduleOptions}}...{{else}}...sensible defaults...{{/if}}`
2. **Keep it actionable** — Write instructions developers can follow directly
3. **Be specific** — Include exact commands, file paths, and code examples
4. **Adapt to context** — Use `isEnterprise`, `isOpenSource`, `teamSize` to adjust rigor
5. **Don't over-condition** — Too many nested conditionals make templates hard to maintain
6. **Test all branches** — Generate with different config combinations to verify output

## Stack Presets

Stack presets in `templates/stacks/*.yaml` pre-fill configuration:

```yaml
id: my-stack
name: "My Custom Stack"
description: "Description for the preset picker"
stack:
  language: typescript
  framework: nextjs
  database: postgresql
  infrastructure: vercel
recommendedModules: [git, testing, code-style]
defaultOptions:
  git:
    branchingStrategy: github-flow
    commitConvention: conventional
```

## Domain Presets

Domain presets in `templates/domains/*.yaml` add domain-specific rules:

```yaml
id: my-domain
name: "My Domain"
description: "Description"
additionalModules: [security, logging]
enforcedOptions:
  security:
    owaspLevel: strict
additionalSections:
  - title: "Domain Rules"
    content: |
      ## Domain Rules
      Your domain-specific content here.
    position: after-modules
```
