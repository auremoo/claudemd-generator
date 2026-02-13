import { Command } from "commander";
import { generateCommand } from "./commands/generate.js";
import { detectCommand } from "./commands/detect.js";
import { initCommand } from "./commands/init.js";
import { profileCommand } from "./commands/profile.js";
import { exportCommand } from "./commands/export.js";

export function run(): void {
  const program = new Command();

  program
    .name("claudemd-gen")
    .description("Generate customized CLAUDE.md files for your projects")
    .version("0.1.0");

  program
    .command("generate")
    .alias("g")
    .description("Interactively generate a CLAUDE.md file")
    .option("-p, --profile <name>", "Use a saved profile")
    .option("-o, --output <path>", "Output file path", "./CLAUDE.md")
    .option("-f, --format <format>", "Export format (claude-md, cursorrules, agents-md, windsurfrules)", "claude-md")
    .option("--no-interactive", "Use defaults without prompts")
    .action(generateCommand);

  program
    .command("init")
    .description("Auto-detect project stack and generate CLAUDE.md")
    .option("-d, --dir <path>", "Project directory to scan", ".")
    .option("-o, --output <path>", "Output file path", "./CLAUDE.md")
    .action(initCommand);

  program
    .command("detect")
    .description("Scan a project directory and display detected configuration")
    .option("-d, --dir <path>", "Directory to scan", ".")
    .option("--json", "Output as JSON")
    .action(detectCommand);

  const profile = program
    .command("profile")
    .description("Manage saved profiles");

  profile
    .command("list")
    .alias("ls")
    .description("List all saved profiles")
    .action(async () => {
      const { profileListCommand } = await import("./commands/profile.js");
      await profileListCommand();
    });

  profile
    .command("show <name>")
    .description("Show details of a profile")
    .action(async (name: string) => {
      const { profileShowCommand } = await import("./commands/profile.js");
      await profileShowCommand(name);
    });

  profile
    .command("delete <name>")
    .description("Delete a saved profile")
    .action(async (name: string) => {
      const { profileDeleteCommand } = await import("./commands/profile.js");
      await profileDeleteCommand(name);
    });

  program
    .command("export")
    .description("Convert a CLAUDE.md to another format")
    .argument("<input>", "Input file path")
    .option("-f, --format <format>", "Target format (cursorrules, agents-md, windsurfrules)", "cursorrules")
    .option("-o, --output <path>", "Output file path")
    .action(exportCommand);

  program.parse();
}
