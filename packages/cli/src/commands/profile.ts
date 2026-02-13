import * as p from "@clack/prompts";

export async function profileCommand(): Promise<void> {
  p.log.info("Profile management — use subcommands: list, show, delete");
}

export async function profileListCommand(): Promise<void> {
  p.intro("claudemd-gen — Profiles");
  // Phase 4 will implement full profile listing from SQLite
  p.log.info("No profiles saved yet.");
  p.log.info("Generate a CLAUDE.md and save it as a profile to get started.");
  p.outro("");
}

export async function profileShowCommand(name: string): Promise<void> {
  p.intro("claudemd-gen — Profile Details");
  p.log.info(`Profile "${name}" — not yet implemented (Phase 4).`);
  p.outro("");
}

export async function profileDeleteCommand(name: string): Promise<void> {
  p.intro("claudemd-gen — Delete Profile");
  p.log.info(`Delete "${name}" — not yet implemented (Phase 4).`);
  p.outro("");
}
