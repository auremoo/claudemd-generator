---
id: dependencies
name: Dependency Management
category: operations
order: 75
requires: []
compatibleWith: all
version: "1.0.0"
variables:
  - name: updatePolicy
    type: enum
    enumValues: ["dependabot", "renovate", "manual"]
    default: "manual"
    description: "Dependency update automation tool"
  - name: securityAudit
    type: boolean
    default: true
    description: "Enable automated security audits for dependencies"
  - name: lockfileStrategy
    type: enum
    enumValues: ["strict", "relaxed"]
    default: "strict"
    description: "Lockfile enforcement strategy"
  - name: maxAge
    type: enum
    enumValues: ["1-month", "3-months", "6-months", "no-limit"]
    default: "3-months"
    description: "Maximum age for dependency versions before forced update"
---

## Dependency Management

{{#if dependencies}}
### Update Policy

{{#if (eq dependencies.updatePolicy "dependabot")}}
Use **GitHub Dependabot** for automated dependency updates.

**Configuration** (`.github/dependabot.yml`):
{{#if (oneOf language "typescript")}}
```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "09:00"
      timezone: "UTC"
    open-pull-requests-limit: 10
    reviewers:
      - "team-slug"
    labels:
      - "dependencies"
      - "automated"
    commit-message:
      prefix: "chore(deps):"
    groups:
      development:
        dependency-type: "development"
        update-types: ["minor", "patch"]
      production-minor:
        dependency-type: "production"
        update-types: ["minor", "patch"]
{{#if hasDocker}}
  - package-ecosystem: "docker"
    directory: "/"
    schedule:
      interval: "weekly"
{{/if}}
{{#if hasCI}}
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
{{/if}}
```
{{/if}}
{{#if (eq language "python")}}
```yaml
version: 2
updates:
  - package-ecosystem: "pip"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 10
    labels:
      - "dependencies"
    groups:
      development:
        dependency-type: "development"
        update-types: ["minor", "patch"]
```
{{/if}}
{{#if (oneOf language "go")}}
```yaml
version: 2
updates:
  - package-ecosystem: "gomod"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 10
    labels:
      - "dependencies"
```
{{/if}}
{{#if (oneOf language "java" "kotlin")}}
```yaml
version: 2
updates:
  - package-ecosystem: "gradle"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 10
    labels:
      - "dependencies"
```
{{/if}}
{{#if (eq language "rust")}}
```yaml
version: 2
updates:
  - package-ecosystem: "cargo"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 10
    labels:
      - "dependencies"
```
{{/if}}
{{#if (eq language "csharp")}}
```yaml
version: 2
updates:
  - package-ecosystem: "nuget"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 10
    labels:
      - "dependencies"
```
{{/if}}

**Workflow:**
1. Dependabot opens PRs automatically on the scheduled day
2. CI runs all tests and checks on the dependency update PR
3. Review the changelog and release notes for major version bumps
4. Merge if CI passes and changes are compatible
5. For grouped updates, verify that the combination of updates does not introduce conflicts
{{/if}}

{{#if (eq dependencies.updatePolicy "renovate")}}
Use **Renovate** for automated dependency updates with advanced configuration.

**Configuration** (`renovate.json`):
```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": [
    "config:recommended",
    ":semanticCommits",
    ":automergeMinor",
    ":automergePatch",
    "group:allNonMajor"
  ],
  "schedule": ["before 9am on monday"],
  "timezone": "UTC",
  "prHourlyLimit": 5,
  "prConcurrentLimit": 10,
  "labels": ["dependencies", "automated"],
  "packageRules": [
    {
      "matchDepTypes": ["devDependencies"],
      "matchUpdateTypes": ["minor", "patch"],
      "automerge": true,
      "groupName": "dev dependencies (non-major)"
    },
    {
      "matchUpdateTypes": ["major"],
      "automerge": false,
      "labels": ["dependencies", "breaking"]
    },
    {
      "matchPackagePatterns": ["eslint", "prettier", "biome"],
      "groupName": "linting and formatting tools"
    },
    {
      "matchPackagePatterns": ["^@types/"],
      "groupName": "type definitions",
      "automerge": true
    }
{{#if (oneOf domain "fintech" "health" "government")}}
    ,{
      "matchDepTypes": ["dependencies"],
      "automerge": false,
      "description": "Production dependencies require manual review in regulated domains"
    }
{{/if}}
  ]{{#if hasDocker}},
  "docker": {
    "enabled": true,
    "pinDigests": true
  }{{/if}}
}
```

**Renovate advantages over Dependabot:**
- Group related updates into a single PR (e.g., all ESLint-related packages together)
- Auto-merge low-risk updates (dev dependencies, patch versions) when CI passes
- Configurable scheduling, rate limiting, and package rules
- Dashboard issue for tracking pending updates and their status
{{/if}}

{{#if (eq dependencies.updatePolicy "manual")}}
Dependencies are updated manually. Follow this process:

**Update cadence:**
{{#if (eq dependencies.maxAge "1-month")}}
- Review and update all dependencies **monthly**
{{/if}}
{{#if (eq dependencies.maxAge "3-months")}}
- Review and update all dependencies **quarterly** (every 3 months)
{{/if}}
{{#if (eq dependencies.maxAge "6-months")}}
- Review and update all dependencies **every 6 months**
{{/if}}
{{#if (eq dependencies.maxAge "no-limit")}}
- Update dependencies when needed (security patches, required features, or compatibility issues)
{{/if}}

**Manual update process:**
{{#if (oneOf language "typescript")}}
1. Run `npm outdated` (or `pnpm outdated`) to identify available updates
2. Review changelogs for major version bumps before updating
3. Update one category at a time: security patches first, then minor updates, then major updates
4. Run the full test suite after each batch of updates
5. Update the lockfile and commit: `chore(deps): update dependencies`
{{/if}}
{{#if (eq language "python")}}
1. Run `pip list --outdated` or use `pip-audit` for security-focused review
2. Update `requirements.txt` or `pyproject.toml` with new versions
3. Run the full test suite after updating
4. Commit the updated requirements and lockfile
{{/if}}
{{#if (eq language "go")}}
1. Run `go list -m -u all` to check for available updates
2. Update specific modules: `go get -u module@version`
3. Run `go mod tidy` to clean up unused dependencies
4. Run the full test suite and commit `go.mod` and `go.sum`
{{/if}}
{{#if (eq language "rust")}}
1. Run `cargo outdated` to identify available updates
2. Update specific dependencies in `Cargo.toml`
3. Run `cargo update` to refresh `Cargo.lock`
4. Run the full test suite and commit both files
{{/if}}
{{#if (oneOf language "java" "kotlin")}}
1. Use the Gradle Versions Plugin (`dependencyUpdates`) or Maven Versions Plugin to identify updates
2. Review release notes for major version changes
3. Update version numbers and run the full test suite
4. Commit the updated build configuration
{{/if}}
{{#if (eq language "csharp")}}
1. Run `dotnet list package --outdated` to identify available updates
2. Update packages: `dotnet add package PackageName --version X.Y.Z`
3. Run the full test suite
4. Commit the updated `.csproj` and lockfile
{{/if}}
{{/if}}

### Version Pinning Rules

{{#if (eq dependencies.lockfileStrategy "strict")}}
**Strict lockfile enforcement:**

- The lockfile (`package-lock.json`, `pnpm-lock.yaml`, `Cargo.lock`, `go.sum`, etc.) **must** be committed to version control
- CI must install dependencies using the lockfile exclusively:
{{#if (oneOf language "typescript")}}
  - Use `npm ci` (not `npm install`) or `pnpm install --frozen-lockfile` in CI
{{/if}}
{{#if (eq language "python")}}
  - Use `pip install -r requirements.txt` with pinned versions or `pip install --require-hashes`
{{/if}}
{{#if (eq language "rust")}}
  - For applications: commit `Cargo.lock` and use it in CI builds
  - For libraries: do not commit `Cargo.lock` (let downstream consumers resolve versions)
{{/if}}
- Any modification to the lockfile must be an explicit, reviewed change — never regenerate the lockfile as a side effect
- Pin exact versions for production dependencies in the manifest file (e.g., `"express": "4.18.2"` not `"^4.18.2"`)
{{#if (oneOf language "typescript")}}
- Use range specifiers for devDependencies where appropriate (e.g., `"^5.0.0"` for TypeScript)
{{/if}}
- Reject PRs that include unexpected lockfile changes not related to intentional dependency updates
{{/if}}

{{#if (eq dependencies.lockfileStrategy "relaxed")}}
**Relaxed lockfile management:**

- Commit the lockfile to version control for reproducible builds
- Use range specifiers (`^`, `~`) in the manifest file for flexibility
{{#if (oneOf language "typescript")}}
- Use `npm install` or `pnpm install` in CI (allows minor/patch resolution within ranges)
{{/if}}
- The lockfile may be regenerated when ranges are updated — this is expected
- Pin exact versions only for dependencies with known compatibility issues or when deterministic builds are critical
{{/if}}

### Dependency Age Policy

{{#if (eq dependencies.maxAge "1-month")}}
No dependency should be more than **1 month** behind its latest release.

- Flag dependencies older than 1 month in CI as warnings
- Block merges to main if any dependency is more than 2 months behind its latest security-patched release
{{/if}}
{{#if (eq dependencies.maxAge "3-months")}}
No dependency should be more than **3 months** behind its latest release.

- Flag dependencies older than 3 months in CI as warnings
- Prioritize updates for dependencies with known security vulnerabilities regardless of age
{{/if}}
{{#if (eq dependencies.maxAge "6-months")}}
No dependency should be more than **6 months** behind its latest release.

- Review dependency freshness quarterly
- Prioritize updates for dependencies with known security vulnerabilities regardless of age
{{/if}}
{{#if (eq dependencies.maxAge "no-limit")}}
No strict age limit is enforced. Update dependencies based on need:

- Security patches: update immediately
- Required features or bug fixes: update as needed
- Major version bumps: evaluate and plan migration when beneficial
{{/if}}

{{#if dependencies.securityAudit}}
### Security Auditing

Run automated security audits on every CI pipeline execution:

{{#if (oneOf language "typescript")}}
**npm/pnpm audit:**
```bash
# Run security audit
npm audit --audit-level=moderate

# In CI, fail the build on high/critical vulnerabilities
npm audit --audit-level=high
```

- Run `npm audit` (or `pnpm audit`) as a CI step on every PR and merge to main
- **Critical** and **High** severity vulnerabilities must block the build
- **Moderate** vulnerabilities should generate a warning and be triaged within 1 week
- **Low** severity vulnerabilities should be tracked and resolved in the next dependency update cycle
{{/if}}

{{#if (eq language "python")}}
**pip-audit / Safety:**
```bash
# Using pip-audit
pip-audit --strict --desc

# Using Safety
safety check --full-report
```

- Run `pip-audit` or `safety check` in CI on every PR
- Fail the build on any known vulnerability with a CVSS score >= 7.0
- Review and triage moderate vulnerabilities within 1 week
{{/if}}

{{#if (eq language "go")}}
**govulncheck:**
```bash
govulncheck ./...
```

- Run `govulncheck` in CI to check for known vulnerabilities in dependencies
- Fail the build if any vulnerability affects code paths actually used by the application
{{/if}}

{{#if (eq language "rust")}}
**cargo-audit:**
```bash
cargo audit
```

- Run `cargo audit` in CI on every PR
- Fail the build on any advisory with a CVSS score >= 7.0
- Subscribe to RustSec advisories for early warning
{{/if}}

{{#if (oneOf language "java" "kotlin")}}
**OWASP Dependency-Check / Snyk:**
- Integrate OWASP Dependency-Check plugin in the Gradle/Maven build
- Fail the build if any dependency has a CVE with CVSS >= 7.0
- Run dependency analysis as part of the CI pipeline
{{/if}}

{{#if (eq language "csharp")}}
**dotnet audit / Snyk:**
```bash
dotnet list package --vulnerable --include-transitive
```

- Run vulnerability scanning in CI using `dotnet list package --vulnerable`
- Fail the build on critical and high severity vulnerabilities
- Use NuGet audit features for transitive dependency scanning
{{/if}}

**Vulnerability response process:**
1. **Critical/High (CVSS >= 7.0)**: Patch or update within **48 hours**. If no patch is available, implement a workaround or disable the affected feature.
2. **Medium (CVSS 4.0-6.9)**: Triage within **1 week**. Schedule update in the next sprint or release cycle.
3. **Low (CVSS < 4.0)**: Track and resolve in the next routine dependency update.
4. For vulnerabilities with no available fix, document the risk assessment, mitigation measures, and monitoring plan.

{{#if (oneOf domain "fintech" "health" "government")}}
**Compliance requirements:**
- Maintain a Software Bill of Materials (SBOM) for all production deployments
- Document all known vulnerabilities and their remediation status for audit purposes
- Retain vulnerability scan reports for the compliance-required retention period
{{/if}}
{{/if}}

### Adding New Dependencies

Before adding a new dependency, evaluate it against these criteria:

**Evaluation checklist:**
- [ ] **Need**: Is this dependency necessary, or can the functionality be implemented with reasonable effort?
- [ ] **Maintenance**: Is the package actively maintained? (check last release date, open issues, bus factor)
- [ ] **Size**: What is the impact on bundle size (frontend) or build time (backend)?
- [ ] **License**: Is the license compatible with this project? ({{#if isOpenSource}}Must be compatible with the project's open-source license{{else}}Must allow commercial use{{/if}})
- [ ] **Security**: Does it have a clean security track record? Check for past advisories.
- [ ] **Popularity**: Is it widely adopted? (download counts, GitHub stars as a weak signal, usage by other reputable projects as a strong signal)
- [ ] **Alternatives**: Have lighter or more focused alternatives been considered?
{{#if isEnterprise}}
- [ ] **Support**: Does the maintainer or vendor offer support for enterprise use cases?
{{/if}}

**Prohibited patterns:**
- Never install packages from untrusted registries or directly from Git URLs without pinning a specific commit
- Never use packages that require postinstall scripts that execute arbitrary code unless explicitly vetted
- Avoid packages with excessive transitive dependency trees (hundreds of nested dependencies for simple functionality)
{{#if (oneOf language "typescript")}}
- Prefer packages with TypeScript type definitions (built-in or `@types/*`)
- Avoid packages that have not been updated in over 2 years unless they are feature-complete and stable
{{/if}}

{{#if (or isSolo (eq teamSize "small"))}}
**For small teams:** prefer well-known, battle-tested packages over niche alternatives. The maintenance burden of understanding and debugging obscure dependencies falls on fewer people.
{{/if}}
{{#if isLargeTeam}}
**For large teams:** document the rationale for every new dependency in the PR description. Designate dependency approvers who review all new package additions.
{{/if}}

{{else}}
### Dependency Management Defaults

- Commit lockfiles to version control for reproducible builds
- Run security audits (`npm audit`, `pip-audit`, `cargo audit`, etc.) in CI
- Review changelogs before applying major version updates
- Evaluate new dependencies for maintenance health, license compatibility, and security
- Update dependencies regularly — do not let them fall more than 6 months behind
- Pin exact versions for production dependencies
- Never install packages from untrusted sources or unvetted registries
{{/if}}
