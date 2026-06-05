import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase";

interface SaveConceptRequestBody {
  subject: string;
  concept: string;
  masteryLevel: string;
  overviewGist: string;
  deepDiveGist: string[];
  strongAreas: string[];
  weakAreas: string[];
  nextSteps: string[];
  notes: string;
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

export async function POST(request: Request) {
  let body: SaveConceptRequestBody;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const {
    subject,
    concept,
    masteryLevel,
    overviewGist,
    deepDiveGist,
    strongAreas,
    weakAreas,
    nextSteps,
    notes,
  } = body;

  if (!subject || typeof subject !== "string") {
    return NextResponse.json({ error: "subject is required" }, { status: 400 });
  }

  if (!concept || typeof concept !== "string") {
    return NextResponse.json({ error: "concept is required" }, { status: 400 });
  }

  if (typeof masteryLevel !== "string") {
    return NextResponse.json(
      { error: "masteryLevel must be a string" },
      { status: 400 },
    );
  }

  if (typeof overviewGist !== "string") {
    return NextResponse.json(
      { error: "overviewGist must be a string" },
      { status: 400 },
    );
  }

  if (!isStringArray(deepDiveGist)) {
    return NextResponse.json(
      { error: "deepDiveGist must be an array of strings" },
      { status: 400 },
    );
  }

  if (!isStringArray(strongAreas)) {
    return NextResponse.json(
      { error: "strongAreas must be an array of strings" },
      { status: 400 },
    );
  }

  if (!isStringArray(weakAreas)) {
    return NextResponse.json(
      { error: "weakAreas must be an array of strings" },
      { status: 400 },
    );
  }

  if (!isStringArray(nextSteps)) {
    return NextResponse.json(
      { error: "nextSteps must be an array of strings" },
      { status: 400 },
    );
  }

  if (typeof notes !== "string") {
    return NextResponse.json(
      { error: "notes must be a string" },
      { status: 400 },
    );
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("concepts")
    .upsert(
      {
        subject,
        concept,
        mastery_level: masteryLevel,
        overview_gist: overviewGist,
        deep_dive_gist: deepDiveGist,
        strong_areas: strongAreas,
        weak_areas: weakAreas,
        next_steps: nextSteps,
        notes,
        last_updated: new Date().toISOString(),
      },
      { onConflict: "subject,concept" },
    )
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
