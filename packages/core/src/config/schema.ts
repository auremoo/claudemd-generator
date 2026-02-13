import { z } from "zod";

// === Configuration Axes ===

export const BusinessDomainSchema = z.enum([
  "fintech",
  "ecommerce",
  "health",
  "saas",
  "iot",
  "gaming",
  "education",
  "media",
  "logistics",
  "government",
  "industrial",
  "general",
]);

export const ProjectTypeSchema = z.enum([
  "api",
  "webapp",
  "mobile",
  "cli",
  "library",
  "monorepo",
  "microservices",
  "desktop",
  "embedded",
  "data-pipeline",
  "scada-hmi",
  "plc-program",
  "industrial-gateway",
]);

export const TeamSizeSchema = z.enum(["solo", "small", "large"]);

export const ClientTargetSchema = z.enum(["internal", "open-source", "enterprise", "startup"]);

// === Tech Stack ===

export const LanguageSchema = z.enum([
  "typescript",
  "javascript",
  "csharp",
  "python",
  "go",
  "rust",
  "java",
  "kotlin",
  "swift",
  "php",
  "ruby",
  "c",
  "cpp",
  "ctrl",
  "vbscript",
  "structured-text",
]);

export const FrameworkSchema = z.enum([
  "nextjs",
  "react",
  "angular",
  "vue",
  "svelte",
  "dotnet",
  "fastapi",
  "django",
  "flask",
  "spring",
  "express",
  "nestjs",
  "hono",
  "gin",
  "actix",
  "axum",
  "winccoa",
  "wincc-unified",
  "wincc-pro",
  "ignition",
  "aveva",
  "factorytalk",
  "codesys",
  "twincat",
  "qt",
  "none",
]);

export const DatabaseSchema = z.enum([
  "postgresql",
  "mysql",
  "mongodb",
  "sqlite",
  "sqlserver",
  "redis",
  "dynamodb",
  "cosmosdb",
  "influxdb",
  "timescaledb",
  "osisoft-pi",
  "none",
]);

export const InfrastructureSchema = z.enum([
  "docker",
  "kubernetes",
  "aws",
  "azure",
  "gcp",
  "vercel",
  "netlify",
  "railway",
  "fly",
  "bare-metal",
  "on-premise",
  "hybrid-cloud",
  "none",
]);

// === Module IDs ===

export const ModuleIdSchema = z.enum([
  "git",
  "testing",
  "documentation",
  "ci-cd",
  "security",
  "code-style",
  "api-design",
  "database",
  "logging",
  "performance",
  "accessibility",
  "i18n",
  "error-handling",
  "dependencies",
  "industrial",
]);

// === Per-Module Options ===

export const GitOptionsSchema = z.object({
  branchingStrategy: z.enum(["gitflow", "trunk", "github-flow"]).default("github-flow"),
  commitConvention: z.enum(["conventional", "angular", "gitmoji", "custom"]).default("conventional"),
  prTemplate: z.boolean().default(true),
});

export const TestingOptionsSchema = z.object({
  framework: z
    .enum(["vitest", "jest", "pytest", "xunit", "junit", "go-test", "cargo-test", "simulation", "hil-sil", "fat-sat"])
    .default("vitest"),
  coverageThreshold: z.number().min(0).max(100).default(80),
  e2eFramework: z.enum(["playwright", "cypress", "selenium", "simulation", "none"]).default("none"),
  strategy: z.enum(["unit-first", "integration-first", "tdd", "bdd", "fat-first", "simulation-first"]).default("unit-first"),
});

export const DocumentationOptionsSchema = z.object({
  docStyle: z.enum(["jsdoc", "tsdoc", "xmldoc", "docstring", "rustdoc", "godoc", "doxygen", "plcdoc"]).default("tsdoc"),
  adr: z.boolean().default(false),
  changelog: z.boolean().default(true),
  apiDocs: z.boolean().default(false),
});

