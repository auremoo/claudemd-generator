import * as p from "@clack/prompts";
import {
  LANGUAGE_FRAMEWORKS,
  INDUSTRIAL_LANGUAGE_FRAMEWORKS,
} from "@claudemd-gen/core";
import type { GenerationConfig, ProjectType } from "@claudemd-gen/core";

const INDUSTRIAL_PROJECT_TYPES: ProjectType[] = [
  "scada-hmi",
  "plc-program",
  "industrial-gateway",
];

function isIndustrialProject(projectType?: ProjectType): boolean {
  return !!projectType && INDUSTRIAL_PROJECT_TYPES.includes(projectType);
}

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

const DATABASE_LABELS: Record<string, string> = {
  postgresql: "PostgreSQL",
  mysql: "MySQL",
  mongodb: "MongoDB",
  sqlite: "SQLite",
  sqlserver: "SQL Server",
  redis: "Redis",
  dynamodb: "DynamoDB",
  cosmosdb: "CosmosDB",
  influxdb: "InfluxDB",
  timescaledb: "TimescaleDB",
  "osisoft-pi": "OSIsoft PI / AVEVA PI",
  none: "None",
};

const IT_DATABASES = [
  "postgresql",
  "mysql",
  "mongodb",
  "sqlite",
  "sqlserver",
  "redis",
  "dynamodb",
  "cosmosdb",
  "none",
];

const INDUSTRIAL_DATABASES = [
  "influxdb",
  "timescaledb",
  "osisoft-pi",
  "postgresql",
  "sqlserver",
  "sqlite",
  "none",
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

const INDUSTRIAL_INFRASTRUCTURE = [
  { value: "on-premise", label: "On-Premise", hint: "Air-gapped OT network" },
  {
    value: "hybrid-cloud",
    label: "Hybrid Cloud",
    hint: "On-prem + cloud connectivity",
  },
  { value: "docker", label: "Docker" },
  { value: "kubernetes", label: "Kubernetes" },
  { value: "azure", label: "Azure (IoT Hub)" },
  { value: "aws", label: "AWS (IoT Core)" },
  { value: "bare-metal", label: "Bare Metal / IPC" },
  { value: "none", label: "None" },
];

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

const INDUSTRIAL_LANGUAGES = [
  { value: "ctrl", label: "CTRL", hint: "WinCC OA scripting" },
  { value: "javascript", label: "JavaScript", hint: "WinCC Unified" },
  { value: "vbscript", label: "VBScript", hint: "WinCC Professional" },
  { value: "c", label: "C", hint: "WinCC Classic, drivers" },
  { value: "cpp", label: "C/C++", hint: "Drivers, HMI, embedded" },
  {
    value: "structured-text",
    label: "Structured Text",
    hint: "IEC 61131-3 (PLC)",
  },
  { value: "csharp", label: "C#", hint: "AVEVA, FactoryTalk, .NET" },
  { value: "python", label: "Python", hint: "Ignition, scripting, data" },
  { value: "java", label: "Java", hint: "Ignition modules" },
  { value: "typescript", label: "TypeScript", hint: "Web dashboards" },
  { value: "go", label: "Go", hint: "Edge, gateways" },
  { value: "rust", label: "Rust", hint: "Edge, performance-critical" },
];

export async function promptTechStack(
  existing?: Partial<GenerationConfig>,
  projectType?: ProjectType,
): Promise<
  Pick<
    GenerationConfig,
    "language" | "framework" | "database" | "infrastructure"
  >
> {
  const industrial = isIndustrialProject(projectType);
  const frameworkMap = industrial
    ? INDUSTRIAL_LANGUAGE_FRAMEWORKS
    : LANGUAGE_FRAMEWORKS;

  const language = (await p.select({
    message: "What is the main programming language?",
    initialValue: existing?.language ?? (industrial ? "cpp" : "typescript"),
    options: industrial ? INDUSTRIAL_LANGUAGES : IT_LANGUAGES,
  })) as string;

  if (p.isCancel(language)) {
    p.cancel("Operation cancelled.");
    process.exit(0);
  }

  const availableFrameworks = frameworkMap[language] ?? ["none"];
  const frameworkOptions = availableFrameworks.map((fw) => ({
    value: fw,
    label: FRAMEWORK_LABELS[fw] ?? fw,
  }));

  const framework = (await p.select({
    message: industrial
      ? "What platform / framework?"
      : "What framework are you using?",
    initialValue: existing?.framework ?? availableFrameworks[0],
    options: frameworkOptions,
  })) as string;

  if (p.isCancel(framework)) {
    p.cancel("Operation cancelled.");
    process.exit(0);
  }

  const dbOptions = (industrial ? INDUSTRIAL_DATABASES : IT_DATABASES).map(
    (db) => ({
      value: db,
      label: DATABASE_LABELS[db] ?? db,
    }),
  );

  const database = (await p.select({
    message: industrial
      ? "What historian / database?"
      : "What database are you using?",
    initialValue:
      existing?.database ?? (industrial ? "influxdb" : "postgresql"),
    options: dbOptions,
  })) as string;

  if (p.isCancel(database)) {
    p.cancel("Operation cancelled.");
    process.exit(0);
  }

  const infrastructure = (await p.select({
    message: industrial
      ? "What deployment infrastructure?"
      : "What infrastructure / deployment target?",
    initialValue:
      existing?.infrastructure ?? (industrial ? "on-premise" : "docker"),
    options: industrial ? INDUSTRIAL_INFRASTRUCTURE : IT_INFRASTRUCTURE,
  })) as string;

  if (p.isCancel(infrastructure)) {
    p.cancel("Operation cancelled.");
    process.exit(0);
  }

  return {
    language,
    framework,
    database,
    infrastructure,
  } as Pick<
    GenerationConfig,
    "language" | "framework" | "database" | "infrastructure"
  >;
}
