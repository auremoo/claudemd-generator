import * as p from "@clack/prompts";
import type { ModuleId, ModuleOptions, ProjectType } from "@claudemd-gen/core";

const INDUSTRIAL_PROJECT_TYPES: ProjectType[] = [
  "scada-hmi",
  "plc-program",
  "industrial-gateway",
];

export async function promptModuleOptions(
  modules: ModuleId[],
  projectType?: ProjectType,
): Promise<ModuleOptions> {
  const options: ModuleOptions = {};
  const industrial =
    !!projectType && INDUSTRIAL_PROJECT_TYPES.includes(projectType);

  for (const moduleId of modules) {
    const promptFn = industrial
      ? (INDUSTRIAL_MODULE_OPTION_PROMPTS[moduleId] ??
        MODULE_OPTION_PROMPTS[moduleId])
      : MODULE_OPTION_PROMPTS[moduleId];
    if (promptFn) {
      p.log.info(`Configuring: ${moduleId}`);
      const result = await promptFn();
      if (result) {
        (options as Record<string, unknown>)[moduleId] = result;
      }
    }
  }

  return options;
}

type PromptFn = () => Promise<Record<string, unknown> | null>;

const MODULE_OPTION_PROMPTS: Partial<Record<ModuleId, PromptFn>> = {
  git: async () => {
    const result = await p.group({
      branchingStrategy: () =>
        p.select({
          message: "Branching strategy?",
          initialValue: "github-flow",
          options: [
            { value: "github-flow", label: "GitHub Flow", hint: "Simple, branch + PR" },
            { value: "gitflow", label: "GitFlow", hint: "develop/release/hotfix branches" },
            { value: "trunk", label: "Trunk-Based", hint: "Short-lived branches, feature flags" },
          ],
        }),
      commitConvention: () =>
        p.select({
          message: "Commit convention?",
          initialValue: "conventional",
          options: [
            { value: "conventional", label: "Conventional Commits" },
            { value: "angular", label: "Angular Convention" },
            { value: "gitmoji", label: "Gitmoji" },
            { value: "custom", label: "Custom" },
          ],
        }),
      prTemplate: () =>
        p.confirm({
          message: "Include PR guidelines?",
          initialValue: true,
        }),
    });
    return result as Record<string, unknown>;
  },

  testing: async () => {
    const result = await p.group({
      framework: () =>
        p.select({
          message: "Test framework?",
          initialValue: "vitest",
          options: [
            { value: "vitest", label: "Vitest" },
            { value: "jest", label: "Jest" },
            { value: "pytest", label: "pytest" },
            { value: "xunit", label: "xUnit (.NET)" },
            { value: "junit", label: "JUnit" },
            { value: "go-test", label: "Go test" },
            { value: "cargo-test", label: "Cargo test" },
          ],
        }),
      coverageThreshold: () =>
        p.select({
          message: "Code coverage threshold?",
          initialValue: "80",
          options: [
            { value: "60", label: "60%", hint: "Minimum" },
            { value: "70", label: "70%", hint: "Moderate" },
            { value: "80", label: "80%", hint: "Recommended" },
            { value: "90", label: "90%", hint: "Strict" },
          ],
        }),
      e2eFramework: () =>
        p.select({
          message: "E2E testing framework?",
          initialValue: "none",
          options: [
            { value: "none", label: "None" },
            { value: "playwright", label: "Playwright" },
            { value: "cypress", label: "Cypress" },
            { value: "selenium", label: "Selenium" },
          ],
        }),
      strategy: () =>
        p.select({
          message: "Testing strategy?",
          initialValue: "unit-first",
          options: [
            { value: "unit-first", label: "Unit First" },
            { value: "integration-first", label: "Integration First" },
            { value: "tdd", label: "Test-Driven Development" },
            { value: "bdd", label: "Behavior-Driven Development" },
          ],
        }),
    });
    return {
      ...result,
      coverageThreshold: parseInt(result.coverageThreshold as string, 10),
    } as Record<string, unknown>;
  },

  security: async () => {
    const result = await p.group({
      owaspLevel: () =>
        p.select({
          message: "OWASP security level?",
          initialValue: "standard",
          options: [
            { value: "basic", label: "Basic", hint: "Essential security" },
            { value: "standard", label: "Standard", hint: "Recommended" },
            { value: "strict", label: "Strict", hint: "Maximum security" },
          ],
        }),
      secretsManagement: () =>
        p.select({
          message: "Secrets management?",
          initialValue: "env-files",
          options: [
            { value: "env-files", label: ".env files" },
            { value: "vault", label: "HashiCorp Vault" },
            { value: "cloud-secrets", label: "Cloud Secrets Manager" },
            { value: "none", label: "None" },
          ],
        }),
      authPattern: () =>
        p.select({
          message: "Authentication pattern?",
          initialValue: "none",
          options: [
            { value: "none", label: "None" },
            { value: "jwt", label: "JWT" },
            { value: "session", label: "Session-based" },
            { value: "oauth2", label: "OAuth 2.0" },
            { value: "api-key", label: "API Key" },
          ],
        }),
    });
    return result as Record<string, unknown>;
  },

  "code-style": async () => {
    const result = await p.group({
      linter: () =>
        p.select({
          message: "Linter?",
          initialValue: "eslint",
          options: [
            { value: "eslint", label: "ESLint" },
            { value: "biome", label: "Biome" },
            { value: "ruff", label: "Ruff (Python)" },
            { value: "clippy", label: "Clippy (Rust)" },
            { value: "golangci-lint", label: "golangci-lint (Go)" },
            { value: "checkstyle", label: "Checkstyle (Java)" },
            { value: "none", label: "None" },
          ],
        }),
      formatter: () =>
        p.select({
          message: "Formatter?",
          initialValue: "prettier",
          options: [
            { value: "prettier", label: "Prettier" },
            { value: "biome", label: "Biome" },
            { value: "black", label: "Black (Python)" },
            { value: "rustfmt", label: "rustfmt" },
            { value: "gofmt", label: "gofmt" },
            { value: "none", label: "None" },
          ],
        }),
      namingConvention: () =>
        p.select({
          message: "Naming convention?",
          initialValue: "camelCase",
          options: [
            { value: "camelCase", label: "camelCase" },
            { value: "snake_case", label: "snake_case" },
            { value: "PascalCase", label: "PascalCase" },
            { value: "kebab-case", label: "kebab-case" },
          ],
        }),
      architecturePattern: () =>
        p.select({
          message: "Architecture pattern?",
          initialValue: "none",
          options: [
            { value: "none", label: "None" },
            { value: "clean-architecture", label: "Clean Architecture" },
            { value: "hexagonal", label: "Hexagonal / Ports & Adapters" },
            { value: "mvc", label: "MVC" },
            { value: "mvvm", label: "MVVM" },
            { value: "feature-based", label: "Feature-Based" },
          ],
        }),
    });
    return result as Record<string, unknown>;
  },

  "ci-cd": async () => {
    const result = await p.group({
      platform: () =>
        p.select({
          message: "CI/CD platform?",
          initialValue: "github-actions",
          options: [
            { value: "github-actions", label: "GitHub Actions" },
            { value: "azure-devops", label: "Azure DevOps" },
            { value: "gitlab-ci", label: "GitLab CI" },
            { value: "jenkins", label: "Jenkins" },
            { value: "circleci", label: "CircleCI" },
          ],
        }),
      deployTarget: () =>
        p.select({
          message: "Deploy target?",
          initialValue: "none",
          options: [
            { value: "none", label: "None" },
            { value: "vercel", label: "Vercel" },
            { value: "azure", label: "Azure" },
            { value: "aws", label: "AWS" },
            { value: "gcp", label: "Google Cloud" },
            { value: "docker-registry", label: "Docker Registry" },
            { value: "npm", label: "npm Registry" },
          ],
        }),
    });
    return {
      ...result,
      environments: ["development", "staging", "production"],
    } as Record<string, unknown>;
  },

  "api-design": async () => {
    const result = await p.group({
      style: () =>
        p.select({
          message: "API style?",
          initialValue: "rest",
          options: [
            { value: "rest", label: "REST" },
            { value: "graphql", label: "GraphQL" },
            { value: "grpc", label: "gRPC" },
            { value: "trpc", label: "tRPC" },
          ],
        }),
      versioning: () =>
        p.select({
          message: "API versioning?",
          initialValue: "url-path",
          options: [
            { value: "url-path", label: "URL path (/v1/...)" },
            { value: "header", label: "Header (Accept-Version)" },
            { value: "query-param", label: "Query param (?v=1)" },
            { value: "none", label: "None" },
          ],
        }),
      errorFormat: () =>
        p.select({
          message: "Error response format?",
          initialValue: "rfc7807",
          options: [
            { value: "rfc7807", label: "RFC 7807 (Problem Details)" },
            { value: "custom-json", label: "Custom JSON" },
            { value: "graphql-errors", label: "GraphQL Errors" },
          ],
        }),
    });
    return {
      ...result,
      documentation: "openapi",
    } as Record<string, unknown>;
  },

  database: async () => {
    const result = await p.group({
      orm: () =>
        p.select({
          message: "ORM / Query builder?",
          initialValue: "none",
          options: [
            { value: "none", label: "None / Raw SQL" },
            { value: "drizzle", label: "Drizzle ORM" },
            { value: "prisma", label: "Prisma" },
            { value: "typeorm", label: "TypeORM" },
            { value: "sequelize", label: "Sequelize" },
            { value: "entity-framework", label: "Entity Framework" },
            { value: "sqlalchemy", label: "SQLAlchemy" },
            { value: "gorm", label: "GORM (Go)" },
            { value: "diesel", label: "Diesel (Rust)" },
          ],
        }),
      migrationStrategy: () =>
        p.select({
          message: "Migration strategy?",
          initialValue: "code-first",
          options: [
            { value: "code-first", label: "Code-First" },
            { value: "db-first", label: "Database-First" },
            { value: "manual", label: "Manual SQL migrations" },
          ],
        }),
      namingConvention: () =>
        p.select({
          message: "Database naming convention?",
          initialValue: "snake_case",
          options: [
            { value: "snake_case", label: "snake_case" },
            { value: "camelCase", label: "camelCase" },
            { value: "PascalCase", label: "PascalCase" },
          ],
        }),
    });
    return result as Record<string, unknown>;
  },

  logging: async () => {
    const result = await p.group({
      level: () =>
        p.select({
          message: "Logging style?",
          initialValue: "structured",
          options: [
            { value: "structured", label: "Structured (key-value)" },
            { value: "json", label: "JSON" },
            { value: "simple", label: "Simple text" },
          ],
        }),
      framework: () =>
        p.select({
          message: "Logging framework?",
          initialValue: "none",
          options: [
            { value: "none", label: "Default / None" },
            { value: "pino", label: "Pino (Node.js)" },
            { value: "winston", label: "Winston (Node.js)" },
            { value: "serilog", label: "Serilog (.NET)" },
            { value: "log4j", label: "Log4j (Java)" },
            { value: "slog", label: "slog (Go)" },
            { value: "tracing", label: "tracing (Rust)" },
          ],
        }),
      auditTrail: () =>
        p.confirm({
          message: "Include audit trail requirements?",
          initialValue: false,
        }),
      piiRedaction: () =>
        p.confirm({
          message: "Include PII redaction rules?",
          initialValue: false,
        }),
    });
    return result as Record<string, unknown>;
  },

  performance: async () => {
    const result = await p.group({
      caching: () =>
        p.select({
          message: "Caching strategy?",
          initialValue: "none",
          options: [
            { value: "none", label: "None" },
            { value: "redis", label: "Redis" },
            { value: "in-memory", label: "In-Memory" },
            { value: "cdn", label: "CDN" },
          ],
        }),
      pagination: () =>
        p.select({
          message: "Pagination style?",
          initialValue: "offset",
          options: [
            { value: "offset", label: "Offset (LIMIT/OFFSET)" },
            { value: "cursor", label: "Cursor-based" },
            { value: "keyset", label: "Keyset" },
            { value: "none", label: "None" },
          ],
        }),
      bundleOptimization: () =>
        p.confirm({
          message: "Include bundle optimization rules?",
          initialValue: false,
        }),
      lazyLoading: () =>
        p.confirm({
          message: "Include lazy loading patterns?",
          initialValue: false,
        }),
    });
    return result as Record<string, unknown>;
  },

  documentation: async () => {
    const result = await p.group({
      docStyle: () =>
        p.select({
          message: "Documentation comment style?",
          initialValue: "tsdoc",
          options: [
            { value: "tsdoc", label: "TSDoc" },
            { value: "jsdoc", label: "JSDoc" },
            { value: "xmldoc", label: "XML Doc (.NET)" },
            { value: "docstring", label: "Docstrings (Python)" },
            { value: "rustdoc", label: "Rustdoc" },
            { value: "godoc", label: "GoDoc" },
          ],
        }),
      adr: () =>
        p.confirm({
          message: "Use Architecture Decision Records (ADR)?",
          initialValue: false,
        }),
      changelog: () =>
        p.confirm({
          message: "Maintain a CHANGELOG?",
          initialValue: true,
        }),
      apiDocs: () =>
        p.confirm({
          message: "Generate API documentation?",
          initialValue: false,
        }),
    });
    return result as Record<string, unknown>;
  },

  accessibility: async () => {
    const result = await p.group({
      wcagLevel: () =>
        p.select({
          message: "WCAG compliance level?",
          initialValue: "AA",
          options: [
            { value: "A", label: "Level A", hint: "Minimum" },
            { value: "AA", label: "Level AA", hint: "Recommended" },
            { value: "AAA", label: "Level AAA", hint: "Maximum" },
          ],
        }),
      screenReader: () =>
        p.confirm({ message: "Include screen reader guidelines?", initialValue: true }),
      keyboardNav: () =>
        p.confirm({ message: "Include keyboard navigation rules?", initialValue: true }),
      colorContrast: () =>
        p.confirm({ message: "Include color contrast requirements?", initialValue: true }),
    });
    return result as Record<string, unknown>;
  },

  i18n: async () => {
    const result = await p.group({
      framework: () =>
        p.select({
          message: "i18n framework?",
          initialValue: "none",
          options: [
            { value: "none", label: "None" },
            { value: "next-intl", label: "next-intl" },
            { value: "react-i18next", label: "react-i18next" },
            { value: "vue-i18n", label: "vue-i18n" },
            { value: "gettext", label: "gettext" },
            { value: "fluent", label: "Fluent" },
          ],
        }),
      defaultLocale: () =>
        p.text({ message: "Default locale?", initialValue: "en", placeholder: "en" }),
      rtlSupport: () =>
        p.confirm({ message: "RTL language support?", initialValue: false }),
      translationWorkflow: () =>
        p.select({
          message: "Translation workflow?",
          initialValue: "manual",
          options: [
            { value: "manual", label: "Manual" },
            { value: "crowdin", label: "Crowdin" },
            { value: "lokalise", label: "Lokalise" },
            { value: "none", label: "None" },
          ],
        }),
    });
    return result as Record<string, unknown>;
  },

  "error-handling": async () => {
    const result = await p.group({
      pattern: () =>
        p.select({
          message: "Error handling pattern?",
          initialValue: "exceptions",
          options: [
            { value: "exceptions", label: "Exceptions / Try-Catch" },
            { value: "result-type", label: "Result Type (Rust/Go style)" },
            { value: "error-codes", label: "Error Codes" },
            { value: "hybrid", label: "Hybrid" },
          ],
        }),
      businessCodes: () =>
        p.confirm({ message: "Use business error codes?", initialValue: false }),
      retryPolicy: () =>
        p.confirm({ message: "Include retry policies?", initialValue: false }),
      errorBoundaries: () =>
        p.confirm({ message: "Include error boundaries (React)?", initialValue: false }),
    });
    return result as Record<string, unknown>;
  },

  dependencies: async () => {
    const result = await p.group({
      updatePolicy: () =>
        p.select({
          message: "Dependency update policy?",
          initialValue: "manual",
          options: [
            { value: "dependabot", label: "Dependabot" },
            { value: "renovate", label: "Renovate" },
            { value: "manual", label: "Manual" },
          ],
        }),
      securityAudit: () =>
        p.confirm({ message: "Run security audits?", initialValue: true }),
      lockfileStrategy: () =>
        p.select({
          message: "Lockfile strategy?",
          initialValue: "strict",
          options: [
            { value: "strict", label: "Strict", hint: "Always commit lockfile" },
            { value: "relaxed", label: "Relaxed" },
          ],
        }),
      maxAge: () =>
        p.select({
          message: "Max dependency age before update?",
          initialValue: "3-months",
          options: [
            { value: "1-month", label: "1 month" },
            { value: "3-months", label: "3 months" },
            { value: "6-months", label: "6 months" },
            { value: "no-limit", label: "No limit" },
          ],
        }),
    });
    return result as Record<string, unknown>;
  },

  industrial: async () => {
    const result = await p.group({
      scadaPlatform: () =>
        p.select({
          message: "SCADA / HMI platform?",
          initialValue: "none",
          options: [
            { value: "none", label: "None / Custom" },
            { value: "winccoa", label: "WinCC OA (Siemens/ETM)", hint: "CTRL scripting, managers" },
            { value: "ignition", label: "Ignition (Inductive Automation)", hint: "Jython, perspective" },
            { value: "aveva-system-platform", label: "AVEVA System Platform", hint: "InTouch, ArchestrA" },
            { value: "factorytalk", label: "FactoryTalk View (Rockwell)", hint: "SE/ME" },
            { value: "citect", label: "Citect SCADA (Schneider)", hint: "CiCode" },
            { value: "zenon", label: "zenon (COPA-DATA)", hint: "VSTA, straton" },
            { value: "custom", label: "Custom SCADA/HMI" },
          ],
        }),
      plcPlatform: () =>
        p.select({
          message: "PLC / automation platform?",
          initialValue: "none",
          options: [
            { value: "none", label: "None" },
            { value: "siemens-s7", label: "Siemens S7 (TIA Portal)", hint: "S7-1200/1500, SCL, LAD" },
            { value: "schneider-unity", label: "Schneider Unity Pro / EcoStruxure", hint: "M340, M580" },
            { value: "rockwell-studio5000", label: "Rockwell Studio 5000", hint: "ControlLogix, CompactLogix" },
            { value: "codesys", label: "CODESYS", hint: "IEC 61131-3, multi-vendor" },
            { value: "beckhoff-twincat", label: "Beckhoff TwinCAT", hint: "EtherCAT, .NET integration" },
          ],
        }),
      protocol: () =>
        p.select({
          message: "Primary communication protocol?",
          initialValue: "opcua",
          options: [
            { value: "opcua", label: "OPC UA", hint: "IEC 62541, platform independent" },
            { value: "modbus", label: "Modbus TCP/RTU", hint: "Legacy, simple registers" },
            { value: "profinet", label: "PROFINET", hint: "Siemens, real-time Ethernet" },
            { value: "ethernetip", label: "EtherNet/IP", hint: "Rockwell, CIP protocol" },
            { value: "bacnet", label: "BACnet", hint: "Building automation" },
            { value: "mqtt", label: "MQTT / Sparkplug B", hint: "IoT/IIoT, broker-based" },
            { value: "s7comm", label: "S7comm / S7comm+", hint: "Siemens proprietary" },
            { value: "custom", label: "Custom / Proprietary" },
          ],
        }),
      safetyLevel: () =>
        p.select({
          message: "Functional safety level (IEC 61508)?",
          initialValue: "none",
          options: [
            { value: "none", label: "None", hint: "No safety requirements" },
            { value: "sil1", label: "SIL 1", hint: "Low risk reduction" },
            { value: "sil2", label: "SIL 2", hint: "Medium risk reduction" },
            { value: "sil3", label: "SIL 3", hint: "High risk reduction" },
            { value: "sil4", label: "SIL 4", hint: "Maximum risk reduction" },
          ],
        }),
      securityStandard: () =>
        p.select({
          message: "OT cybersecurity standard?",
          initialValue: "iec62443",
          options: [
            { value: "iec62443", label: "IEC 62443", hint: "Industrial automation security" },
            { value: "nist-csf", label: "NIST CSF", hint: "Cybersecurity framework" },
            { value: "nerc-cip", label: "NERC CIP", hint: "Critical infrastructure (energy)" },
            { value: "none", label: "None" },
          ],
        }),
      redundancy: () =>
        p.select({
          message: "Redundancy architecture?",
          initialValue: "none",
          options: [
            { value: "none", label: "None" },
            { value: "active-standby", label: "Active-Standby", hint: "Hot standby failover" },
            { value: "active-active", label: "Active-Active", hint: "Load-balanced pair" },
            { value: "ring", label: "Ring Redundancy", hint: "Network ring topology" },
          ],
        }),
      historian: () =>
        p.confirm({
          message: "Include historian / time-series data requirements?",
          initialValue: true,
        }),
      alarmManagement: () =>
        p.confirm({
          message: "Include alarm management guidelines (ISA-18.2 / IEC 62682)?",
          initialValue: true,
        }),
      edgeComputing: () =>
        p.confirm({
          message: "Include edge computing / fog computing patterns?",
          initialValue: false,
        }),
      mesIntegration: () =>
        p.confirm({
          message: "Include MES / ERP integration patterns (ISA-95)?",
          initialValue: false,
        }),
    });
    return result as Record<string, unknown>;
  },
};

