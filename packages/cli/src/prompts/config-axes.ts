import * as p from "@clack/prompts";
import type { GenerationConfig } from "@claudemd-gen/core";

export async function promptConfigAxes(
  existing?: Partial<GenerationConfig>,
): Promise<Pick<GenerationConfig, "domain" | "projectType" | "teamSize" | "clientTarget">> {
  const result = await p.group(
    {
      domain: () =>
        p.select({
          message: "What is your business domain?",
          initialValue: existing?.domain ?? "general",
          options: [
            { value: "general", label: "General", hint: "No specific domain" },
            { value: "fintech", label: "Fintech", hint: "Banking, payments, trading" },
            { value: "ecommerce", label: "E-Commerce", hint: "Retail, marketplace" },
            { value: "health", label: "Healthcare", hint: "Medical, pharma, wellness" },
            { value: "saas", label: "SaaS", hint: "Software as a Service" },
            { value: "iot", label: "IoT", hint: "Connected devices, embedded" },
            { value: "gaming", label: "Gaming", hint: "Games, interactive media" },
            { value: "education", label: "Education", hint: "EdTech, LMS" },
            { value: "media", label: "Media", hint: "Content, streaming, publishing" },
            { value: "logistics", label: "Logistics", hint: "Supply chain, delivery" },
            { value: "government", label: "Government", hint: "Public sector, civic tech" },
            { value: "industrial", label: "Industrial & OT", hint: "SCADA, HMI, PLC, DCS, IEC 62443" },
          ],
        }),
      projectType: () =>
        p.select({
          message: "What type of project is this?",
          initialValue: existing?.projectType ?? "webapp",
          options: [
            { value: "webapp", label: "Web Application" },
            { value: "api", label: "API / Backend" },
            { value: "mobile", label: "Mobile App" },
            { value: "cli", label: "CLI Tool" },
            { value: "library", label: "Library / SDK" },
            { value: "monorepo", label: "Monorepo" },
            { value: "microservices", label: "Microservices" },
            { value: "desktop", label: "Desktop App" },
            { value: "embedded", label: "Embedded System" },
            { value: "data-pipeline", label: "Data Pipeline" },
            { value: "scada-hmi", label: "SCADA / HMI", hint: "Supervisory control, visualization" },
            { value: "plc-program", label: "PLC / DCS Program", hint: "Controller logic, automation" },
            { value: "industrial-gateway", label: "Industrial Gateway", hint: "Protocol bridge, edge device" },
          ],
        }),
      teamSize: () =>
        p.select({
          message: "What is your team size?",
          initialValue: existing?.teamSize ?? "small",
          options: [
            { value: "solo", label: "Solo Developer", hint: "Just you" },
            { value: "small", label: "Small Team", hint: "2-8 people" },
            { value: "large", label: "Large Team", hint: "9+ people" },
          ],
        }),
      clientTarget: () =>
        p.select({
          message: "Who is the target audience?",
          initialValue: existing?.clientTarget ?? "internal",
          options: [
            { value: "internal", label: "Internal / Company" },
            { value: "open-source", label: "Open Source" },
            { value: "enterprise", label: "Enterprise Client" },
            { value: "startup", label: "Startup" },
          ],
        }),
    },
    {
      onCancel: () => {
        p.cancel("Operation cancelled.");
        process.exit(0);
      },
    },
  );

  return result as Pick<GenerationConfig, "domain" | "projectType" | "teamSize" | "clientTarget">;
}
