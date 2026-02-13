"use client";

import { useWizardStore, type TechStack } from "@/lib/store";
import {
  LANGUAGE_FRAMEWORKS,
  INDUSTRIAL_LANGUAGE_FRAMEWORKS,
} from "@claudemd-gen/core/browser";
import { ArrowLeft, ArrowRight } from "lucide-react";

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <div className="mb-5">
      <label className="mb-2 block text-sm font-semibold">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-2.5 text-sm text-[var(--color-text)] transition-colors hover:border-[var(--color-border-hover)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

// --- Labels ---

const FRAMEWORK_LABELS: Record<string, string> = {
  nextjs: "Next.js",
  react: "React",
  angular: "Angular",
  vue: "Vue.js",
  svelte: "Svelte",
  dotnet: ".NET",
  fastapi: "FastAPI",
  django: "Django",
  flask: "Flask",
  spring: "Spring Boot",
  express: "Express.js",
  nestjs: "NestJS",
  hono: "Hono",
  gin: "Gin",
  actix: "Actix Web",
  axum: "Axum",
  winccoa: "WinCC OA (CTRL)",
  "wincc-unified": "WinCC Unified (JS)",
  "wincc-pro": "WinCC Professional",
  ignition: "Ignition (Jython)",
  aveva: "AVEVA System Platform",
  factorytalk: "FactoryTalk",
  codesys: "CODESYS",
  twincat: "TwinCAT 3 (Beckhoff)",
  qt: "Qt",
  none: "None",
};

// --- IT options ---

const IT_LANGUAGES = [
  { value: "typescript", label: "TypeScript" },
  { value: "javascript", label: "JavaScript" },
  { value: "csharp", label: "C#" },
  { value: "python", label: "Python" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "java", label: "Java" },
  { value: "kotlin", label: "Kotlin" },
  { value: "swift", label: "Swift" },
  { value: "php", label: "PHP" },
  { value: "ruby", label: "Ruby" },
  { value: "c", label: "C" },
  { value: "cpp", label: "C++" },
];

const IT_DATABASES = [
  { value: "postgresql", label: "PostgreSQL" },
  { value: "mysql", label: "MySQL" },
  { value: "mongodb", label: "MongoDB" },
  { value: "sqlite", label: "SQLite" },
  { value: "sqlserver", label: "SQL Server" },
  { value: "redis", label: "Redis" },
  { value: "dynamodb", label: "DynamoDB" },
  { value: "cosmosdb", label: "CosmosDB" },
  { value: "none", label: "None" },
];

const IT_INFRASTRUCTURE = [
  { value: "docker", label: "Docker" },
  { value: "kubernetes", label: "Kubernetes" },
  { value: "aws", label: "AWS" },
  { value: "azure", label: "Azure" },
  { value: "gcp", label: "Google Cloud" },
  { value: "vercel", label: "Vercel" },
  { value: "netlify", label: "Netlify" },
  { value: "railway", label: "Railway" },
  { value: "fly", label: "Fly.io" },
  { value: "bare-metal", label: "Bare Metal / VPS" },
  { value: "none", label: "None" },
];

// --- Industrial options ---

const INDUSTRIAL_LANGUAGES = [
  { value: "ctrl", label: "CTRL (WinCC OA)" },
  { value: "javascript", label: "JavaScript (WinCC Unified)" },
  { value: "vbscript", label: "VBScript (WinCC Pro)" },
  { value: "c", label: "C (WinCC, drivers)" },
  { value: "cpp", label: "C/C++" },
  { value: "structured-text", label: "Structured Text (IEC 61131-3)" },
  { value: "csharp", label: "C#" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "typescript", label: "TypeScript" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
];

const INDUSTRIAL_DATABASES = [
  { value: "influxdb", label: "InfluxDB" },
  { value: "timescaledb", label: "TimescaleDB" },
  { value: "osisoft-pi", label: "OSIsoft PI / AVEVA PI" },
  { value: "postgresql", label: "PostgreSQL" },
  { value: "sqlserver", label: "SQL Server" },
  { value: "sqlite", label: "SQLite" },
  { value: "none", label: "None" },
];

const INDUSTRIAL_INFRASTRUCTURE = [
  { value: "on-premise", label: "On-Premise" },
  { value: "hybrid-cloud", label: "Hybrid Cloud" },
  { value: "docker", label: "Docker" },
  { value: "kubernetes", label: "Kubernetes" },
  { value: "azure", label: "Azure (IoT Hub)" },
  { value: "aws", label: "AWS (IoT Core)" },
  { value: "bare-metal", label: "Bare Metal / IPC" },
  { value: "none", label: "None" },
];

const INDUSTRIAL_PROJECT_TYPES = ["scada-hmi", "plc-program", "industrial-gateway"];

export function TechStackStep() {
  const { configAxes, techStack, setTechStack, nextStep, prevStep } =
    useWizardStore();

  const industrial = INDUSTRIAL_PROJECT_TYPES.includes(configAxes.projectType);
  const frameworkMap = industrial
    ? INDUSTRIAL_LANGUAGE_FRAMEWORKS
    : LANGUAGE_FRAMEWORKS;

  const languages = industrial ? INDUSTRIAL_LANGUAGES : IT_LANGUAGES;
  const databases = industrial ? INDUSTRIAL_DATABASES : IT_DATABASES;
  const infras = industrial ? INDUSTRIAL_INFRASTRUCTURE : IT_INFRASTRUCTURE;

  const frameworkKeys = frameworkMap[techStack.language] || ["none"];
  const frameworks = frameworkKeys.map((fw) => ({
    value: fw,
    label: FRAMEWORK_LABELS[fw] ?? fw.charAt(0).toUpperCase() + fw.slice(1),
  }));

  const handleLanguageChange = (language: string) => {
    const newFrameworks = frameworkMap[language] || ["none"];
    const newFramework = newFrameworks.includes(techStack.framework)
      ? techStack.framework
      : (newFrameworks[0] as TechStack["framework"]);
    setTechStack({
      language: language as TechStack["language"],
      framework: newFramework,
    });
  };

  return (
    <div>
      <h2 className="mb-1 text-2xl font-bold">
        {industrial ? "Industrial Stack" : "Tech Stack"}
      </h2>
      <p className="mb-6 text-sm text-[var(--color-text-secondary)]">
        {industrial
          ? "Configure your industrial platform and tools. Templates will adapt to your choices."
          : "Configure your technology stack. Templates will adapt to your choices."}
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Language"
          value={techStack.language}
          options={languages}
          onChange={handleLanguageChange}
        />
        <SelectField
          label={industrial ? "Platform / Framework" : "Framework"}
          value={techStack.framework}
          options={frameworks}
          onChange={(v) =>
            setTechStack({ framework: v as TechStack["framework"] })
          }
        />
        <SelectField
          label={industrial ? "Historian / Database" : "Database"}
          value={techStack.database}
          options={databases}
          onChange={(v) =>
            setTechStack({ database: v as TechStack["database"] })
          }
        />
        <SelectField
          label="Infrastructure"
          value={techStack.infrastructure}
          options={infras}
          onChange={(v) =>
            setTechStack({ infrastructure: v as TechStack["infrastructure"] })
          }
        />
      </div>

      {/* Summary */}
      <div
        className="mt-6 rounded-lg border p-4"
        style={{
          borderColor: "var(--color-border)",
          backgroundColor: "var(--color-bg-secondary)",
        }}
      >
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
          Stack Summary
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {[
            techStack.language,
            techStack.framework,
            techStack.database,
            techStack.infrastructure,
          ]
            .filter((v) => v !== "none")
            .map((item) => (
              <span
                key={item}
                className="rounded-full bg-[var(--color-primary-light)] px-3 py-1 text-xs font-medium text-[var(--color-primary)]"
              >
                {FRAMEWORK_LABELS[item] ?? item}
              </span>
            ))}
        </div>
      </div>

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
          Next: Modules
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