// --- Industrial overrides for common modules ---
const INDUSTRIAL_MODULE_OPTION_PROMPTS: Partial<Record<ModuleId, PromptFn>> = {
  testing: async () => {
    const result = await p.group({
      framework: () =>
        p.select({
          message: "Test approach?",
          initialValue: "simulation",
          options: [
            { value: "simulation", label: "Simulation", hint: "SCADA/HMI simulation testing" },
            { value: "hil-sil", label: "HIL / SIL", hint: "Hardware/Software in the Loop" },
            { value: "fat-sat", label: "FAT / SAT", hint: "Factory/Site Acceptance Testing" },
            { value: "pytest", label: "pytest" },
            { value: "xunit", label: "xUnit (.NET)" },
            { value: "junit", label: "JUnit" },
            { value: "vitest", label: "Vitest" },
          ],
        }),
      coverageThreshold: () =>
        p.select({
          message: "Code coverage threshold?",
          initialValue: "70",
          options: [
            { value: "50", label: "50%", hint: "Minimum" },
            { value: "60", label: "60%" },
            { value: "70", label: "70%", hint: "Recommended for OT" },
            { value: "80", label: "80%", hint: "Strict" },
          ],
        }),
      e2eFramework: () =>
        p.select({
          message: "System validation?",
          initialValue: "simulation",
          options: [
            { value: "simulation", label: "Simulation", hint: "Process simulation" },
            { value: "selenium", label: "Selenium" },
            { value: "none", label: "None" },
          ],
        }),
      strategy: () =>
        p.select({
          message: "Testing strategy?",
          initialValue: "fat-first",
          options: [
            { value: "fat-first", label: "FAT First", hint: "Factory Acceptance Testing first" },
            { value: "simulation-first", label: "Simulation First" },
            { value: "integration-first", label: "Integration First" },
            { value: "tdd", label: "TDD" },
          ],
        }),
    });
    return {
      ...result,
      coverageThreshold: parseInt(result.coverageThreshold as string, 10),
    } as Record<string, unknown>;
  },

  security: async () => {
    const result = await p.group({
      owaspLevel: () =>
        p.select({
          message: "Security level?",
          initialValue: "standard",
          options: [
            { value: "basic", label: "Basic" },
            { value: "standard", label: "Standard", hint: "Recommended" },
            { value: "strict", label: "Strict" },
          ],
        }),
      secretsManagement: () =>
        p.select({
          message: "Secrets / certificates management?",
          initialValue: "certificate-store",
          options: [
            { value: "certificate-store", label: "Certificate Store", hint: "OT certificate management" },
            { value: "vault", label: "HashiCorp Vault" },
            { value: "env-files", label: ".env files" },
            { value: "none", label: "None" },
          ],
        }),
      authPattern: () =>
        p.select({
          message: "Authentication pattern?",
          initialValue: "role-based",
          options: [
            { value: "role-based", label: "Role-Based", hint: "IEC 62443 roles" },
            { value: "certificate", label: "Certificate Auth", hint: "X.509" },
            { value: "opcua-security", label: "OPC UA Security", hint: "Policies & endpoints" },
            { value: "jwt", label: "JWT" },
            { value: "api-key", label: "API Key" },
            { value: "none", label: "None" },
          ],
        }),
    });
    return result as Record<string, unknown>;
  },

  "code-style": async () => {
    const result = await p.group({
      linter: () =>
        p.select({
          message: "Linter / static analysis?",
          initialValue: "none",
          options: [
            { value: "plcopen", label: "PLCopen", hint: "IEC 61131-3 coding rules" },
            { value: "cppcheck", label: "cppcheck", hint: "C/C++ static analysis" },
            { value: "winccoa-checker", label: "WinCC OA Checker", hint: "CTRL script analysis" },
            { value: "eslint", label: "ESLint" },
            { value: "ruff", label: "Ruff (Python)" },
            { value: "none", label: "None" },
          ],
        }),
      formatter: () =>
        p.select({
          message: "Formatter?",
          initialValue: "none",
          options: [
            { value: "clang-format", label: "clang-format", hint: "C/C++" },
            { value: "prettier", label: "Prettier" },
            { value: "black", label: "Black (Python)" },
            { value: "none", label: "None" },
          ],
        }),
      namingConvention: () =>
        p.select({
          message: "Naming convention?",
          initialValue: "PascalCase",
          options: [
            { value: "PascalCase", label: "PascalCase", hint: "Common in SCADA/PLC" },
            { value: "camelCase", label: "camelCase" },
            { value: "snake_case", label: "snake_case" },
            { value: "Hungarian", label: "Hungarian", hint: "Classic C/WinCC" },
            { value: "kebab-case", label: "kebab-case" },
          ],
        }),
      architecturePattern: () =>
        p.select({
          message: "Architecture pattern?",
          initialValue: "none",
          options: [
            { value: "isa-88", label: "ISA-88", hint: "Batch control model" },
            { value: "isa-95", label: "ISA-95", hint: "Enterprise-control integration" },
            { value: "iec61131", label: "IEC 61131-3", hint: "PLC programming model" },
            { value: "clean-architecture", label: "Clean Architecture" },
            { value: "mvvm", label: "MVVM" },
            { value: "none", label: "None" },
          ],
        }),
    });
    return result as Record<string, unknown>;
  },

  "ci-cd": async () => {
    const result = await p.group({
      platform: () =>
        p.select({
          message: "CI/CD platform?",
          initialValue: "jenkins",
          options: [
            { value: "jenkins", label: "Jenkins", hint: "Common in OT environments" },
            { value: "azure-devops", label: "Azure DevOps" },
            { value: "gitlab-ci", label: "GitLab CI" },
            { value: "github-actions", label: "GitHub Actions" },
          ],
        }),
      deployTarget: () =>
        p.select({
          message: "Deploy target?",
          initialValue: "scada-server",
          options: [
            { value: "scada-server", label: "SCADA Server", hint: "WinCC OA, Ignition, etc." },
            { value: "plc-download", label: "PLC Download", hint: "TIA Portal, Studio 5000, etc." },
            { value: "hmi-runtime", label: "HMI Runtime", hint: "Panel/PC HMI deployment" },
            { value: "docker-registry", label: "Docker Registry" },
            { value: "azure", label: "Azure" },
            { value: "none", label: "None" },
          ],
        }),
    });
    return {
      ...result,
      environments: ["development", "test", "staging", "production"],
    } as Record<string, unknown>;
  },

  "api-design": async () => {
    const result = await p.group({
      style: () =>
        p.select({
          message: "Interface style?",
          initialValue: "opcua",
          options: [
            { value: "opcua", label: "OPC UA", hint: "IEC 62541" },
            { value: "mqtt", label: "MQTT / Sparkplug B", hint: "IIoT broker" },
            { value: "rest", label: "REST" },
            { value: "grpc", label: "gRPC" },
          ],
        }),
      versioning: () =>
        p.select({
          message: "Interface versioning?",
          initialValue: "none",
          options: [
            { value: "none", label: "None" },
            { value: "url-path", label: "URL path" },
            { value: "header", label: "Header" },
          ],
        }),
      errorFormat: () =>
        p.select({
          message: "Error response format?",
          initialValue: "custom-json",
          options: [
            { value: "custom-json", label: "Custom JSON" },
            { value: "rfc7807", label: "RFC 7807 (Problem Details)" },
          ],
        }),
    });
    return {
      ...result,
      documentation: "opcua-nodeset",
    } as Record<string, unknown>;
  },

  logging: async () => {
    const result = await p.group({
      level: () =>
        p.select({
          message: "Logging style?",
          initialValue: "structured",
          options: [
            { value: "structured", label: "Structured (key-value)" },
            { value: "json", label: "JSON" },
            { value: "simple", label: "Simple text" },
          ],
        }),
      framework: () =>
        p.select({
          message: "Logging framework?",
          initialValue: "winccoa-log",
          options: [
            { value: "winccoa-log", label: "WinCC OA Log", hint: "CTRL ErrClass/ErrPriority" },
            { value: "syslog", label: "Syslog", hint: "System logging" },
            { value: "historian", label: "Historian", hint: "Time-series log storage" },
            { value: "serilog", label: "Serilog (.NET)" },
            { value: "pino", label: "Pino (Node.js)" },
            { value: "none", label: "None" },
          ],
        }),
      auditTrail: () =>
        p.confirm({
          message: "Include audit trail requirements (21 CFR Part 11)?",
          initialValue: true,
        }),
      piiRedaction: () =>
        p.confirm({
          message: "Include PII redaction rules?",
          initialValue: false,
        }),
    });
    return result as Record<string, unknown>;
  },

  documentation: async () => {
    const result = await p.group({
      docStyle: () =>
        p.select({
          message: "Documentation comment style?",
          initialValue: "doxygen",
          options: [
            { value: "doxygen", label: "Doxygen", hint: "C/C++, CTRL" },
            { value: "plcdoc", label: "PLCdoc", hint: "IEC 61131-3" },
            { value: "xmldoc", label: "XML Doc (.NET)" },
            { value: "jsdoc", label: "JSDoc" },
            { value: "docstring", label: "Docstrings (Python)" },
          ],
        }),
      adr: () =>
        p.confirm({
          message: "Use Architecture Decision Records (ADR)?",
          initialValue: false,
        }),
      changelog: () =>
        p.confirm({
          message: "Maintain a CHANGELOG?",
          initialValue: true,
        }),
      apiDocs: () =>
        p.confirm({
          message: "Generate interface documentation?",
          initialValue: true,
        }),
    });
    return result as Record<string, unknown>;
  },

  database: async () => {
    const result = await p.group({
      orm: () =>
        p.select({
          message: "Data access layer?",
          initialValue: "none",
          options: [
            { value: "none", label: "None / Direct queries" },
            { value: "entity-framework", label: "Entity Framework" },
            { value: "sqlalchemy", label: "SQLAlchemy" },
          ],
        }),
      migrationStrategy: () =>
        p.select({
          message: "Migration strategy?",
          initialValue: "manual",
          options: [
            { value: "manual", label: "Manual SQL", hint: "Common in OT" },
            { value: "code-first", label: "Code-First" },
            { value: "db-first", label: "Database-First" },
          ],
        }),
      namingConvention: () =>
        p.select({
          message: "Database naming convention?",
          initialValue: "snake_case",
          options: [
            { value: "snake_case", label: "snake_case" },
            { value: "PascalCase", label: "PascalCase" },
            { value: "camelCase", label: "camelCase" },
          ],
        }),
    });
    return result as Record<string, unknown>;
  },
};
