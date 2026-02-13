"use client";

import { useState } from "react";
import { useWizardStore } from "@/lib/store";
import { MODULE_LABELS } from "@claudemd-gen/core/browser";
import type { ModuleId } from "@claudemd-gen/core/browser";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight } from "lucide-react";

interface OptionDef {
  key: string;
  label: string;
  type: "select" | "boolean" | "number";
  options?: string[];
  defaultValue: unknown;
}

const MODULE_OPTION_DEFS: Partial<Record<ModuleId, OptionDef[]>> = {
  git: [
    {
      key: "branchingStrategy",
      label: "Branching Strategy",
      type: "select",
      options: ["gitflow", "trunk", "github-flow"],
      defaultValue: "github-flow",
    },
    {
      key: "commitConvention",
      label: "Commit Convention",
      type: "select",
      options: ["conventional", "angular", "gitmoji", "custom"],
      defaultValue: "conventional",
    },
    {
      key: "prTemplate",
      label: "PR Template",
      type: "boolean",
      defaultValue: true,
    },
  ],
  testing: [
    {
      key: "framework",
      label: "Test Framework",
      type: "select",
      options: ["vitest", "jest", "pytest", "xunit", "junit", "go-test", "cargo-test"],
      defaultValue: "vitest",
    },
    {
      key: "coverageThreshold",
      label: "Coverage Threshold (%)",
      type: "number",
      defaultValue: 80,
    },
    {
      key: "e2eFramework",
      label: "E2E Framework",
      type: "select",
      options: ["playwright", "cypress", "selenium", "none"],
      defaultValue: "none",
    },
    {
      key: "strategy",
      label: "Testing Strategy",
      type: "select",
      options: ["unit-first", "integration-first", "tdd", "bdd"],
      defaultValue: "unit-first",
    },
  ],
  documentation: [
    {
      key: "docStyle",
      label: "Doc Style",
      type: "select",
      options: ["jsdoc", "tsdoc", "xmldoc", "docstring", "rustdoc", "godoc"],
      defaultValue: "tsdoc",
    },
    { key: "adr", label: "Architecture Decision Records", type: "boolean", defaultValue: false },
    { key: "changelog", label: "Changelog", type: "boolean", defaultValue: true },
    { key: "apiDocs", label: "API Docs", type: "boolean", defaultValue: false },
  ],
  "ci-cd": [
    {
      key: "platform",
      label: "CI Platform",
      type: "select",
      options: ["github-actions", "azure-devops", "gitlab-ci", "jenkins", "circleci"],
      defaultValue: "github-actions",
    },
    {
      key: "deployTarget",
      label: "Deploy Target",
      type: "select",
      options: ["vercel", "azure", "aws", "gcp", "docker-registry", "npm", "none"],
      defaultValue: "none",
    },
  ],
  security: [
    {
      key: "owaspLevel",
      label: "OWASP Level",
      type: "select",
      options: ["basic", "standard", "strict"],
      defaultValue: "standard",
    },
    {
      key: "secretsManagement",
      label: "Secrets Management",
      type: "select",
      options: ["env-files", "vault", "cloud-secrets", "none"],
      defaultValue: "env-files",
    },
    {
      key: "authPattern",
      label: "Auth Pattern",
      type: "select",
      options: ["jwt", "session", "oauth2", "api-key", "none"],
      defaultValue: "none",
    },
  ],
  "code-style": [
    {
      key: "linter",
      label: "Linter",
      type: "select",
      options: ["eslint", "biome", "ruff", "clippy", "golangci-lint", "checkstyle", "none"],
      defaultValue: "eslint",
    },
    {
      key: "formatter",
      label: "Formatter",
      type: "select",
      options: ["prettier", "biome", "black", "rustfmt", "gofmt", "none"],
      defaultValue: "prettier",
    },
    {
      key: "namingConvention",
      label: "Naming Convention",
      type: "select",
      options: ["camelCase", "snake_case", "PascalCase", "kebab-case"],
      defaultValue: "camelCase",
    },
    {
      key: "architecturePattern",
      label: "Architecture Pattern",
      type: "select",
      options: ["clean-architecture", "hexagonal", "mvc", "mvvm", "feature-based", "none"],
      defaultValue: "none",
    },
  ],
  "api-design": [
    {
      key: "style",
      label: "API Style",
      type: "select",
      options: ["rest", "graphql", "grpc", "trpc"],
      defaultValue: "rest",
    },
    {
      key: "versioning",
      label: "Versioning",
      type: "select",
      options: ["url-path", "header", "query-param", "none"],
      defaultValue: "url-path",
    },
    {
      key: "documentation",
      label: "API Documentation",
      type: "select",
      options: ["openapi", "graphql-schema", "protobuf", "none"],
      defaultValue: "openapi",
    },
    {
      key: "errorFormat",
      label: "Error Format",
      type: "select",
      options: ["rfc7807", "custom-json", "graphql-errors"],
      defaultValue: "rfc7807",
    },
  ],
  database: [
    {
      key: "orm",
      label: "ORM",
      type: "select",
      options: [
        "drizzle",
        "prisma",
        "typeorm",
        "sequelize",
        "entity-framework",
        "sqlalchemy",
        "gorm",
        "diesel",
        "none",
      ],
      defaultValue: "none",
    },
    {
      key: "migrationStrategy",
      label: "Migration Strategy",
      type: "select",
      options: ["code-first", "db-first", "manual"],
      defaultValue: "code-first",
    },
    {
      key: "namingConvention",
      label: "DB Naming Convention",
      type: "select",
      options: ["snake_case", "camelCase", "PascalCase"],
      defaultValue: "snake_case",
    },
  ],
  logging: [
    {
      key: "level",
      label: "Log Level Style",
      type: "select",
      options: ["structured", "simple", "json"],
      defaultValue: "structured",
    },
    { key: "auditTrail", label: "Audit Trail", type: "boolean", defaultValue: false },
    { key: "piiRedaction", label: "PII Redaction", type: "boolean", defaultValue: false },
    {
      key: "framework",
      label: "Logging Framework",
      type: "select",
      options: ["pino", "winston", "serilog", "log4j", "slog", "tracing", "none"],
      defaultValue: "none",
    },
  ],
  performance: [
    {
      key: "caching",
      label: "Caching",
      type: "select",
      options: ["redis", "in-memory", "cdn", "none"],
      defaultValue: "none",
    },
    {
      key: "pagination",
      label: "Pagination",
      type: "select",
      options: ["cursor", "offset", "keyset", "none"],
      defaultValue: "offset",
    },
    { key: "bundleOptimization", label: "Bundle Optimization", type: "boolean", defaultValue: false },
    { key: "lazyLoading", label: "Lazy Loading", type: "boolean", defaultValue: false },
  ],
  accessibility: [
    {
      key: "wcagLevel",
      label: "WCAG Level",
      type: "select",
      options: ["A", "AA", "AAA"],
      defaultValue: "AA",
    },
    { key: "screenReader", label: "Screen Reader Support", type: "boolean", defaultValue: true },
    { key: "keyboardNav", label: "Keyboard Navigation", type: "boolean", defaultValue: true },
    { key: "colorContrast", label: "Color Contrast", type: "boolean", defaultValue: true },
  ],
  i18n: [
    {
      key: "framework",
      label: "i18n Framework",
      type: "select",
      options: ["next-intl", "react-i18next", "vue-i18n", "gettext", "fluent", "none"],
      defaultValue: "none",
    },
    { key: "rtlSupport", label: "RTL Support", type: "boolean", defaultValue: false },
    {
      key: "translationWorkflow",
      label: "Translation Workflow",
      type: "select",
      options: ["manual", "crowdin", "lokalise", "none"],
      defaultValue: "manual",
    },
  ],
  "error-handling": [
    {
      key: "pattern",
      label: "Error Pattern",
      type: "select",
      options: ["result-type", "exceptions", "error-codes", "hybrid"],
      defaultValue: "exceptions",
    },
    { key: "businessCodes", label: "Business Error Codes", type: "boolean", defaultValue: false },
    { key: "retryPolicy", label: "Retry Policy", type: "boolean", defaultValue: false },
    { key: "errorBoundaries", label: "Error Boundaries", type: "boolean", defaultValue: false },
  ],
  dependencies: [
    {
      key: "updatePolicy",
      label: "Update Policy",
      type: "select",
      options: ["dependabot", "renovate", "manual"],
      defaultValue: "manual",
    },
    { key: "securityAudit", label: "Security Audit", type: "boolean", defaultValue: true },
    {
      key: "lockfileStrategy",
      label: "Lockfile Strategy",
      type: "select",
      options: ["strict", "relaxed"],
      defaultValue: "strict",
    },
    {
      key: "maxAge",
      label: "Max Dependency Age",
      type: "select",
      options: ["1-month", "3-months", "6-months", "no-limit"],
      defaultValue: "3-months",
    },
  ],
  industrial: [
    {
      key: "scadaPlatform",
      label: "SCADA / HMI Platform",
      type: "select",
      options: ["winccoa", "ignition", "aveva-system-platform", "factorytalk", "citect", "zenon", "custom", "none"],
      defaultValue: "none",
    },
    {
      key: "plcPlatform",
      label: "PLC / Automation Platform",
      type: "select",
      options: ["siemens-s7", "schneider-unity", "rockwell-studio5000", "codesys", "beckhoff-twincat", "none"],
      defaultValue: "none",
    },
    {
      key: "protocol",
      label: "Communication Protocol",
      type: "select",
      options: ["opcua", "modbus", "profinet", "ethernetip", "bacnet", "mqtt", "s7comm", "custom"],
      defaultValue: "opcua",
    },
    {
      key: "safetyLevel",
      label: "Functional Safety (IEC 61508)",
      type: "select",
      options: ["sil1", "sil2", "sil3", "sil4", "none"],
      defaultValue: "none",
    },
    {
      key: "securityStandard",
      label: "OT Cybersecurity Standard",
      type: "select",
      options: ["iec62443", "nist-csf", "nerc-cip", "none"],
      defaultValue: "iec62443",
    },
    {
      key: "redundancy",
      label: "Redundancy Architecture",
      type: "select",
      options: ["active-standby", "active-active", "ring", "none"],
      defaultValue: "none",
    },
    { key: "historian", label: "Historian / Time-Series Data", type: "boolean", defaultValue: true },
    { key: "alarmManagement", label: "Alarm Management (ISA-18.2)", type: "boolean", defaultValue: true },
    { key: "edgeComputing", label: "Edge / Fog Computing", type: "boolean", defaultValue: false },
    { key: "mesIntegration", label: "MES / ERP Integration (ISA-95)", type: "boolean", defaultValue: false },
  ],
};