export const CiCdOptionsSchema = z.object({
  platform: z
    .enum(["github-actions", "azure-devops", "gitlab-ci", "jenkins", "circleci"])
    .default("github-actions"),
  deployTarget: z
    .enum(["vercel", "azure", "aws", "gcp", "docker-registry", "npm", "scada-server", "plc-download", "hmi-runtime", "none"])
    .default("none"),
  environments: z.array(z.string()).default(["development", "staging", "production"]),
});

export const SecurityOptionsSchema = z.object({
  owaspLevel: z.enum(["basic", "standard", "strict"]).default("standard"),
  secretsManagement: z
    .enum(["env-files", "vault", "cloud-secrets", "certificate-store", "none"])
    .default("env-files"),
  authPattern: z.enum(["jwt", "session", "oauth2", "api-key", "role-based", "certificate", "opcua-security", "none"]).default("none"),
});

export const CodeStyleOptionsSchema = z.object({
  linter: z
    .enum(["eslint", "biome", "ruff", "clippy", "golangci-lint", "checkstyle", "plcopen", "cppcheck", "winccoa-checker", "none"])
    .default("eslint"),
  formatter: z.enum(["prettier", "biome", "black", "rustfmt", "gofmt", "clang-format", "none"]).default("prettier"),
  namingConvention: z
    .enum(["camelCase", "snake_case", "PascalCase", "kebab-case", "Hungarian"])
    .default("camelCase"),
  architecturePattern: z
    .enum(["clean-architecture", "hexagonal", "mvc", "mvvm", "feature-based", "isa-88", "isa-95", "iec61131", "none"])
    .default("none"),
});

export const ApiDesignOptionsSchema = z.object({
  style: z.enum(["rest", "graphql", "grpc", "trpc", "opcua", "mqtt"]).default("rest"),
  versioning: z.enum(["url-path", "header", "query-param", "none"]).default("url-path"),
  documentation: z.enum(["openapi", "graphql-schema", "protobuf", "opcua-nodeset", "none"]).default("openapi"),
  errorFormat: z.enum(["rfc7807", "custom-json", "graphql-errors"]).default("rfc7807"),
});

export const DatabaseOptionsSchema = z.object({
  orm: z
    .enum([
      "drizzle",
      "prisma",
      "typeorm",
      "sequelize",
      "entity-framework",
      "sqlalchemy",
      "gorm",
      "diesel",
      "none",
    ])
    .default("none"),
  migrationStrategy: z.enum(["code-first", "db-first", "manual"]).default("code-first"),
  namingConvention: z.enum(["snake_case", "camelCase", "PascalCase"]).default("snake_case"),
});

export const LoggingOptionsSchema = z.object({
  level: z.enum(["structured", "simple", "json"]).default("structured"),
  auditTrail: z.boolean().default(false),
  piiRedaction: z.boolean().default(false),
  framework: z
    .enum(["pino", "winston", "serilog", "log4j", "slog", "tracing", "winccoa-log", "syslog", "historian", "none"])
    .default("none"),
});

export const PerformanceOptionsSchema = z.object({
  caching: z.enum(["redis", "in-memory", "cdn", "none"]).default("none"),
  pagination: z.enum(["cursor", "offset", "keyset", "none"]).default("offset"),
  bundleOptimization: z.boolean().default(false),
  lazyLoading: z.boolean().default(false),
});

export const AccessibilityOptionsSchema = z.object({
  wcagLevel: z.enum(["A", "AA", "AAA"]).default("AA"),
  screenReader: z.boolean().default(true),
  keyboardNav: z.boolean().default(true),
  colorContrast: z.boolean().default(true),
});

export const I18nOptionsSchema = z.object({
  framework: z
    .enum(["next-intl", "react-i18next", "vue-i18n", "gettext", "fluent", "none"])
    .default("none"),
  defaultLocale: z.string().default("en"),
  rtlSupport: z.boolean().default(false),
  translationWorkflow: z.enum(["manual", "crowdin", "lokalise", "none"]).default("manual"),
});

export const ErrorHandlingOptionsSchema = z.object({
  pattern: z.enum(["result-type", "exceptions", "error-codes", "hybrid"]).default("exceptions"),
  businessCodes: z.boolean().default(false),
  retryPolicy: z.boolean().default(false),
  errorBoundaries: z.boolean().default(false),
});

