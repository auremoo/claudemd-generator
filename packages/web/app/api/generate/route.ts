import { NextResponse } from "next/server";
import { GenerationConfigSchema, generateMarkdown } from "@claudemd-gen/core";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate with Zod schema
    const parseResult = GenerationConfigSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parseResult.error.errors.map((e) => ({
            path: e.path.join("."),
            message: e.message,
          })),
        },
        { status: 400 }
      );
    }

    // Generate using the core library
    const result = await generateMarkdown(parseResult.data);

    return NextResponse.json({
      markdown: result.markdown,
      sections: result.sections,
      metadata: result.metadata,
    });
  } catch (error) {
    console.error("Generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
