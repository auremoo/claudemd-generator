import { readFileSync } from "fs";
import { join } from "path";
import { glob } from "glob";
import type { Infrastructure } from "../../config/types.js";
import type { InfraDetection, DetectedTool } from "../types.js";

export async function detectInfrastructure(rootDir: string): Promise<InfraDetection> {
  const tools: DetectedTool[] = [];
  let bestMatch: { infrastructure: Infrastructure; confidence: number } | null = null;

  // Docker
  const dockerfiles = await glob("Dockerfile*", { cwd: rootDir, maxDepth: 1 });
  const composeFiles = await glob("docker-compose*.{yml,yaml}", { cwd: rootDir, maxDepth: 1 });
  if (dockerfiles.length > 0 || composeFiles.length > 0) {
    tools.push({ name: "docker", configFile: dockerfiles[0] ?? composeFiles[0]! });
    if (!bestMatch) bestMatch = { infrastructure: "docker", confidence: 0.9 };
  }

  // Kubernetes
  const k8sFiles = await glob("**/k8s/**/*.{yml,yaml}", { cwd: rootDir, maxDepth: 3 });
  const helmFiles = await glob("**/Chart.yaml", { cwd: rootDir, maxDepth: 3 });
  if (k8sFiles.length > 0 || helmFiles.length > 0) {
    tools.push({ name: "kubernetes", configFile: k8sFiles[0] ?? helmFiles[0]! });
    bestMatch = { infrastructure: "kubernetes", confidence: 0.95 };
  }

  // Vercel
  const vercelFiles = await glob("vercel.json", { cwd: rootDir, maxDepth: 1 });
  if (vercelFiles.length > 0) {
    tools.push({ name: "vercel", configFile: vercelFiles[0]! });
    bestMatch = { infrastructure: "vercel", confidence: 0.95 };
  }

  // Check next.config for Vercel hints
  const nextConfigs = await glob("next.config.*", { cwd: rootDir, maxDepth: 1 });
  if (nextConfigs.length > 0 && !bestMatch) {
    bestMatch = { infrastructure: "vercel", confidence: 0.6 };
  }

  // Netlify
  const netlifyFiles = await glob("netlify.toml", { cwd: rootDir, maxDepth: 1 });
  if (netlifyFiles.length > 0) {
    tools.push({ name: "netlify", configFile: netlifyFiles[0]! });
    bestMatch = { infrastructure: "netlify", confidence: 0.95 };
  }

  // Terraform (AWS/Azure/GCP)
  const terraformFiles = await glob("**/*.tf", { cwd: rootDir, maxDepth: 2 });
  if (terraformFiles.length > 0) {
    tools.push({ name: "terraform", configFile: terraformFiles[0]! });
    const cloud = detectCloudFromTerraform(rootDir, terraformFiles[0]!);
    if (cloud) bestMatch = { infrastructure: cloud, confidence: 0.9 };
  }

  // AWS specific
  const samFiles = await glob("template.{yml,yaml}", { cwd: rootDir, maxDepth: 1 });
  const cdkFiles = await glob("cdk.json", { cwd: rootDir, maxDepth: 1 });
  if (samFiles.length > 0 || cdkFiles.length > 0) {
    tools.push({ name: "aws", configFile: samFiles[0] ?? cdkFiles[0]! });
    bestMatch = { infrastructure: "aws", confidence: 0.9 };
  }

  // Azure
  const azureFiles = await glob("azure-pipelines.yml", { cwd: rootDir, maxDepth: 1 });
  const bicepFiles = await glob("**/*.bicep", { cwd: rootDir, maxDepth: 2 });
  if (azureFiles.length > 0 || bicepFiles.length > 0) {
    tools.push({ name: "azure", configFile: azureFiles[0] ?? bicepFiles[0]! });
    if (!bestMatch || bestMatch.infrastructure === "docker") {
      bestMatch = { infrastructure: "azure", confidence: 0.85 };
    }
  }

  // Fly.io
  const flyFiles = await glob("fly.toml", { cwd: rootDir, maxDepth: 1 });
  if (flyFiles.length > 0) {
    tools.push({ name: "fly", configFile: flyFiles[0]! });
    bestMatch = { infrastructure: "fly", confidence: 0.95 };
  }

  // Railway
  const railwayFiles = await glob("railway.json", { cwd: rootDir, maxDepth: 1 });
  if (railwayFiles.length > 0) {
    tools.push({ name: "railway", configFile: railwayFiles[0]! });
    bestMatch = { infrastructure: "railway", confidence: 0.95 };
  }

  return {
    infrastructure: bestMatch?.infrastructure ?? null,
    confidence: bestMatch?.confidence ?? 0,
    tools,
  };
}

function detectCloudFromTerraform(rootDir: string, tfFile: string): Infrastructure | null {
  try {
    const content = readFileSync(join(rootDir, tfFile), "utf-8");
    if (content.includes("aws_")) return "aws";
    if (content.includes("azurerm_")) return "azure";
    if (content.includes("google_")) return "gcp";
    return null;
  } catch {
    return null;
  }
}
