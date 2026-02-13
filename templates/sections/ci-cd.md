---
id: ci-cd
name: CI/CD Pipeline
category: operations
order: 30
requires: []
compatibleWith: all
version: "1.0.0"
variables:
  - name: platform
    type: enum
    enumValues: ["github-actions", "azure-devops", "gitlab-ci", "jenkins", "circleci"]
    default: "github-actions"
    description: "CI/CD platform"
  - name: deployTarget
    type: string
    default: ""
    description: "Deployment target (e.g., aws, vercel, gcp, azure, k8s)"
  - name: environments
    type: string
    default: "staging,production"
    description: "Comma-separated list of deployment environments"
---

## CI/CD Pipeline

{{#if ciCd}}
### Platform Configuration

{{#if (eq ciCd.platform "github-actions")}}
**Platform: GitHub Actions**

- Workflow files live in `.github/workflows/`
- Use separate workflow files for distinct concerns: `ci.yml`, `deploy.yml`, `release.yml`
- Pin third-party actions to a full SHA, not a tag: `uses: actions/checkout@<sha>`
- Use `concurrency` groups to cancel redundant runs on the same branch
- Cache dependencies aggressively (`actions/cache` or built-in framework caching)
- Use `GITHUB_TOKEN` for repo operations; store secrets in GitHub Secrets, never in code
- Set `permissions` at the workflow or job level to follow least-privilege

```yaml
name: CI
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

concurrency:
  group: ci-${{"{{"}} github.ref {{"}}"}}
  cancel-in-progress: true

permissions:
  contents: read

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@<sha>
      - name: Setup
        # ... language-specific setup
      - name: Install dependencies
        # ...
      - name: Lint
        # ...
      - name: Test
        # ...
      - name: Build
        # ...
```

{{#if isOpenSource}}
- Use `pull_request_target` cautiously — it runs with write permissions on fork PRs
- Require status checks to pass before merge; protect the `main` branch
{{/if}}
{{/if}}

{{#if (eq ciCd.platform "azure-devops")}}
**Platform: Azure DevOps Pipelines**

- Pipeline definitions live in `azure-pipelines.yml` at the repository root
- Use YAML pipelines over classic UI pipelines for version control and review
- Use templates for reusable pipeline steps: `templates/` directory
- Use variable groups for environment-specific configuration
- Use service connections for external deployments (Azure, AWS, etc.)
- Use `trigger` and `pr` sections to control when pipelines run

```yaml
trigger:
  branches:
    include:
      - main

pr:
  branches:
    include:
      - main

pool:
  vmImage: 'ubuntu-latest'

stages:
  - stage: Build
    jobs:
      - job: BuildAndTest
        steps:
          - task: UseNode@1  # or appropriate setup task
            inputs:
              version: '20.x'
          - script: npm ci
            displayName: 'Install dependencies'
          - script: npm run lint
            displayName: 'Lint'
          - script: npm test
            displayName: 'Test'
          - script: npm run build
            displayName: 'Build'
```

- Use pipeline caching (`Cache@2` task) for dependency directories
- Store secrets in Azure Key Vault and reference via variable groups
- Use environments with approval gates for production deployments
{{/if}}

{{#if (eq ciCd.platform "gitlab-ci")}}
**Platform: GitLab CI/CD**

- Pipeline definition lives in `.gitlab-ci.yml` at the repository root
- Use `stages` to define the pipeline flow; jobs within the same stage run in parallel
- Use `include` for reusable CI templates from shared repositories
- Use `rules` (not `only`/`except`) for conditional job execution
- Cache dependencies with `cache:` and use `artifacts:` to pass build outputs between stages

```yaml
stages:
  - validate
  - test
  - build
  - deploy

variables:
  # Define shared variables here

lint:
  stage: validate
  script:
    - npm ci
    - npm run lint
  cache:
    key: $CI_COMMIT_REF_SLUG
    paths:
      - node_modules/

test:
  stage: test
  script:
    - npm ci
    - npm test -- --coverage
  coverage: '/Lines\s*:\s*(\d+\.?\d*)%/'
  artifacts:
    reports:
      junit: junit-report.xml
      coverage_report:
        coverage_format: cobertura
        path: coverage/cobertura-coverage.xml

build:
  stage: build
  script:
    - npm ci
    - npm run build
  artifacts:
    paths:
      - dist/
```

- Use GitLab environments for deployment tracking and review apps
- Store secrets in CI/CD variables (masked and protected)
- Use `needs:` for DAG execution to run independent jobs in parallel
{{/if}}

{{#if (eq ciCd.platform "jenkins")}}
**Platform: Jenkins**

- Pipeline definition lives in `Jenkinsfile` at the repository root (declarative pipeline)
- Use shared libraries for reusable pipeline logic across projects
- Use `agent` labels to target specific build environments
- Use `credentials()` binding for secrets — never hardcode credentials

```groovy
pipeline {
    agent any

    environment {
        CI = 'true'
    }

    stages {
        stage('Install') {
            steps {
                sh 'npm ci'
            }
        }
        stage('Lint') {
            steps {
                sh 'npm run lint'
            }
        }
        stage('Test') {
            steps {
                sh 'npm test'
            }
            post {
                always {
                    junit 'test-results/**/*.xml'
                }
            }
        }
        stage('Build') {
            steps {
                sh 'npm run build'
            }
        }
    }

    post {
        failure {
            // Notify on failure (Slack, email, etc.)
        }
    }
}
```

- Use `parallel` stages for independent tasks (lint + test + security scan)
- Use `stash`/`unstash` to pass artifacts between stages
- Pin plugin versions and keep Jenkins up to date for security
{{/if}}

{{#if (eq ciCd.platform "circleci")}}
**Platform: CircleCI**

- Pipeline definition lives in `.circleci/config.yml`
- Use orbs for common integrations (language setup, deployment targets, notifications)
- Use workspaces to persist data between jobs
- Use caching for dependency directories to speed up builds

```yaml
version: 2.1

orbs:
  node: circleci/node@5

jobs:
  build-and-test:
    executor: node/default
    steps:
      - checkout
      - node/install-packages:
          pkg-manager: npm
      - run:
          name: Lint
          command: npm run lint
      - run:
          name: Test
          command: npm test
      - run:
          name: Build
          command: npm run build
      - persist_to_workspace:
          root: .
          paths:
            - dist/

workflows:
  main:
    jobs:
      - build-and-test
      - deploy:
          requires:
            - build-and-test
          filters:
            branches:
              only: main
```

- Use contexts for environment-specific secrets and variables
- Use resource classes to right-size build machines
- Use `when` conditions for conditional step execution
{{/if}}

### Pipeline Stages

Every CI pipeline must include these stages in order:

1. **Validate** — Lint, format check, type check
2. **Test** — Unit tests, integration tests, coverage report
3. **Build** — Compile, bundle, or package the application
4. **Security** — Dependency audit, SAST scan (if security module is enabled)
{{#if (neq testing.e2eFramework "none")}}
5. **E2E** — End-to-end tests against a deployed preview environment
{{/if}}
6. **Deploy** — Deploy to the target environment (on merge to main)

**Rules:**
- Each stage must fail fast — do not continue to later stages if an earlier one fails
- All stages must pass before a PR can be merged
- Keep CI runs under 10 minutes for PR feedback; optimize with caching and parallelism
- Flaky tests must be fixed immediately or quarantined — never add retries to mask flakiness
{{#if isEnterprise}}
- Include compliance checks (license scanning, SBOM generation) in the pipeline
- Archive build artifacts with traceability metadata (commit SHA, build number, timestamp)
{{/if}}

### Environment Strategy

{{#if ciCd.environments}}
**Environments: {{ciCd.environments}}**
{{/if}}

{{#if (includes ciCd.environments "staging")}}
- **Staging**: Automatically deployed on merge to `main`; mirrors production configuration
  - Used for QA, integration testing, and stakeholder review
  - Data should be anonymized copies of production or realistic synthetic data
  - Run E2E tests and smoke tests automatically after deployment
{{/if}}

{{#if (includes ciCd.environments "production")}}
- **Production**: Deployed via manual approval or automated promotion from staging
  - Require at least one approval before production deployment
  - Use blue-green or canary deployment strategies to minimize downtime
  - Monitor error rates and performance metrics immediately after deployment
  - Have a documented rollback procedure that can be executed in under 5 minutes
{{#if isEnterprise}}
  - Require change management approval for production deployments
  - Maintain a deployment log with timestamp, deployer, commit SHA, and changelog
{{/if}}
{{/if}}

{{#if (includes ciCd.environments "preview")}}
- **Preview**: Ephemeral environments created for each pull request
  - Automatically provisioned on PR creation, torn down on PR close
  - Used for visual review, manual testing, and stakeholder feedback
  - Include the preview URL as a PR comment for easy access
{{/if}}

{{#if (includes ciCd.environments "development")}}
- **Development**: Shared development environment for integration testing
  - Automatically deployed from the `develop` or `dev` branch
  - May contain unstable features; data can be reset at any time
  - Used for early integration testing and developer experimentation
{{/if}}

### Deployment Rules

- Never deploy directly from a local machine — all deployments flow through CI/CD
- Tag releases with semantic versioning: `v<major>.<minor>.<patch>`
- Keep deployment scripts in the repository alongside the code they deploy
- Use infrastructure-as-code for all environment configuration
{{#if hasDocker}}
- Build Docker images in CI; push to a container registry with commit SHA and semantic version tags
- Never use the `latest` tag in production deployments — always pin to a specific version
{{/if}}
- Deployment secrets are injected at runtime by the CI platform — never baked into artifacts
- Monitor deployments actively for 15 minutes after release (error rates, latency, logs)

{{else}}
### CI/CD Defaults

- Every commit pushed to a PR must be validated by CI: lint, test, build
- All checks must pass before merge; no manual overrides
- Deploy to staging automatically on merge to `main`
- Deploy to production via manual promotion or automated promotion after staging verification
- Keep CI runs under 10 minutes with caching and parallelism
- Never deploy from a local machine — all deployments go through the pipeline
- Tag releases with semantic versioning
- Have a documented rollback procedure for production
{{/if}}
