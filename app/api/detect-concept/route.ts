import { anthropic } from "@ai-sdk/anthropic";
import { generateText, jsonSchema, Output } from "ai";
import { NextResponse } from "next/server";

const conceptExtractionSchema = jsonSchema<{ subject: string; concept: string }>(
  {
    type: "object",
    properties: {
      subject: { type: "string" },
      concept: { type: "string" },
    },
    required: ["subject", "concept"],
    additionalProperties: false,
  },
);

interface DetectConceptRequestBody {
  userMessage: string;
}

export async function POST(request: Request) {
  let body: DetectConceptRequestBody;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { userMessage } = body;

  if (!userMessage || typeof userMessage !== "string") {
    return NextResponse.json(
      { error: "userMessage is required" },
      { status: 400 },
    );
  }

  try {
    const { output } = await generateText({
      model: anthropic("claude-haiku-4-5-20251001"),
      output: Output.object({
        schema: conceptExtractionSchema,
      }),
      prompt: `Extract the academic subject and specific concept the user wants to study from this message. If the message is not about studying or learning a concept, return empty strings for both fields.

Message: ${userMessage}`,
    });

    return NextResponse.json({
      subject: output?.subject ?? "",
      concept: output?.concept ?? "",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to detect concept";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
