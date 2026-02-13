# Plugin Development Guide

## Overview

Plugins extend claudemd-gen with custom templates, Handlebars helpers, detectors, and export formats. Plugins are loaded from `~/.claudemd-gen/plugins/`.

## Creating a Plugin

Create a `.js` or `.mjs` file in your plugins directory:

```bash
mkdir -p ~/.claudemd-gen/plugins
```

### Basic Plugin

```javascript
// ~/.claudemd-gen/plugins/my-company.mjs

export default {
  name: "my-company",
  version: "1.0.0",
  description: "Company-specific CLAUDE.md sections",

  templates: [
    {
      id: "company-standards",
      name: "Company Standards",
      category: "standards",
      content: `## Company Standards

### Code Review Policy
- All PRs require approval from at least one senior developer
- Security-sensitive changes require security team review
- Database migrations require DBA review

### Communication
- Use Slack #engineering for technical discussions
- Post deployment notifications in #releases
- Escalate incidents to #incidents with severity classification
`,
      frontmatter: {
        order: 5,
        compatibleWith: "all",
      },
    },
  ],
};
```

## Plugin Interface

```typescript
interface ClaudemdPlugin {
  name: string;           // Unique plugin name
  version: string;        // Semantic version
  description?: string;   // Optional description

  // Optional lifecycle hook
  onRegister?(context: PluginContext): void | Promise<void>;

  // Custom template sections
  templates?: PluginTemplate[];

  // Custom Handlebars helpers
  helpers?: Record<string, (...args: unknown[]) => unknown>;

  // Additional auto-detectors
  detectors?: PluginDetector[];

  // Additional export formats
  exporters?: Exporter[];
}
```

## Adding Templates

```javascript
export default {
  name: "my-plugin",
  version: "1.0.0",
  templates: [
    {
      id: "team-agreements",
      name: "Team Agreements",
      category: "standards",
      content: `## Team Working Agreements

### Pairing
- Pair on complex features and bug investigations
- Driver/navigator rotation every 30 minutes

### Meetings
- Daily standup: 9:15 AM, 15 minutes max
- Sprint planning: Monday 10 AM
- Retro: Friday 3 PM
`,
      frontmatter: {
        order: 3,
        requires: [],
        compatibleWith: "all",
      },
    },
  ],
};
```

## Adding Handlebars Helpers

```javascript
export default {
  name: "helpers-plugin",
  version: "1.0.0",
  helpers: {
    // Use in templates: {{capitalize text}}
    capitalize: (str) =>
      typeof str === "string"
        ? str.charAt(0).toUpperCase() + str.slice(1)
        : str,

    // Use in templates: {{#ifProd}}...{{/ifProd}}
    ifProd: function (options) {
      if (options.data.root.infrastructure !== "none") {
        return options.fn(this);
      }
      return options.inverse(this);
    },

    // Use in templates: {{join array ", "}}
    join: (arr, sep) =>
      Array.isArray(arr) ? arr.join(sep) : "",
  },
};
```

## Adding Detectors

```javascript
import { existsSync, readFileSync } from "fs";
import { join } from "path";

export default {
  name: "nx-detector",
  version: "1.0.0",
  detectors: [
    {
      name: "nx-monorepo",
      async detect(rootDir) {
        const nxPath = join(rootDir, "nx.json");
        if (!existsSync(nxPath)) return {};

        return {
          suggestedModules: ["ci-cd", "code-style", "testing"],
          detectedTools: [{ name: "nx", configFile: "nx.json" }],
        };
      },
    },
  ],
};
```

## Adding Export Formats

```javascript
export default {
  name: "custom-exporter",
  version: "1.0.0",
  exporters: [
    {
      formatId: "notion",
      formatName: "Notion Page",
      fileName: "CLAUDE-notion.md",
      transform(sections, config) {
        const parts = [];
        parts.push(`# ${config.projectName ?? "Project"} — AI Instructions`);
        parts.push("");
        parts.push("> Imported from claudemd-gen");
        parts.push("");

        for (const section of sections) {
          if (section.content.trim()) {
            // Notion-specific formatting
            parts.push(section.content);
            parts.push("");
          }
        }

        return parts.join("\n");
      },
    },
  ],
};
```

## Plugin Loading

Plugins are automatically loaded from `~/.claudemd-gen/plugins/` when:
- The CLI starts
- The web app initializes
- The core `generateMarkdown()` function is called

To verify your plugin is loaded:

```bash
claudemd-gen detect
# Your plugin's detectors will run alongside built-in ones
```

## Best Practices

1. **Use unique names** — Prefix with your company/org name
2. **Version your plugins** — Follow semver
3. **Keep templates focused** — One concern per template
4. **Test locally** — Generate a CLAUDE.md and verify your plugin's output
5. **Document helpers** — Include usage examples in comments
