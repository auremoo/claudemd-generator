"use client";

import { useRouter } from "next/navigation";
import { useWizardStore } from "@/lib/store";
import type { OutputOptions } from "@/lib/store";
import { MODULE_LABELS } from "@claudemd-gen/core/browser";
import { ArrowLeft, Loader2, Sparkles, AlertCircle } from "lucide-react";

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-[var(--color-border)] py-2 last:border-0">
      <span className="text-xs font-medium text-[var(--color-text-muted)]">
        {label}
      </span>
      <span className="text-sm font-medium capitalize">{value}</span>
    </div>
  );
}

function ToggleOption({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-xs font-medium text-[var(--color-text-secondary)]">
        {label}
      </span>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 rounded-full transition-colors ${
          checked ? "bg-[var(--color-primary)]" : "bg-[var(--color-border)]"
        }`}
      >
        <div
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-4.5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

const UPDATE_POLICY_LABELS: Record<string, string> = {
  manual: "Manual",
  "on-change": "On Change",
  scheduled: "Scheduled",
  none: "None",
};

export function ReviewStep() {
  const router = useRouter();
  const {
    configAxes,
    techStack,
    selectedModules,
    moduleOptions,
    outputOptions,
    customSections,
    isGenerating,
    error,
    setOutputOptions,
    generate,
    prevStep,
  } = useWizardStore();

  const handleGenerate = async () => {
    await generate();
    const state = useWizardStore.getState();
    if (state.generatedResult && !state.error) {
      router.push("/preview");
    }
  };

  return (
    <div>
      <h2 className="mb-1 text-2xl font-bold">Review & Generate</h2>
      <p className="mb-6 text-sm text-[var(--color-text-secondary)]">
        Review your configuration before generating the markdown.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Project Context */}
        <div
          className="rounded-lg border p-4"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-card)",
          }}
        >
          <h3 className="mb-3 text-sm font-semibold text-[var(--color-primary)]">
            Project Context
          </h3>
          <SummaryItem label="Domain" value={configAxes.domain} />
          <SummaryItem label="Project Type" value={configAxes.projectType} />
          <SummaryItem label="Team Size" value={configAxes.teamSize} />
          <SummaryItem label="Client Target" value={configAxes.clientTarget} />
        </div>

        {/* Tech Stack */}
        <div
          className="rounded-lg border p-4"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-card)",
          }}
        >
          <h3 className="mb-3 text-sm font-semibold text-[var(--color-primary)]">
            Tech Stack
          </h3>
          <SummaryItem label="Language" value={techStack.language} />
          <SummaryItem label="Framework" value={techStack.framework} />
          <SummaryItem label="Database" value={techStack.database} />
          <SummaryItem label="Infrastructure" value={techStack.infrastructure} />
        </div>

        {/* Selected Modules */}
        <div
          className="rounded-lg border p-4"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-card)",
          }}
        >
          <h3 className="mb-3 text-sm font-semibold text-[var(--color-primary)]">
            Modules ({selectedModules.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {selectedModules.map((m) => (
              <span
                key={m}
                className="rounded-full bg-[var(--color-primary-light)] px-2.5 py-1 text-xs font-medium text-[var(--color-primary)]"
              >
                {MODULE_LABELS[m]}
              </span>
            ))}
          </div>
        </div>

        {/* Output Options */}
        <div
          className="rounded-lg border p-4"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-card)",
          }}
        >
          <h3 className="mb-3 text-sm font-semibold text-[var(--color-primary)]">
            Output Options
          </h3>
          <ToggleOption
            label="Include version number"
            checked={outputOptions.includeVersion}
            onChange={(v) => setOutputOptions({ includeVersion: v })}
          />
          <ToggleOption
            label="Include generation date"
            checked={outputOptions.includeGeneratedDate}
            onChange={(v) => setOutputOptions({ includeGeneratedDate: v })}
          />
          <ToggleOption
            label="Table of contents"
            checked={outputOptions.includeTableOfContents}
            onChange={(v) => setOutputOptions({ includeTableOfContents: v })}
          />
          <ToggleOption
            label="Changelog in file"
            checked={outputOptions.changelogInFile}
            onChange={(v) => setOutputOptions({ changelogInFile: v })}
          />
          <div className="mt-2 flex items-center justify-between py-1.5">
            <span className="text-xs font-medium text-[var(--color-text-secondary)]">
              Update policy
            </span>
            <select
              value={outputOptions.updatePolicy}
              onChange={(e) =>
                setOutputOptions({
                  updatePolicy: e.target.value as OutputOptions["updatePolicy"],
                })
              }
              className="rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-2 py-1 text-xs focus:border-[var(--color-primary)] focus:outline-none"
            >
              {Object.entries(UPDATE_POLICY_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Custom Options Summary */}
      {(Object.keys(moduleOptions).length > 0 || customSections.length > 0) && (
        <div
          className="mt-4 rounded-lg border p-4"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-card)",
          }}
        >
          <h3 className="mb-3 text-sm font-semibold text-[var(--color-primary)]">
            Custom Options
          </h3>
          {Object.entries(moduleOptions).map(([modId, opts]) => (
            <div key={modId} className="mb-2">
              <div className="text-xs font-medium">
                {MODULE_LABELS[modId as keyof typeof MODULE_LABELS]}
              </div>
              <div className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                {Object.entries(opts)
                  .map(([k, v]) => `${k}: ${String(v)}`)
                  .join(", ")}
              </div>
            </div>
          ))}
          {customSections.length > 0 && (
            <div className="mt-2 text-xs text-[var(--color-text-muted)]">
              + {customSections.length} custom section
              {customSections.length > 1 ? "s" : ""}
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-[var(--color-danger)] bg-red-50 p-4 text-sm text-[var(--color-danger)] dark:bg-red-950/20">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <div className="mt-8 flex justify-between">
        <button
          type="button"
          onClick={prevStep}
          disabled={isGenerating}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-5 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--color-bg-secondary)] disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating || selectedModules.length === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate CLAUDE.md
            </>
          )}
        </button>
      </div>
    </div>
  );
}
