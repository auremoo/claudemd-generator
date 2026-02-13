"use client";

import { useState } from "react";
import { useWizardStore, type CustomSectionEntry } from "@/lib/store";
import { ArrowLeft, ArrowRight, Plus, Trash2 } from "lucide-react";

export function CustomSectionsStep() {
  const { customSections, addCustomSection, removeCustomSection, nextStep, prevStep } =
    useWizardStore();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [position, setPosition] = useState<CustomSectionEntry["position"]>("after-modules");

  const handleAdd = () => {
    if (!title.trim() || !content.trim()) return;
    addCustomSection({ title: title.trim(), content: content.trim(), position });
    setTitle("");
    setContent("");
    setPosition("after-modules");
  };

  return (
    <div>
      <h2 className="mb-1 text-2xl font-bold">Custom Sections</h2>
      <p className="mb-6 text-sm text-[var(--color-text-secondary)]">
        Add your own custom sections to the generated document. This step is optional.
      </p>

      {/* Add Form */}
      <div
        className="rounded-lg border p-5"
        style={{
          borderColor: "var(--color-border)",
          backgroundColor: "var(--color-card)",
        }}
      >
        <h3 className="mb-4 text-sm font-semibold">Add a Section</h3>
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--color-text-secondary)]">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Deployment Checklist"
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--color-text-secondary)]">
              Position
            </label>
            <select
              value={position}
              onChange={(e) =>
                setPosition(e.target.value as CustomSectionEntry["position"])
              }
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
            >
              <option value="before-modules">Before Modules</option>
              <option value="after-modules">After Modules</option>
              <option value="end">End of Document</option>
            </select>
          </div>
        </div>
        <div className="mb-4">
          <label className="mb-1.5 block text-xs font-medium text-[var(--color-text-secondary)]">
            Content (Markdown)
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your section content in Markdown..."
            rows={5}
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!title.trim() || !content.trim()}
          className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add Section
        </button>
      </div>

      {/* Existing Custom Sections */}
      {customSections.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-3 text-sm font-semibold">
            Added Sections ({customSections.length})
          </h3>
          <div className="space-y-2">
            {customSections.map((section, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-lg border px-4 py-3"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-card)",
                }}
              >
                <div>
                  <div className="text-sm font-medium">{section.title}</div>
                  <div className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                    Position: {section.position} &middot;{" "}
                    {section.content.length} characters
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeCustomSection(index)}
                  className="rounded-md p-1.5 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-danger)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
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
          Next: Review
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
