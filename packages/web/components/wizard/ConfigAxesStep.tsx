"use client";

import { useWizardStore, type ConfigAxes } from "@/lib/store";
import { ArrowRight } from "lucide-react";

interface RadioOption {
  value: string;
  label: string;
  description?: string;
}

function RadioCardGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="mb-6">
      <label className="mb-3 block text-sm font-semibold">{label}</label>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-lg border px-3 py-2.5 text-left text-sm transition-all ${
              value === option.value
                ? "border-[var(--color-primary)] bg-[var(--color-primary-light)] font-medium text-[var(--color-primary)]"
                : "border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-border-hover)] hover:bg-[var(--color-card-hover)]"
            }`}
          >
            <div className="font-medium capitalize">
              {option.label}
            </div>
            {option.description && (
              <div className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                {option.description}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

const DOMAINS: RadioOption[] = [
  { value: "general", label: "General" },
  { value: "fintech", label: "Fintech" },
  { value: "ecommerce", label: "E-Commerce" },
  { value: "health", label: "Health" },
  { value: "saas", label: "SaaS" },
  { value: "iot", label: "IoT" },
  { value: "gaming", label: "Gaming" },
  { value: "education", label: "Education" },
  { value: "media", label: "Media" },
  { value: "logistics", label: "Logistics" },
  { value: "government", label: "Government" },
  { value: "industrial", label: "Industrial & OT", description: "SCADA, HMI, PLC, DCS, IEC 62443" },
];

const PROJECT_TYPES: RadioOption[] = [
  { value: "webapp", label: "Web App" },
  { value: "api", label: "API" },
  { value: "mobile", label: "Mobile" },
  { value: "cli", label: "CLI" },
  { value: "library", label: "Library" },
  { value: "monorepo", label: "Monorepo" },
  { value: "microservices", label: "Microservices" },
  { value: "desktop", label: "Desktop" },
  { value: "embedded", label: "Embedded" },
  { value: "data-pipeline", label: "Data Pipeline" },
  { value: "scada-hmi", label: "SCADA / HMI", description: "Supervision, visualisation process" },
  { value: "plc-program", label: "PLC / DCS", description: "Automate, logique contrôleur" },
  { value: "industrial-gateway", label: "Gateway Industriel", description: "Passerelle protocole, edge" },
];

const TEAM_SIZES: RadioOption[] = [
  { value: "solo", label: "Solo", description: "Just me" },
  { value: "small", label: "Small", description: "2-10 people" },
  { value: "large", label: "Large", description: "10+ people" },
];

const CLIENT_TARGETS: RadioOption[] = [
  { value: "startup", label: "Startup", description: "Move fast" },
  { value: "internal", label: "Internal", description: "Company tool" },
  { value: "open-source", label: "Open Source", description: "Community" },
  { value: "enterprise", label: "Enterprise", description: "Strict compliance" },
];

export function ConfigAxesStep() {
  const { configAxes, setConfigAxes, nextStep } = useWizardStore();

  return (
    <div>
      <h2 className="mb-1 text-2xl font-bold">Project Context</h2>
      <p className="mb-6 text-sm text-[var(--color-text-secondary)]">
        Define your project&apos;s domain and organizational context.
      </p>

      <RadioCardGroup
        label="Business Domain"
        options={DOMAINS}
        value={configAxes.domain}
        onChange={(v) =>
          setConfigAxes({ domain: v as ConfigAxes["domain"] })
        }
      />

      <RadioCardGroup
        label="Project Type"
        options={PROJECT_TYPES}
        value={configAxes.projectType}
        onChange={(v) =>
          setConfigAxes({ projectType: v as ConfigAxes["projectType"] })
        }
      />

      <RadioCardGroup
        label="Team Size"
        options={TEAM_SIZES}
        value={configAxes.teamSize}
        onChange={(v) =>
          setConfigAxes({ teamSize: v as ConfigAxes["teamSize"] })
        }
      />

      <RadioCardGroup
        label="Client Target"
        options={CLIENT_TARGETS}
        value={configAxes.clientTarget}
        onChange={(v) =>
          setConfigAxes({ clientTarget: v as ConfigAxes["clientTarget"] })
        }
      />

      <div className="mt-8 flex justify-end">
        <button
          type="button"
          onClick={nextStep}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
        >
          Next: Tech Stack
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
