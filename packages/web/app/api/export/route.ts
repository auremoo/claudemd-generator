import { NextResponse } from "next/server";
import { getExporter, getAllExporters } from "@claudemd-gen/core";
import type { GenerationConfig } from "@claudemd-gen/core";

interface ExportRequest {
  sections: Array<{
    id: string;
    name: string;
    category: string;
    content: string;
    order: number;
  }>;
  config: GenerationConfig;
  format: string;
}

export async function POST(request: Request) {
  try {
    const body: ExportRequest = await request.json();
    const { sections, config, format } = body;

    if (!sections || !config || !format) {
      return NextResponse.json(
        { error: "Missing required fields: sections, config, format" },
        { status: 400 }
      );
    }

    const exporter = getExporter(format);
    if (!exporter) {
      const available = getAllExporters().map((e) => e.formatId);
      return NextResponse.json(
        {
          error: `Unknown export format: ${format}. Available: ${available.join(", ")}`,
        },
        { status: 400 }
      );
    }

    const content = exporter.transform(sections, config);

    return NextResponse.json({
      content,
      fileName: exporter.fileName,
      formatName: exporter.formatName,
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
