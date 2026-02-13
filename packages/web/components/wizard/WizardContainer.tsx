"use client";

import { useWizardStore } from "@/lib/store";
import { StepIndicator } from "./StepIndicator";
import { ConfigAxesStep } from "./ConfigAxesStep";
import { TechStackStep } from "./TechStackStep";
import { ModulesStep } from "./ModulesStep";
import { ModuleOptionsStep } from "./ModuleOptionsStep";
import { CustomSectionsStep } from "./CustomSectionsStep";
import { ReviewStep } from "./ReviewStep";

export function WizardContainer() {
  const { currentStep } = useWizardStore();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <StepIndicator />

      <div
        className="rounded-xl border p-6 shadow-sm sm:p-8"
        style={{
          borderColor: "var(--color-border)",
          backgroundColor: "var(--color-card)",
        }}
      >
        {currentStep === 1 && <ConfigAxesStep />}
        {currentStep === 2 && <TechStackStep />}
        {currentStep === 3 && <ModulesStep />}
        {currentStep === 4 && <ModuleOptionsStep />}
        {currentStep === 5 && <CustomSectionsStep />}
        {currentStep === 6 && <ReviewStep />}
      </div>
    </div>
  );
}
