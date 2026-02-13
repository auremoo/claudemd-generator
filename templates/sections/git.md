---
id: git
name: Git Workflow
category: workflow
order: 10
requires: []
compatibleWith: all
version: "1.0.0"
variables:
  - name: branchingStrategy
    type: enum
    enumValues: ["gitflow", "trunk", "github-flow"]
    default: "github-flow"
    description: "Branch management strategy"
  - name: commitConvention
    type: enum
    enumValues: ["conventional", "angular", "gitmoji", "custom"]
    default: "conventional"
    description: "Commit message convention"
  - name: prTemplate
    type: boolean
    default: true
    description: "Include PR guidelines"
---

## Git Workflow

{{#if git}}
{{#if (eq git.branchingStrategy "gitflow")}}
### Branching Strategy: GitFlow

- `main` — production-ready code, tagged releases only
- `develop` — integration branch for features
- `feature/*` — new features (branch from `develop`, merge back to `develop`)
- `release/*` — release preparation (branch from `develop`, merge to `main` + `develop`)
- `hotfix/*` — urgent production fixes (branch from `main`, merge to `main` + `develop`)

Never commit directly to `main` or `develop`.
{{/if}}

{{#if (eq git.branchingStrategy "trunk")}}
### Branching Strategy: Trunk-Based Development

- `main` — single source of truth, always deployable
- Short-lived feature branches (max 1-2 days)
- Use feature flags for incomplete work
- No long-lived branches — merge or rebase daily
- CI must pass before merge
{{/if}}

{{#if (eq git.branchingStrategy "github-flow")}}
### Branching Strategy: GitHub Flow

- `main` — always deployable
- `feature/<ticket-id>-<short-description>` — all work happens in feature branches
- Every change goes through a pull request
- Deploy after merge to `main`
- Delete branches after merge
{{/if}}

### Commit Messages

{{#if (eq git.commitConvention "conventional")}}
Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

**Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`

- `feat`: new feature (correlates with MINOR in semver)
- `fix`: bug fix (correlates with PATCH in semver)
- `feat!` or `fix!`: breaking change (correlates with MAJOR in semver)

Keep the subject line under 72 characters.
{{/if}}

{{#if (eq git.commitConvention "angular")}}
Follow [Angular Commit Convention](https://github.com/angular/angular/blob/main/CONTRIBUTING.md#commit):

```
<type>(<scope>): <short summary>
```

**Types**: `build`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `test`

The scope should be the module/package affected. Summary in present tense, no period at end.
{{/if}}

{{#if (eq git.commitConvention "gitmoji")}}
Use [Gitmoji](https://gitmoji.dev/) prefixes in commit messages:

- `:sparkles:` (sparkles) — New feature
- `:bug:` (bug) — Bug fix
- `:memo:` (memo) — Documentation
- `:recycle:` (recycle) — Refactor
- `:white_check_mark:` (white_check_mark) — Tests
- `:rocket:` (rocket) — Deploy
- `:lipstick:` (lipstick) — UI/style
- `:lock:` (lock) — Security fix
- `:zap:` (zap) — Performance
- `:fire:` (fire) — Remove code/files

Format: `:emoji: Short description`
{{/if}}

{{#if git.prTemplate}}
### Pull Request Guidelines

{{#if (eq teamSize "large")}}
- Require **minimum 2 reviewers** for all PRs
- Use CODEOWNERS for automatic reviewer assignment
- PRs should be reviewed within 24 hours
{{else}}
{{#if (eq teamSize "small")}}
- Require **minimum 1 reviewer** for all PRs
- Review PRs within the same day when possible
{{/if}}
{{/if}}

- PR title follows the commit convention format
- Description must include:
  - **What** changed
  - **Why** it changed
  - **How** to test it
- Link related issues with `Closes #<issue>`
- Include screenshots/recordings for UI changes
- Keep PRs small and focused (< 400 lines of diff when possible)
- Resolve all review comments before merging
{{#if isOpenSource}}
- All CI checks must pass before merge
- Ensure the CHANGELOG is updated for user-facing changes
{{/if}}
{{/if}}

{{else}}
### Branching Strategy: GitHub Flow

- `main` — always deployable
- `feature/<ticket-id>-<short-description>` — all work happens in feature branches
- Every change goes through a pull request
- Deploy after merge to `main`

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):
```
<type>(<scope>): <description>
```
Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`

### Pull Request Guidelines

- Every change through a pull request
- Include what, why, and how to test
- Keep PRs small and focused
{{/if}}
