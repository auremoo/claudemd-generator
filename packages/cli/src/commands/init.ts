import * as p from "@clack/prompts";
import { generateCommand } from "./generate.js";

interface InitOptions {
  dir: string;
  output: string;
}

export async function initCommand(options: InitOptions): Promise<void> {
  p.intro("claudemd-gen — Quick Init");

  p.log.info(`Scanning ${options.dir} for project configuration...`);

  // Phase 5 will add real detection here
  // For now, fall through to the generate command
  p.log.warn("Auto-detection not yet available. Falling back to interactive mode.");

  await generateCommand({
    output: options.output,
    format: "claude-md",
    interactive: true,
  });
}