// Industrial overrides — replaces IT defs when projectType is scada-hmi, plc-program, or industrial-gateway
const INDUSTRIAL_MODULE_OPTION_DEFS: Partial<Record<ModuleId, OptionDef[]>> = {
  testing: [
    {
      key: "framework",
      label: "Test Approach",
      type: "select",
      options: ["simulation", "hil-sil", "fat-sat", "pytest", "xunit", "junit", "vitest", "jest"],
      defaultValue: "simulation",
    },
    { key: "coverageThreshold", label: "Coverage Threshold (%)", type: "number", defaultValue: 70 },
    {
      key: "e2eFramework",
      label: "System Validation",
      type: "select",
      options: ["simulation", "selenium", "none"],
      defaultValue: "simulation",
    },
    {
      key: "strategy",
      label: "Testing Strategy",
      type: "select",
      options: ["fat-first", "simulation-first", "integration-first", "tdd", "bdd"],
      defaultValue: "fat-first",
    },
  ],
  "code-style": [
    {
      key: "linter",
      label: "Linter / Static Analysis",
      type: "select",
      options: ["plcopen", "cppcheck", "winccoa-checker", "eslint", "ruff", "clippy", "none"],
      defaultValue: "none",
    },
    {
      key: "formatter",
      label: "Formatter",
      type: "select",
      options: ["clang-format", "prettier", "black", "none"],
      defaultValue: "none",
    },
    {
      key: "namingConvention",
      label: "Naming Convention",
      type: "select",
      options: ["PascalCase", "camelCase", "snake_case", "Hungarian", "kebab-case"],
      defaultValue: "PascalCase",
    },
    {
      key: "architecturePattern",
      label: "Architecture Pattern",
      type: "select",
      options: ["isa-88", "isa-95", "iec61131", "clean-architecture", "mvvm", "none"],
      defaultValue: "none",
    },
  ],
  "ci-cd": [
    {
      key: "platform",
      label: "CI Platform",
      type: "select",
      options: ["jenkins", "azure-devops", "gitlab-ci", "github-actions", "circleci"],
      defaultValue: "jenkins",
    },
    {
      key: "deployTarget",
      label: "Deploy Target",
      type: "select",
      options: ["scada-server", "plc-download", "hmi-runtime", "docker-registry", "azure", "none"],
      defaultValue: "scada-server",
    },
  ],
  security: [
    {
      key: "owaspLevel",
      label: "Security Level",
      type: "select",
      options: ["basic", "standard", "strict"],
      defaultValue: "standard",
    },
    {
      key: "secretsManagement",
      label: "Secrets / Certificates",
      type: "select",
      options: ["certificate-store", "vault", "env-files", "none"],
      defaultValue: "certificate-store",
    },
    {
      key: "authPattern",
      label: "Auth Pattern",
      type: "select",
      options: ["role-based", "certificate", "opcua-security", "jwt", "api-key", "none"],
      defaultValue: "role-based",
    },
  ],
  "api-design": [
    {
      key: "style",
      label: "Interface Style",
      type: "select",
      options: ["opcua", "mqtt", "rest", "grpc"],
      defaultValue: "opcua",
    },
    {
      key: "versioning",
      label: "Versioning",
      type: "select",
      options: ["url-path", "header", "none"],
      defaultValue: "none",
    },
    {
      key: "documentation",
      label: "Interface Documentation",
      type: "select",
      options: ["opcua-nodeset", "openapi", "protobuf", "none"],
      defaultValue: "opcua-nodeset",
    },
    {
      key: "errorFormat",
      label: "Error Format",
      type: "select",
      options: ["rfc7807", "custom-json"],
      defaultValue: "custom-json",
    },
  ],
  logging: [
    {
      key: "level",
      label: "Log Level Style",
      type: "select",
      options: ["structured", "simple", "json"],
      defaultValue: "structured",
    },
    { key: "auditTrail", label: "Audit Trail (21 CFR Part 11)", type: "boolean", defaultValue: true },
    { key: "piiRedaction", label: "PII Redaction", type: "boolean", defaultValue: false },
    {
      key: "framework",
      label: "Logging Framework",
      type: "select",
      options: ["winccoa-log", "syslog", "historian", "serilog", "pino", "none"],
      defaultValue: "winccoa-log",
    },
  ],
  documentation: [
    {
      key: "docStyle",
      label: "Doc Style",
      type: "select",
      options: ["doxygen", "plcdoc", "xmldoc", "jsdoc", "docstring"],
      defaultValue: "doxygen",
    },
    { key: "adr", label: "Architecture Decision Records", type: "boolean", defaultValue: false },
    { key: "changelog", label: "Changelog", type: "boolean", defaultValue: true },
    { key: "apiDocs", label: "Interface Docs", type: "boolean", defaultValue: true },
  ],
  database: [
    {
      key: "orm",
      label: "Data Access",
      type: "select",
      options: ["none", "entity-framework", "sqlalchemy"],
      defaultValue: "none",
    },
    {
      key: "migrationStrategy",
      label: "Migration Strategy",
      type: "select",
      options: ["manual", "code-first", "db-first"],
      defaultValue: "manual",
    },
    {
      key: "namingConvention",
      label: "DB Naming",
      type: "select",
      options: ["snake_case", "PascalCase", "camelCase"],
      defaultValue: "snake_case",
    },
  ],
};

