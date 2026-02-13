"use client";

import { useWizardStore } from "@/lib/store";
import {
  MODULE_LABELS,
  MODULE_DESCRIPTIONS,
  getRecommendedModules,
} from "@claudemd-gen/core/browser";
import type { ModuleId } from "@claudemd-gen/core/browser";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";

const ALL_MODULES: ModuleId[] = [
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
];

const MODULE_ICONS: Record<ModuleId, string> = {
  git: "branch",
  testing: "flask",
  documentation: "book",
  "ci-cd": "rocket",
  security: "shield",
  "code-style": "palette",
  "api-design": "globe",
  database: "database",
  logging: "scroll",
  performance: "gauge",
  accessibility: "eye",
  i18n: "languages",
  "error-handling": "alert",
  dependencies: "package",
  industrial: "factory",
};

const CATEGORY_GROUPS: { category: string; modules: ModuleId[] }[] = [
  {
    category: "Workflow",
    modules: ["git", "ci-cd", "dependencies"],
  },
  {
    category: "Quality",
    modules: ["testing", "code-style", "documentation"],
  },
  {
    category: "Architecture",
    modules: ["api-design", "database", "error-handling"],
  },
  {
    category: "Operations",
    modules: ["security", "logging", "performance", "accessibility", "i18n"],
  },
  {
    category: "Industrial & OT",
    modules: ["industrial"],
  },
];

export function ModulesStep() {
  const { selectedModules, configAxes, techStack, toggleModule, nextStep, prevStep } =
    useWizardStore();

  const selectAll = () => {
    const store = useWizardStore.getState();
    store.setSelectedModules([...ALL_MODULES]);
  };

  const selectNone = () => {
    const store = useWizardStore.getState();
    store.setSelectedModules([]);
  };

  const selectRecommended = () => {
    const store = useWizardStore.getState();
    const recommended = getRecommendedModules({
      projectType: configAxes.projectType,
      database: techStack.database,
      infrastructure: techStack.infrastructure,
      clientTarget: configAxes.clientTarget,
    });
    store.setSelectedModules(recommended);
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="mb-1 text-2xl font-bold">Select Modules</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Choose which instruction modules to include.{" "}
            <span className="font-medium">
              {selectedModules.length} of {ALL_MODULES.length}
            </span>{" "}
            selected.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={selectRecommended}
            className="inline-flex items-center gap-1 rounded-md border border-[var(--color-primary)] px-3 py-1.5 text-xs font-medium text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary-light)]"
          >
            <Sparkles className="h-3 w-3" />
            Recommended
          </button>
          <button
            type="button"
            onClick={selectAll}
            className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--color-bg-secondary)]"
          >
            All
          </button>
          <button
            type="button"
            onClick={selectNone}
            className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--color-bg-secondary)]"
          >
            None
          </button>
        </div>
      </div>

      {CATEGORY_GROUPS.map((group) => (
        <div key={group.category} className="mb-6">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            {group.category}
          </h3>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {group.modules.map((moduleId) => {
              const isSelected = selectedModules.includes(moduleId);
              return (
                <button
                  key={moduleId}
                  type="button"
                  onClick={() => toggleModule(moduleId)}
                  className={`group relative rounded-lg border p-4 text-left transition-all ${
                    isSelected
                      ? "border-[var(--color-primary)] bg-[var(--color-primary-light)]"
                      : "border-[var(--color-border)] bg-[var(--color-card)] hover:border-[var(--color-border-hover)] hover:bg-[var(--color-card-hover)]"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div
                        className={`text-sm font-semibold ${
                          isSelected
                            ? "text-[var(--color-primary)]"
                            : ""
                        }`}
                      >
                        {MODULE_LABELS[moduleId]}
                      </div>
                      <div className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
                        {MODULE_DESCRIPTIONS[moduleId]}
                      </div>
                    </div>
                    <div
                      className={`ml-2 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded transition-all ${
                        isSelected
                          ? "bg-[var(--color-primary)] text-white"
                          : "border border-[var(--color-border)]"
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}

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
          disabled={selectedModules.length === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
        >
          Next: Options
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
