"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useWizardStore } from "@/lib/store";
import type { ConfigAxes, TechStack, CustomSectionEntry } from "@/lib/store";
import type { ModuleId } from "@claudemd-gen/core/browser";
import {
  Save,
  Upload,
  Trash2,
  Copy,
  ArrowRight,
  FolderOpen,
  Plus,
} from "lucide-react";

interface SavedProfile {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  configAxes: ConfigAxes;
  techStack: TechStack;
  selectedModules: ModuleId[];
  moduleOptions: Record<string, Record<string, unknown>>;
  customSections: CustomSectionEntry[];
}

const STORAGE_KEY = "claudemd-gen-profiles";

function loadProfiles(): SavedProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveProfiles(profiles: SavedProfile[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
}

function ProfileCard({
  profile,
  onLoad,
  onDuplicate,
  onDelete,
}: {
  profile: SavedProfile;
  onLoad: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const date = new Date(profile.createdAt);
  const moduleCount = profile.selectedModules.length;

  return (
    <div
      className="rounded-xl border p-5 transition-all duration-200 hover:shadow-md"
      style={{
        backgroundColor: "var(--color-card)",
        borderColor: "var(--color-border)",
      }}
    >
      <div className="mb-3 flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-base">{profile.name}</h3>
          {profile.description && (
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              {profile.description}
            </p>
          )}
        </div>
        <span className="text-xs text-[var(--color-text-muted)]">
          {date.toLocaleDateString()}
        </span>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {[
          profile.configAxes.domain,
          profile.configAxes.projectType,
          profile.techStack.language,
          profile.techStack.framework,
        ]
          .filter((v) => v !== "none")
          .map((tag) => (
            <span
              key={tag}
              className="rounded-full px-2 py-0.5 text-xs font-medium"
              style={{
                backgroundColor: "var(--color-primary-light)",
                color: "var(--color-primary)",
              }}
            >
              {tag}
            </span>
          ))}
        <span
          className="rounded-full px-2 py-0.5 text-xs font-medium"
          style={{
            backgroundColor: "var(--color-bg-secondary)",
            color: "var(--color-text-secondary)",
          }}
        >
          {moduleCount} modules
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onLoad}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white transition-colors"
          style={{ backgroundColor: "var(--color-primary)" }}
        >
          <Upload className="h-3.5 w-3.5" />
          Load into Wizard
        </button>
        <button
          type="button"
          onClick={onDuplicate}
          className="inline-flex items-center justify-center rounded-lg border border-[var(--color-border)] p-2 text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-bg-secondary)]"
          title="Duplicate"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center justify-center rounded-lg border border-[var(--color-border)] p-2 text-red-500 transition-colors hover:bg-red-50"
          title="Delete"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function ProfilesPage() {
  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [saveDesc, setSaveDesc] = useState("");
  const router = useRouter();

  const {
    configAxes,
    techStack,
    selectedModules,
    moduleOptions,
    customSections,
    setConfigAxes,
    setTechStack,
    setSelectedModules,
    setModuleOptions,
    setStep,
  } = useWizardStore();

  useEffect(() => {
    setProfiles(loadProfiles());
  }, []);

  const handleSave = () => {
    if (!saveName.trim()) return;

    const newProfile: SavedProfile = {
      id: crypto.randomUUID(),
      name: saveName.trim(),
      description: saveDesc.trim(),
      createdAt: new Date().toISOString(),
      configAxes,
      techStack,
      selectedModules,
      moduleOptions,
      customSections,
    };

    const updated = [...profiles, newProfile];
    saveProfiles(updated);
    setProfiles(updated);
    setShowSaveDialog(false);
    setSaveName("");
    setSaveDesc("");
  };

  const handleLoad = (profile: SavedProfile) => {
    setConfigAxes(profile.configAxes);
    setTechStack(profile.techStack);
    setSelectedModules(profile.selectedModules);
    for (const [moduleId, opts] of Object.entries(profile.moduleOptions)) {
      setModuleOptions(moduleId, opts);
    }
    setStep(1);
    router.push("/generate");
  };

  const handleDuplicate = (profile: SavedProfile) => {
    const dup: SavedProfile = {
      ...profile,
      id: crypto.randomUUID(),
      name: `${profile.name} (copy)`,
      createdAt: new Date().toISOString(),
    };
    const updated = [...profiles, dup];
    saveProfiles(updated);
    setProfiles(updated);
  };

  const handleDelete = (id: string) => {
    const updated = profiles.filter((p) => p.id !== id);
    saveProfiles(updated);
    setProfiles(updated);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Profiles</h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Save and reuse your generation configurations.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setShowSaveDialog(true)}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors"
            style={{ backgroundColor: "var(--color-primary)" }}
          >
            <Save className="h-4 w-4" />
            Save Current
          </button>
        </div>
      </div>

      {/* Save Dialog */}
      {showSaveDialog && (
        <div
          className="mb-8 rounded-xl border p-6"
          style={{
            backgroundColor: "var(--color-card)",
            borderColor: "var(--color-primary)",
          }}
        >
          <h3 className="mb-4 text-lg font-semibold">
            Save Current Configuration
          </h3>
          <div className="mb-4">
            <label className="mb-1.5 block text-sm font-medium">
              Profile Name
            </label>
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="e.g., My SCADA Project"
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5 text-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            />
          </div>
          <div className="mb-4">
            <label className="mb-1.5 block text-sm font-medium">
              Description (optional)
            </label>
            <input
              type="text"
              value={saveDesc}
              onChange={(e) => setSaveDesc(e.target.value)}
              placeholder="e.g., WinCC OA + InfluxDB + Docker"
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5 text-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={!saveName.trim()}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50"
              style={{ backgroundColor: "var(--color-primary)" }}
            >
              <Save className="h-4 w-4" />
              Save Profile
            </button>
            <button
              type="button"
              onClick={() => {
                setShowSaveDialog(false);
                setSaveName("");
                setSaveDesc("");
              }}
              className="rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm font-medium transition-colors hover:bg-[var(--color-bg-secondary)]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Profiles List */}
      {profiles.length === 0 ? (
        <div
          className="rounded-xl border p-12 text-center"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-bg-secondary)",
          }}
        >
          <FolderOpen className="mx-auto mb-4 h-12 w-12 text-[var(--color-text-muted)]" />
          <h3 className="mb-2 text-lg font-semibold">No saved profiles</h3>
          <p className="mb-6 text-sm text-[var(--color-text-secondary)]">
            Configure your project in the wizard, then save it as a reusable
            profile.
          </p>
          <button
            type="button"
            onClick={() => router.push("/generate")}
            className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-colors"
            style={{ backgroundColor: "var(--color-primary)" }}
          >
            <Plus className="h-4 w-4" />
            Create in Wizard
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {profiles.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              onLoad={() => handleLoad(profile)}
              onDuplicate={() => handleDuplicate(profile)}
              onDelete={() => handleDelete(profile.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
