import { create } from "zustand";
import type {
  ModuleId,
  BusinessDomain,
  ProjectType,
  TeamSize,
  ClientTarget,
  Language,
  Framework,
  Database,
  Infrastructure,
} from "@claudemd-gen/core/browser";
import { DEFAULT_MODULES } from "@claudemd-gen/core/browser";

export interface ConfigAxes {
  domain: BusinessDomain;
  projectType: ProjectType;
  teamSize: TeamSize;
  clientTarget: ClientTarget;
}

export interface TechStack {
  language: Language;
  framework: Framework;
  database: Database;
  infrastructure: Infrastructure;
}

export interface OutputOptions {
  includeVersion: boolean;
  includeGeneratedDate: boolean;
  includeTableOfContents: boolean;
  updatePolicy: "manual" | "on-change" | "scheduled" | "none";
  changelogInFile: boolean;
}

export interface CustomSectionEntry {
  title: string;
  content: string;
  position: "before-modules" | "after-modules" | "end";
}

export interface GeneratedResult {
  markdown: string;
  metadata: {
    generatedAt: string;
    moduleCount: number;
    templateVersion: string;
  };
  sections: Array<{
    id: string;
    name: string;
    category: string;
    content: string;
    order: number;
  }>;
}

interface WizardState {
  // State
  currentStep: number;
  configAxes: ConfigAxes;
  techStack: TechStack;
  selectedModules: ModuleId[];
  moduleOptions: Record<string, Record<string, unknown>>;
  outputOptions: OutputOptions;
  customSections: CustomSectionEntry[];
  generatedResult: GeneratedResult | null;
  isGenerating: boolean;
  error: string | null;

  // Actions
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setConfigAxes: (axes: Partial<ConfigAxes>) => void;
  setTechStack: (stack: Partial<TechStack>) => void;
  setSelectedModules: (modules: ModuleId[]) => void;
  toggleModule: (moduleId: ModuleId) => void;
  setModuleOptions: (
    moduleId: string,
    options: Record<string, unknown>
  ) => void;
  setOutputOptions: (options: Partial<OutputOptions>) => void;
  addCustomSection: (section: CustomSectionEntry) => void;
  removeCustomSection: (index: number) => void;
  generate: () => Promise<void>;
  reset: () => void;
}

const initialState = {
  currentStep: 1,
  configAxes: {
    domain: "general" as BusinessDomain,
    projectType: "webapp" as ProjectType,
    teamSize: "small" as TeamSize,
    clientTarget: "startup" as ClientTarget,
  },
  techStack: {
    language: "typescript" as Language,
    framework: "nextjs" as Framework,
    database: "postgresql" as Database,
    infrastructure: "vercel" as Infrastructure,
  },
  selectedModules: [...DEFAULT_MODULES] as ModuleId[],
  moduleOptions: {} as Record<string, Record<string, unknown>>,
  outputOptions: {
    includeVersion: true,
    includeGeneratedDate: true,
    includeTableOfContents: false,
    updatePolicy: "manual" as const,
    changelogInFile: false,
  },
  customSections: [] as CustomSectionEntry[],
  generatedResult: null as GeneratedResult | null,
  isGenerating: false,
  error: null as string | null,
};

export const useWizardStore = create<WizardState>((set, get) => ({
  ...initialState,

  setStep: (step: number) => set({ currentStep: step }),

  nextStep: () =>
    set((state) => ({
      currentStep: Math.min(state.currentStep + 1, 6),
    })),

  prevStep: () =>
    set((state) => ({
      currentStep: Math.max(state.currentStep - 1, 1),
    })),

  setConfigAxes: (axes: Partial<ConfigAxes>) =>
    set((state) => ({
      configAxes: { ...state.configAxes, ...axes },
    })),

  setTechStack: (stack: Partial<TechStack>) =>
    set((state) => ({
      techStack: { ...state.techStack, ...stack },
    })),

  setSelectedModules: (modules: ModuleId[]) =>
    set({ selectedModules: modules }),

  toggleModule: (moduleId: ModuleId) =>
    set((state) => {
      const exists = state.selectedModules.includes(moduleId);
      return {
        selectedModules: exists
          ? state.selectedModules.filter((m) => m !== moduleId)
          : [...state.selectedModules, moduleId],
      };
    }),

  setModuleOptions: (moduleId: string, options: Record<string, unknown>) =>
    set((state) => ({
      moduleOptions: {
        ...state.moduleOptions,
        [moduleId]: { ...state.moduleOptions[moduleId], ...options },
      },
    })),

  setOutputOptions: (options: Partial<OutputOptions>) =>
    set((state) => ({
      outputOptions: { ...state.outputOptions, ...options },
    })),

  addCustomSection: (section: CustomSectionEntry) =>
    set((state) => ({
      customSections: [...state.customSections, section],
    })),

  removeCustomSection: (index: number) =>
    set((state) => ({
      customSections: state.customSections.filter((_, i) => i !== index),
    })),

  generate: async () => {
    const state = get();
    set({ isGenerating: true, error: null });

    try {
      const body = {
        domain: state.configAxes.domain,
        projectType: state.configAxes.projectType,
        teamSize: state.configAxes.teamSize,
        clientTarget: state.configAxes.clientTarget,
        language: state.techStack.language,
        framework: state.techStack.framework,
        database: state.techStack.database,
        infrastructure: state.techStack.infrastructure,
        modules: state.selectedModules,
        moduleOptions: state.moduleOptions,
        outputOptions: state.outputOptions,
        customSections: state.customSections.map((s, i) => ({
          ...s,
          order: i,
        })),
      };

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Generation failed");
      }

      const result = await res.json();
      set({
        generatedResult: result,
        isGenerating: false,
      });
    } catch (err) {
      set({
        isGenerating: false,
        error: err instanceof Error ? err.message : "Unknown error",
      });
    }
  },

  reset: () => set({ ...initialState }),
}));
