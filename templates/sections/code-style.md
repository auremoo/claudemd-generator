---
id: code-style
name: Code Style & Architecture
category: standards
order: 15
requires: []
compatibleWith: all
version: "1.0.0"
variables:
  - name: linter
    type: enum
    enumValues: ["eslint", "biome", "ruff", "clippy", "golangci-lint", "checkstyle", "none"]
    default: "eslint"
    description: "Linting tool for static analysis"
  - name: formatter
    type: enum
    enumValues: ["prettier", "biome", "black", "rustfmt", "gofmt", "none"]
    default: "prettier"
    description: "Code formatting tool"
  - name: namingConvention
    type: enum
    enumValues: ["camelCase", "snake_case", "PascalCase", "kebab-case"]
    default: "camelCase"
    description: "Primary naming convention for identifiers"
  - name: architecturePattern
    type: enum
    enumValues: ["clean-architecture", "hexagonal", "mvc", "mvvm", "feature-based", "none"]
    default: "none"
    description: "High-level architecture pattern"
---

## Code Style & Architecture

{{#if codeStyle}}
### Linting

{{#if (eq codeStyle.linter "eslint")}}
**Linter: ESLint**

- Use the flat config format (`eslint.config.js` or `eslint.config.mjs`)
- Extend from the project's shared config — do not override rules in individual files without team consensus
- All code must pass `eslint` with zero warnings in CI; treat warnings as errors in the pipeline
- Prefer `error` over `warn` for rules — warnings get ignored over time
{{#if (eq language "typescript")}}
- Use `@typescript-eslint/parser` and `@typescript-eslint/eslint-plugin` for TypeScript-aware linting
- Enable `@typescript-eslint/strict-type-checked` and `@typescript-eslint/stylistic-type-checked` rule sets
- Never use `@ts-ignore` — prefer `@ts-expect-error` with a comment explaining why
{{/if}}
{{#if (eq framework "react")}}
- Include `eslint-plugin-react-hooks` with `exhaustive-deps` set to `error`
- Include `eslint-plugin-jsx-a11y` for accessibility checks
{{/if}}
{{#if (eq framework "next")}}
- Extend `next/core-web-vitals` for Next.js-specific rules
- Include `eslint-plugin-react-hooks` with `exhaustive-deps` set to `error`
{{/if}}
{{/if}}

{{#if (eq codeStyle.linter "biome")}}
**Linter: Biome**

- Configure via `biome.json` at the project root
- Enable all recommended rules; explicitly disable only with documented justification
- All code must pass `biome check` with zero diagnostics in CI
- Use `biome check --write` for auto-fixable issues during development
- Prefer Biome's built-in rules over external plugins when available
{{/if}}

{{#if (eq codeStyle.linter "ruff")}}
**Linter: Ruff**

- Configure via `pyproject.toml` under `[tool.ruff]` or `ruff.toml`
- Enable rule sets: `E` (pycodestyle errors), `F` (pyflakes), `I` (isort), `UP` (pyupgrade), `B` (bugbear), `SIM` (simplify)
- Set `target-version` to match the project's minimum Python version
- All code must pass `ruff check` with zero warnings in CI
- Use `ruff check --fix` for auto-fixable issues during development
- Enable `ruff format` as the formatter for a unified toolchain
{{/if}}

{{#if (eq codeStyle.linter "clippy")}}
**Linter: Clippy**

- All code must pass `cargo clippy -- -D warnings` (deny all warnings)
- Enable additional lint groups in `Cargo.toml`:
  ```toml
  [lints.clippy]
  pedantic = { level = "warn", priority = -1 }
  nursery = { level = "warn", priority = -1 }
  ```
- Use `#[allow(clippy::...)]` sparingly and always with a justification comment
- Run `cargo clippy --all-targets --all-features` in CI to cover tests and benchmarks
{{/if}}

{{#if (eq codeStyle.linter "golangci-lint")}}
**Linter: golangci-lint**

- Configure via `.golangci.yml` at the project root
- Enable linters: `govet`, `errcheck`, `staticcheck`, `unused`, `gosimple`, `ineffassign`, `revive`, `gocritic`, `gofumpt`
- Set `timeout: 5m` to avoid CI timeouts on larger codebases
- All code must pass `golangci-lint run ./...` with zero issues
- Use `//nolint:<linter-name>` with a justification comment when suppressing
{{/if}}

{{#if (eq codeStyle.linter "checkstyle")}}
**Linter: Checkstyle**

- Configure via `checkstyle.xml` at the project root
- Use Google Java Style or Sun conventions as the baseline
- Integrate with the build tool (Maven/Gradle) to fail the build on violations
- All code must pass Checkstyle with zero violations in CI
- Suppressions require a code review comment explaining the rationale
{{/if}}

{{#if (eq codeStyle.linter "none")}}
No dedicated linter is configured. Rely on the language's compiler warnings and code reviews for quality. Consider adopting a linter as the project matures.
{{/if}}

### Formatting

{{#if (eq codeStyle.formatter "prettier")}}
**Formatter: Prettier**

- Configure via `.prettierrc` at the project root
- All code must be formatted before commit — use a pre-commit hook or editor format-on-save
- Run `prettier --check .` in CI to catch unformatted code
- Do not mix Prettier with other formatters for the same file types
- Recommended settings:
  ```json
  {
    "semi": true,
    "singleQuote": true,
    "trailingComma": "all",
    "printWidth": 100,
    "tabWidth": 2
  }
  ```
{{/if}}

{{#if (eq codeStyle.formatter "biome")}}
**Formatter: Biome**

- Configure formatting rules in `biome.json` under `formatter`
- Use `biome format --write` for auto-formatting during development
- Run `biome format --check` in CI (or combine with `biome check`)
- Biome handles formatting and linting in a single pass — do not add Prettier alongside Biome
- Recommended settings:
  ```json
  {
    "formatter": {
      "indentStyle": "space",
      "indentWidth": 2,
      "lineWidth": 100
    }
  }
  ```
{{/if}}

{{#if (eq codeStyle.formatter "black")}}
**Formatter: Black**

- Configure via `pyproject.toml` under `[tool.black]`
- Set `line-length = 100` (or your team's preference)
- All Python code must be formatted with Black before commit
- Run `black --check .` in CI
- Black is opinionated by design — do not override its formatting decisions
- Use `isort` (or Ruff's `I` rules) alongside Black for import sorting
{{/if}}

{{#if (eq codeStyle.formatter "rustfmt")}}
**Formatter: rustfmt**

- Configure via `rustfmt.toml` or `.rustfmt.toml` at the project root
- All Rust code must be formatted with `cargo fmt` before commit
- Run `cargo fmt --check` in CI
- Recommended settings:
  ```toml
  edition = "2021"
  max_width = 100
  use_field_init_shorthand = true
  use_try_shorthand = true
  ```
{{/if}}

{{#if (eq codeStyle.formatter "gofmt")}}
**Formatter: gofmt / gofumpt**

- All Go code must be formatted with `gofmt` (or preferably `gofumpt` for stricter formatting)
- Run `gofumpt -d .` in CI and fail if there is any diff
- Use `goimports` for automatic import organization
- Go formatting is non-negotiable — the standard toolchain enforces it
{{/if}}

{{#if (eq codeStyle.formatter "none")}}
No dedicated formatter is configured. Rely on IDE formatting settings shared via `.editorconfig`. Consider adopting a formatter for consistency.
{{/if}}

### Naming Conventions

{{#if (eq codeStyle.namingConvention "camelCase")}}
- **Variables and functions**: `camelCase` — `getUserById`, `isActive`, `totalCount`
- **Constants**: `UPPER_SNAKE_CASE` — `MAX_RETRIES`, `API_BASE_URL`
- **Classes and types**: `PascalCase` — `UserService`, `OrderItem`
- **Interfaces**: `PascalCase` without `I` prefix — `UserRepository`, not `IUserRepository`
- **File names**: `camelCase` for modules, `PascalCase` for components/classes — `userService.ts`, `UserCard.tsx`
- **Booleans**: prefix with `is`, `has`, `can`, `should` — `isLoading`, `hasAccess`
- **Event handlers**: prefix with `on` or `handle` — `onSubmit`, `handleClick`
{{/if}}

{{#if (eq codeStyle.namingConvention "snake_case")}}
- **Variables and functions**: `snake_case` — `get_user_by_id`, `is_active`, `total_count`
- **Constants**: `UPPER_SNAKE_CASE` — `MAX_RETRIES`, `API_BASE_URL`
- **Classes and types**: `PascalCase` — `UserService`, `OrderItem`
- **Modules and file names**: `snake_case` — `user_service.py`, `order_item.rs`
- **Booleans**: prefix with `is_`, `has_`, `can_`, `should_` — `is_loading`, `has_access`
- **Private members**: leading underscore for convention-based privacy — `_internal_cache`
{{/if}}

{{#if (eq codeStyle.namingConvention "PascalCase")}}
- **Classes, types, and enums**: `PascalCase` — `UserService`, `OrderStatus`
- **Methods and properties**: `PascalCase` for public, `camelCase` for private — `GetUser()`, `_cacheResult()`
- **Variables and parameters**: `camelCase` — `userId`, `orderCount`
- **Constants**: `PascalCase` or `UPPER_SNAKE_CASE` depending on scope
- **File names**: `PascalCase` matching the primary type — `UserService.cs`, `OrderItem.cs`
- **Interfaces**: `I` prefix — `IUserRepository`, `IOrderService`
- **Namespaces**: `PascalCase` matching folder structure
{{/if}}

{{#if (eq codeStyle.namingConvention "kebab-case")}}
- **File names and directories**: `kebab-case` — `user-service.ts`, `order-item.vue`
- **CSS classes and IDs**: `kebab-case` — `main-header`, `nav-link-active`
- **URL paths and slugs**: `kebab-case` — `/user-profile`, `/order-history`
- **Variables and functions**: `camelCase` within code — `getUserById`, `isActive`
- **Component names**: `PascalCase` in code, `kebab-case` for filenames — `UserCard` in `user-card.vue`
- **Constants**: `UPPER_SNAKE_CASE` — `MAX_RETRIES`, `API_BASE_URL`
{{/if}}

### Architecture Pattern

{{#if (eq codeStyle.architecturePattern "clean-architecture")}}
**Pattern: Clean Architecture**

Organize code into concentric layers with strict dependency rules:

```
src/
  domain/           # Entities, value objects, domain errors (zero dependencies)
  application/      # Use cases, ports (interfaces), DTOs (depends only on domain)
  infrastructure/   # Repositories, external services, adapters (implements ports)
  presentation/     # Controllers, routes, views (depends on application)
```

**Rules:**
- Dependencies point inward only — `infrastructure` depends on `application`, never the reverse
- The `domain` layer has zero external dependencies (no ORM decorators, no framework imports)
- Use cases orchestrate domain logic — they accept and return DTOs, not entities
- Define ports (interfaces) in `application/`, implement them in `infrastructure/`
- Use dependency injection to wire implementations at the composition root
{{#if isEnterprise}}
- Each bounded context gets its own Clean Architecture stack
- Shared kernel for cross-context domain concepts
{{/if}}
{{/if}}

{{#if (eq codeStyle.architecturePattern "hexagonal")}}
**Pattern: Hexagonal Architecture (Ports & Adapters)**

```
src/
  core/
    domain/         # Entities, value objects, domain services
    ports/
      inbound/      # Driving ports (use case interfaces)
      outbound/     # Driven ports (repository, notification, etc.)
    usecases/       # Use case implementations
  adapters/
    inbound/        # REST controllers, CLI handlers, event listeners
    outbound/       # Database adapters, HTTP clients, message publishers
  config/           # Wiring, dependency injection, app bootstrap
```

**Rules:**
- The core knows nothing about adapters — all external concerns live behind ports
- Inbound adapters call inbound ports; outbound ports are implemented by outbound adapters
- Adapters are replaceable — swapping a database means writing a new outbound adapter, nothing else changes
- Test the core in isolation by mocking outbound ports
- Integration tests verify adapters against real dependencies
{{/if}}

{{#if (eq codeStyle.architecturePattern "mvc")}}
**Pattern: MVC (Model-View-Controller)**

```
src/
  models/           # Data models, business logic, validation
  views/            # Templates, UI components, response formatting
  controllers/      # Request handling, routing, coordination
  services/         # Shared business logic, external integrations
  middleware/       # Cross-cutting concerns (auth, logging, error handling)
```

**Rules:**
- Controllers are thin — delegate business logic to models or services
- Models encapsulate data validation and business rules
- Views contain no business logic — only presentation
- Controllers handle request/response transformation; services handle domain operations
- Keep models framework-agnostic when possible
{{/if}}

{{#if (eq codeStyle.architecturePattern "mvvm")}}
**Pattern: MVVM (Model-View-ViewModel)**

```
src/
  models/           # Data models, API types, domain entities
  views/            # UI components, pages, layouts (declarative, minimal logic)
  viewmodels/       # State management, computed values, command handlers
  services/         # API clients, data access, shared utilities
```

**Rules:**
- Views bind to ViewModel properties and commands — no direct model access
- ViewModels expose observable state and methods for the View to consume
- ViewModels contain presentation logic (formatting, visibility flags, validation)
- Models are plain data structures with no UI awareness
- Services handle data fetching and persistence — ViewModels orchestrate them
{{/if}}

{{#if (eq codeStyle.architecturePattern "feature-based")}}
**Pattern: Feature-Based (Vertical Slices)**

```
src/
  features/
    auth/
      components/   # UI specific to auth
      hooks/        # (or services/) Feature-specific logic
      api/          # API calls for auth
      types/        # Types/interfaces for auth
      index.ts      # Public API of the feature
    orders/
      components/
      hooks/
      api/
      types/
      index.ts
  shared/
    components/     # Reusable UI components
    hooks/          # Shared hooks/utilities
    utils/          # General-purpose helpers
    types/          # Shared type definitions
```

**Rules:**
- Each feature is self-contained — owns its components, logic, API calls, and types
- Features communicate through well-defined public APIs (barrel exports)
- No direct imports between feature internals — go through the feature's `index` export
- Shared code lives in `shared/` and must be genuinely reusable (used by 2+ features)
- Feature folders mirror the product's domain, not technical layers
{{#if isEnterprise}}
- Consider feature-level lazy loading for performance
- Each feature may have its own route configuration and state slice
{{/if}}
{{/if}}

{{#if (eq codeStyle.architecturePattern "none")}}
Follow a consistent folder structure that separates concerns logically. Group related files together and establish clear boundaries between modules. Document the project structure in the repository root.
{{/if}}

### General Principles

- Write code that is easy to read and understand — optimize for readability over cleverness
- Functions should do one thing and do it well; keep them under 40 lines when practical
- Avoid deep nesting (max 3 levels) — extract helper functions or use early returns
- No dead code — remove unused functions, variables, imports, and commented-out blocks
- Prefer explicit over implicit — name things clearly, avoid abbreviations, declare types
{{#if (oneOf language "typescript" "javascript")}}
- Prefer `const` over `let`; never use `var`
- Use optional chaining (`?.`) and nullish coalescing (`??`) over manual null checks
- Prefer `async`/`await` over raw Promises; avoid `.then()` chains
{{/if}}
{{#if (eq language "typescript")}}
- Use `strict: true` in `tsconfig.json` — never disable strict checks
- Prefer `unknown` over `any`; use type guards for narrowing
- Use discriminated unions over complex conditional types where possible
{{/if}}
{{#if (eq language "python")}}
- Use type hints for all function signatures and class attributes
- Prefer dataclasses or Pydantic models over raw dictionaries for structured data
- Follow PEP 8 for style and PEP 20 (Zen of Python) for design philosophy
{{/if}}
{{#if (eq language "rust")}}
- Prefer `Result` and `Option` over panics — reserve `unwrap()` for tests and provably safe cases
- Use `thiserror` for library errors and `anyhow` for application errors
- Leverage the type system to make invalid states unrepresentable
{{/if}}
{{#if (eq language "go")}}
- Handle every error explicitly — never use `_` to discard errors
- Keep interfaces small (1-3 methods) and define them where they are used
- Prefer composition over embedding; avoid deep struct hierarchies
{{/if}}

{{else}}
### Code Style Defaults

- Use the language's standard formatter and linter
- Follow the language community's established naming conventions
- Functions should do one thing; keep them small and focused
- Avoid deep nesting — prefer early returns and extraction
- Remove dead code, unused imports, and commented-out blocks
- Optimize for readability over cleverness
- Establish a consistent folder structure and document it
{{/if}}
