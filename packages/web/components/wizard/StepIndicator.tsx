"use client";

import { useWizardStore } from "@/lib/store";
import { Check } from "lucide-react";

const STEPS = [
  { number: 1, label: "Context" },
  { number: 2, label: "Tech Stack" },
  { number: 3, label: "Modules" },
  { number: 4, label: "Options" },
  { number: 5, label: "Custom" },
  { number: 6, label: "Review" },
];

export function StepIndicator() {
  const { currentStep, setStep } = useWizardStore();

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {STEPS.map((step, index) => {
          const isCompleted = currentStep > step.number;
          const isCurrent = currentStep === step.number;
          const isClickable = step.number < currentStep;

          return (
            <div key={step.number} className="flex flex-1 items-center">
              <button
                type="button"
                onClick={() => isClickable && setStep(step.number)}
                disabled={!isClickable}
                className={`flex flex-col items-center gap-1.5 transition-all ${
                  isClickable ? "cursor-pointer" : "cursor-default"
                }`}
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-all ${
                    isCompleted
                      ? "bg-[var(--color-success)] text-white"
                      : isCurrent
                        ? "bg-[var(--color-primary)] text-white shadow-lg"
                        : "border-2 border-[var(--color-border)] text-[var(--color-text-muted)]"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    step.number
                  )}
                </div>
                <span
                  className={`text-xs font-medium ${
                    isCurrent
                      ? "text-[var(--color-primary)]"
                      : isCompleted
                        ? "text-[var(--color-success)]"
                        : "text-[var(--color-text-muted)]"
                  }`}
                >
                  {step.label}
                </span>
              </button>
              {index < STEPS.length - 1 && (
                <div
                  className="mx-2 h-0.5 flex-1"
                  style={{
                    backgroundColor: isCompleted
                      ? "var(--color-success)"
                      : "var(--color-border)",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
