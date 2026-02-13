import * as p from "@clack/prompts";
import { writeFile } from "fs/promises";
import { resolve } from "path";
import { GenerationConfigSchema, generateMarkdown } from "@claudemd-gen/core";
import type { GenerationConfig } from "@claudemd-gen/core";
import {
  promptConfigAxes,
  promptTechStack,
  promptModules,
  promptModuleOptions,
  promptCustomSections,
  promptProfileSave,
} from "../prompts/index.js";

interface GenerateOptions {
  profile?: string;
  output: string;
  format: string;
  interactive: boolean;
}

export async function generateCommand(options: GenerateOptions): Promise<void> {
  p.intro("claudemd-gen — CLAUDE.md Generator");

  let config: Partial<GenerationConfig> = {};

  // Step 1: Load profile if specified
  if (options.profile) {
    p.log.info(`Profile loading will be available after Phase 4.`);
  }

  // Step 2: Configuration axes
  p.log.step("Step 1/5 — Project Context");
  const axes = await promptConfigAxes(config);

  // Step 3: Tech stack
  p.log.step("Step 2/5 — Tech Stack");
  const stack = await promptTechStack({ ...config, ...axes }, axes.projectType);

  // Step 4: Module selection
  p.log.step("Step 3/5 — Modules");
  const modules = await promptModules({ ...config, ...axes, ...stack });

  // Step 5: Per-module options
  p.log.step("Step 4/5 — Module Options");
  const moduleOptions = await promptModuleOptions(modules, axes.projectType);

  // Step 6: Custom sections
  p.log.step("Step 5/5 — Custom Sections");
  const customSections = await promptCustomSections();

  // Step 7: Optional metadata
  const projectName = await p.text({
    message: "Project name (optional):",
    placeholder: "my-awesome-project",
  });

  const projectDescription = await p.text({
    message: "Project description (optional):",
    placeholder: "A brief description of the project",
  });

  // Step 8: Assemble full config
  const fullConfig = GenerationConfigSchema.parse({
    ...axes,
    ...stack,
    modules,
    moduleOptions,
    customSections,
    projectName: p.isCancel(projectName) ? undefined : (projectName as string) || undefined,
    projectDescription: p.isCancel(projectDescription)
      ? undefined
      : (projectDescription as string) || undefined,
  });

  // Step 9: Generate
  const spinner = p.spinner();
  spinner.start("Generating CLAUDE.md...");

  try {
    const result = await generateMarkdown(fullConfig);
    spinner.stop("Generated successfully!");

    // Step 10: Preview (first 20 lines)
    const previewLines = result.markdown.split("\n").slice(0, 20).join("\n");
    p.note(previewLines + "\n...", "Preview (first 20 lines)");

    // Step 11: Write file
    const outputPath = resolve(options.output);
    await writeFile(outputPath, result.markdown, "utf-8");
    p.log.success(`Written to ${outputPath}`);

    // Step 12: Stats
    p.log.info(
      `Stats: ${result.sections.length} sections, ${result.markdown.split("\n").length} lines, ${result.metadata.moduleCount} modules`,
    );

    // Step 13: Offer to save as profile
    const profileResult = await promptProfileSave(fullConfig);
    if (profileResult.save && profileResult.name) {
      p.log.info(`Profile saving will be available after Phase 4. Name: "${profileResult.name}"`);
    }
  } catch (error) {
    spinner.stop("Generation failed!");
    p.log.error(error instanceof Error ? error.message : "Unknown error");
    process.exit(1);
  }

  p.outro("Done! Your CLAUDE.md is ready.");
}
