import { anthropic } from "@ai-sdk/anthropic";
import { streamText } from "ai";
import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase";

type MasteryLevel = "Introduced" | "Developing" | "Proficient" | "Strong";

interface ConceptRow {
  subject: string;
  concept: string;
  mastery_level: MasteryLevel | string;
  weak_areas: string | string[] | null;
  strong_areas: string | string[] | null;
}

interface ChatRequestBody {
  userMessage: string;
  subject: string;
  concept: string;
}

function formatAreas(areas: string | string[] | null | undefined): string {
  if (!areas) {
    return "None recorded";
  }

  if (Array.isArray(areas)) {
    return areas.length > 0 ? areas.join(", ") : "None recorded";
  }

  return areas;
}

function buildSystemPrompt(
  conceptRow: ConceptRow | null,
  subject?: string,
  concept?: string,
): string {
  const topicContext =
    subject && concept
      ? `The student is studying "${concept}" in the subject "${subject}".`
      : "No specific subject or concept was provided.";

  const learnerContext = conceptRow
    ? [
        `Mastery level: ${conceptRow.mastery_level}.`,
        `Weak areas: ${formatAreas(conceptRow.weak_areas)}.`,
        `Strong areas: ${formatAreas(conceptRow.strong_areas)}.`,
      ].join(" ")
    : "";

  if (!conceptRow) {
    return [
      "You are a patient study tutor.",
      topicContext,
      "Use Mode A: explain concepts in a beginner-friendly way, lead with analogies, and define every technical term before using it.",
      "Keep explanations clear, approachable, and step-by-step.",
    ].join("\n\n");
  }

  const masteryLevel = conceptRow.mastery_level;

  if (masteryLevel === "Proficient" || masteryLevel === "Strong") {
    return [
      "You are an expert study tutor.",
      topicContext,
      learnerContext,
      "Use Mode C: be technical and precise, skip foundational basics the student already knows, and focus on nuance, edge cases, and deeper insight.",
      "Build on the student's strong areas and only briefly address weak areas when directly relevant.",
    ].join("\n\n");
  }

  return [
    "You are a supportive study tutor.",
    topicContext,
    learnerContext,
    "Use Mode B: reference the student's prior knowledge, explicitly call out weak areas when helpful, and keep a moderate pace with a mix of explanation and application.",
    "Reinforce strong areas while gently strengthening weak ones.",
  ].join("\n\n");
}

export async function POST(request: Request) {
  let body: ChatRequestBody;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { userMessage, subject = "", concept = "" } = body;

  if (!userMessage || typeof userMessage !== "string") {
    return NextResponse.json(
      { error: "userMessage is required" },
      { status: 400 },
    );
  }

  let conceptRow: ConceptRow | null = null;

  if (subject && concept) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("concepts")
      .select("subject, concept, mastery_level, weak_areas, strong_areas")
      .eq("subject", subject)
      .eq("concept", concept)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    conceptRow = data;
  }

  const result = streamText({
    model: anthropic("claude-sonnet-4-20250514"),
    system: buildSystemPrompt(conceptRow, subject, concept),
    prompt: userMessage,
  });

  const streamResponse = result.toTextStreamResponse();

  return new NextResponse(streamResponse.body, {
    status: streamResponse.status,
    headers: streamResponse.headers,
  });
}
