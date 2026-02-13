import { glob } from "glob";
import type { ModuleId } from "../../config/types.js";
import type { DetectedTool } from "../types.js";

interface ToolMapping {
  patterns: string[];
  module: ModuleId;
  toolName: string;
}

const TOOL_MAPPINGS: ToolMapping[] = [
  // Code style
  { patterns: [".eslintrc*", "eslint.config.*", ".eslintrc.{js,cjs,mjs,json}"], module: "code-style", toolName: "eslint" },
  { patterns: [".prettierrc*", "prettier.config.*"], module: "code-style", toolName: "prettier" },
  { patterns: ["biome.json", "biome.jsonc"], module: "code-style", toolName: "biome" },
  { patterns: ["ruff.toml", "pyproject.toml"], module: "code-style", toolName: "ruff" },
  { patterns: [".editorconfig"], module: "code-style", toolName: "editorconfig" },

  // Testing
  { patterns: ["jest.config.*", "jest.setup.*"], module: "testing", toolName: "jest" },
  { patterns: ["vitest.config.*"], module: "testing", toolName: "vitest" },
  { patterns: ["playwright.config.*"], module: "testing", toolName: "playwright" },
  { patterns: ["cypress.config.*", "cypress/**"], module: "testing", toolName: "cypress" },
  { patterns: ["pytest.ini", "conftest.py", "tox.ini"], module: "testing", toolName: "pytest" },

  // CI/CD
  { patterns: [".github/workflows/*.yml", ".github/workflows/*.yaml"], module: "ci-cd", toolName: "github-actions" },
  { patterns: [".gitlab-ci.yml"], module: "ci-cd", toolName: "gitlab-ci" },
  { patterns: ["azure-pipelines.yml"], module: "ci-cd", toolName: "azure-devops" },
  { patterns: ["Jenkinsfile"], module: "ci-cd", toolName: "jenkins" },
  { patterns: [".circleci/**"], module: "ci-cd", toolName: "circleci" },

  // Documentation
  { patterns: ["CHANGELOG.md", "CHANGELOG*"], module: "documentation", toolName: "changelog" },
  { patterns: ["docs/adr/**", "adr/**"], module: "documentation", toolName: "adr" },
  { patterns: ["typedoc.json", "typedoc.config.*"], module: "documentation", toolName: "typedoc" },
  { patterns: ["jsdoc.json", ".jsdoc.*"], module: "documentation", toolName: "jsdoc" },

  // i18n
  { patterns: ["i18n/**", "locales/**", "translations/**", "public/locales/**"], module: "i18n", toolName: "i18n" },

  // Security
  { patterns: [".snyk", ".npmrc"], module: "security", toolName: "security-config" },

  // Dependencies
  { patterns: [".dependabot/**", ".github/dependabot.yml"], module: "dependencies", toolName: "dependabot" },
  { patterns: ["renovate.json*", ".renovaterc*"], module: "dependencies", toolName: "renovate" },

  // Git
  { patterns: [".husky/**", ".commitlintrc*", "commitlint.config.*"], module: "git", toolName: "git-hooks" },

  // Accessibility
  { patterns: [".axe*", "pa11y*"], module: "accessibility", toolName: "a11y-testing" },
];

export async function detectTooling(rootDir: string): Promise<{
  modules: ModuleId[];
  tools: DetectedTool[];
}> {
  const detectedModules = new Set<ModuleId>();
  const tools: DetectedTool[] = [];

  for (const mapping of TOOL_MAPPINGS) {
    for (const pattern of mapping.patterns) {
      const matches = await glob(pattern, { cwd: rootDir, maxDepth: 3 });
      if (matches.length > 0) {
        detectedModules.add(mapping.module);
        tools.push({ name: mapping.toolName, configFile: matches[0]! });
        break; // One match per mapping is enough
      }
    }
  }

  return {
    modules: [...detectedModules],
    tools,
  };
}