export const DependenciesOptionsSchema = z.object({
  updatePolicy: z.enum(["dependabot", "renovate", "manual"]).default("manual"),
  securityAudit: z.boolean().default(true),
  lockfileStrategy: z.enum(["strict", "relaxed"]).default("strict"),
  maxAge: z.enum(["1-month", "3-months", "6-months", "no-limit"]).default("3-months"),
});

export const IndustrialOptionsSchema = z.object({
  scadaPlatform: z
    .enum([
      "winccoa",
      "ignition",
      "aveva-system-platform",
      "factorytalk",
      "citect",
      "zenon",
      "custom",
      "none",
    ])
    .default("none"),
  plcPlatform: z
    .enum([
      "siemens-s7",
      "schneider-unity",
      "rockwell-studio5000",
      "codesys",
      "beckhoff-twincat",
      "none",
    ])
    .default("none"),
  protocol: z
    .enum(["opcua", "modbus", "profinet", "ethernetip", "bacnet", "mqtt", "s7comm", "custom"])
    .default("opcua"),
  safetyLevel: z.enum(["sil1", "sil2", "sil3", "sil4", "none"]).default("none"),
  securityStandard: z.enum(["iec62443", "nist-csf", "nerc-cip", "none"]).default("iec62443"),
  redundancy: z.enum(["active-standby", "active-active", "ring", "none"]).default("none"),
  historian: z.boolean().default(true),
  alarmManagement: z.boolean().default(true),
  edgeComputing: z.boolean().default(false),
  mesIntegration: z.boolean().default(false),
});

// === Module Options (all optional, keyed by module ID) ===

export const ModuleOptionsSchema = z.object({
  git: GitOptionsSchema.optional(),
  testing: TestingOptionsSchema.optional(),
  documentation: DocumentationOptionsSchema.optional(),
  "ci-cd": CiCdOptionsSchema.optional(),
  security: SecurityOptionsSchema.optional(),
  "code-style": CodeStyleOptionsSchema.optional(),
  "api-design": ApiDesignOptionsSchema.optional(),
  database: DatabaseOptionsSchema.optional(),
  logging: LoggingOptionsSchema.optional(),
  performance: PerformanceOptionsSchema.optional(),
  accessibility: AccessibilityOptionsSchema.optional(),
  i18n: I18nOptionsSchema.optional(),
  "error-handling": ErrorHandlingOptionsSchema.optional(),
  dependencies: DependenciesOptionsSchema.optional(),
  industrial: IndustrialOptionsSchema.optional(),
});

// === Custom Sections ===

export const CustomSectionSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  position: z.enum(["before-modules", "after-modules", "end"]).default("after-modules"),
  order: z.number().default(0),
});

// === Top-Level Generation Config ===

export const GenerationConfigSchema = z.object({
  // Configuration axes
  domain: BusinessDomainSchema,
  projectType: ProjectTypeSchema,
  teamSize: TeamSizeSchema,
  clientTarget: ClientTargetSchema,

  // Tech stack
  language: LanguageSchema,
  framework: FrameworkSchema,
  database: DatabaseSchema,
  infrastructure: InfrastructureSchema,

  // Selected modules
  modules: z.array(ModuleIdSchema),

  // Per-module options
  moduleOptions: ModuleOptionsSchema.default({}),

  // Custom sections
  customSections: z.array(CustomSectionSchema).default([]),

  // Metadata
  projectName: z.string().optional(),
  projectDescription: z.string().optional(),

  // Versioning & update policy
  outputOptions: z.object({
    includeVersion: z.boolean().default(true),
    includeGeneratedDate: z.boolean().default(true),
    includeTableOfContents: z.boolean().default(false),
    updatePolicy: z.enum(["manual", "on-change", "scheduled", "none"]).default("manual"),
    changelogInFile: z.boolean().default(false),
  }).default({}),

  // Inheritance
  baseProfileId: z.string().uuid().optional(),
});