const INDUSTRIAL_PROJECT_TYPES = ["scada-hmi", "plc-program", "industrial-gateway"];

function OptionField({
  def,
  value,
  onChange,
}: {
  def: OptionDef;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  if (def.type === "select" && def.options) {
    return (
      <div>
        <label className="mb-1.5 block text-xs font-medium text-[var(--color-text-secondary)]">
          {def.label}
        </label>
        <select
          value={String(value ?? def.defaultValue)}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-2.5 py-2 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
        >
          {def.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (def.type === "boolean") {
    const checked = value !== undefined ? Boolean(value) : Boolean(def.defaultValue);
    return (
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-[var(--color-text-secondary)]">
          {def.label}
        </label>
        <button
          type="button"
          onClick={() => onChange(!checked)}
          className={`relative h-6 w-11 rounded-full transition-colors ${
            checked ? "bg-[var(--color-primary)]" : "bg-[var(--color-border)]"
          }`}
        >
          <div
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              checked ? "translate-x-5.5" : "translate-x-0.5"
            }`}
          />
        </button>
      </div>
    );
  }

  if (def.type === "number") {
    return (
      <div>
        <label className="mb-1.5 block text-xs font-medium text-[var(--color-text-secondary)]">
          {def.label}
        </label>
        <input
          type="number"
          value={Number(value ?? def.defaultValue)}
          onChange={(e) => onChange(Number(e.target.value))}
          min={0}
          max={100}
          className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-2.5 py-2 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
        />
      </div>
    );
  }

  return null;
}

function ModulePanel({ moduleId, industrial }: { moduleId: ModuleId; industrial: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const { moduleOptions, setModuleOptions } = useWizardStore();

  const baseDefs = MODULE_OPTION_DEFS[moduleId];
  const defs = industrial
    ? (INDUSTRIAL_MODULE_OPTION_DEFS[moduleId] ?? baseDefs)
    : baseDefs;
  if (!defs || defs.length === 0) return null;

  const currentOptions = moduleOptions[moduleId] || {};

  return (
    <div
      className="rounded-lg border"
      style={{
        borderColor: "var(--color-border)",
        backgroundColor: "var(--color-card)",
      }}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-[var(--color-card-hover)]"
      >
        <span className="text-sm font-semibold">
          {MODULE_LABELS[moduleId]}
        </span>
        {isOpen ? (
          <ChevronDown className="h-4 w-4 text-[var(--color-text-muted)]" />
        ) : (
          <ChevronRight className="h-4 w-4 text-[var(--color-text-muted)]" />
        )}
      </button>
      {isOpen && (
        <div className="border-t border-[var(--color-border)] px-4 py-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {defs.map((def) => (
              <OptionField
                key={def.key}
                def={def}
                value={currentOptions[def.key]}
                onChange={(val) =>
                  setModuleOptions(moduleId, { [def.key]: val })
                }
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ModuleOptionsStep() {
  const { selectedModules, configAxes, nextStep, prevStep } = useWizardStore();

  const industrial = INDUSTRIAL_PROJECT_TYPES.includes(configAxes.projectType);
  const modulesWithOptions = selectedModules.filter((m) => {
    const defs = industrial
      ? (INDUSTRIAL_MODULE_OPTION_DEFS[m] ?? MODULE_OPTION_DEFS[m])
      : MODULE_OPTION_DEFS[m];
    return defs && defs.length > 0;
  });

  return (
    <div>
      <h2 className="mb-1 text-2xl font-bold">Module Options</h2>
      <p className="mb-6 text-sm text-[var(--color-text-secondary)]">
        Fine-tune each module&apos;s configuration. Expand a module to see its options.
      </p>

      {modulesWithOptions.length === 0 ? (
        <div
          className="rounded-lg border p-8 text-center"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-bg-secondary)",
          }}
        >
          <p className="text-sm text-[var(--color-text-muted)]">
            No selected modules have configurable options.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {modulesWithOptions.map((moduleId) => (
            <ModulePanel key={moduleId} moduleId={moduleId} industrial={industrial} />
          ))}
        </div>
      )}

      <div className="mt-8 flex justify-between">
        <button
          type="button"
          onClick={prevStep}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-5 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--color-bg-secondary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <button
          type="button"
          onClick={nextStep}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
        >
          Next: Custom Sections
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
