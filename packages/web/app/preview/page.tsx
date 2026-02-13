"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useWizardStore } from "@/lib/store";
import { MODULE_LABELS } from "@claudemd-gen/core/browser";
import ReactMarkdown from "react-markdown";
import {
  Copy,
  Download,
  Check,
  ArrowLeft,
  FileText,
  Loader2,
} from "lucide-react";

const EXPORT_FORMATS = [
  { id: "claude-md", name: "CLAUDE.md", fileName: "CLAUDE.md" },
  { id: "agents-md", name: "AGENTS.md", fileName: "AGENTS.md" },
  { id: "cursorrules", name: ".cursorrules", fileName: ".cursorrules" },
  { id: "windsurfrules", name: ".windsurfrules", fileName: ".windsurfrules" },
];

function ExportButton({
  format,
  sections,
  config,
}: {
  format: (typeof EXPORT_FORMATS)[number];
  sections: unknown[];
  config: Record<string, unknown>;
}) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sections,
          config,
          format: format.id,
        }),
      });

      if (!res.ok) throw new Error("Export failed");

      const data = await res.json();
      const blob = new Blob([data.content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = format.fileName;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      console.error("Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      className="flex items-center gap-2 rounded-md border border-[var(--color-border)] px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--color-bg-secondary)] disabled:opacity-50"
    >
      {isExporting ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Download className="h-3.5 w-3.5" />
      )}
      {format.name}
    </button>
  );
}

export default function PreviewPage() {
  const router = useRouter();
  const { generatedResult, configAxes, techStack, selectedModules, reset } =
    useWizardStore();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!generatedResult) {
      router.push("/generate");
    }
  }, [generatedResult, router]);

  if (!generatedResult) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--color-primary)]" />
      </div>
    );
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedResult.markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([generatedResult.markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "CLAUDE.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const buildConfig = () => ({
    domain: configAxes.domain,
    projectType: configAxes.projectType,
    teamSize: configAxes.teamSize,
    clientTarget: configAxes.clientTarget,
    language: techStack.language,
    framework: techStack.framework,
    database: techStack.database,
    infrastructure: techStack.infrastructure,
    modules: selectedModules,
  });

  const handleStartOver = () => {
    reset();
    router.push("/generate");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Top bar */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleStartOver}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border)] px-3 py-2 text-sm font-medium transition-colors hover:bg-[var(--color-bg-secondary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            New Generation
          </button>
          <div className="text-sm text-[var(--color-text-muted)]">
            Generated {generatedResult.metadata.moduleCount} modules on{" "}
            {new Date(generatedResult.metadata.generatedAt).toLocaleDateString()}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border)] px-3 py-2 text-sm font-medium transition-colors hover:bg-[var(--color-bg-secondary)]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[var(--color-success)]" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--color-primary)] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            <Download className="h-4 w-4" />
            Download
          </button>
        </div>
      </div>

      {/* Split view */}
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Left sidebar */}
        <div className="space-y-4">
          {/* Config Summary */}
          <div
            className="rounded-lg border p-4"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-card)",
            }}
          >
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <FileText className="h-4 w-4 text-[var(--color-primary)]" />
              Configuration
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">Domain</span>
                <span className="font-medium capitalize">{configAxes.domain}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">Type</span>
                <span className="font-medium capitalize">{configAxes.projectType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">Team</span>
                <span className="font-medium capitalize">{configAxes.teamSize}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">Stack</span>
                <span className="font-medium">
                  {[techStack.language, techStack.framework]
                    .filter((v) => v !== "none")
                    .join(" + ")}
                </span>
              </div>
            </div>
          </div>

          {/* Modules */}
          <div
            className="rounded-lg border p-4"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-card)",
            }}
          >
            <h3 className="mb-3 text-sm font-semibold">
              Modules ({selectedModules.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {selectedModules.map((m) => (
                <span
                  key={m}
                  className="rounded-full bg-[var(--color-primary-light)] px-2 py-0.5 text-xs font-medium text-[var(--color-primary)]"
                >
                  {MODULE_LABELS[m]}
                </span>
              ))}
            </div>
          </div>

          {/* Export Formats */}
          <div
            className="rounded-lg border p-4"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-card)",
            }}
          >
            <h3 className="mb-3 text-sm font-semibold">Export As</h3>
            <div className="grid grid-cols-2 gap-2">
              {EXPORT_FORMATS.map((format) => (
                <ExportButton
                  key={format.id}
                  format={format}
                  sections={generatedResult.sections}
                  config={buildConfig()}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right side - Markdown Preview */}
        <div
          className="rounded-lg border"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-card)",
          }}
        >
          <div
            className="flex items-center justify-between border-b px-5 py-3"
            style={{ borderColor: "var(--color-border)" }}
          >
            <span className="text-sm font-semibold">Preview</span>
            <span className="text-xs text-[var(--color-text-muted)]">
              {generatedResult.markdown.length.toLocaleString()} characters
            </span>
          </div>
          <div className="markdown-preview max-h-[75vh] overflow-y-auto p-5 sm:p-6">
            <ReactMarkdown>{generatedResult.markdown}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
