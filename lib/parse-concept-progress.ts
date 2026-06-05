export interface ConceptProgress {
  masteryLevel: string;
  overviewGist: string;
  deepDiveGist: string[];
  strongAreas: string[];
  weakAreas: string[];
  nextSteps: string[];
  notes: string;
}

function normalizeProgress(parsed: Record<string, unknown>): ConceptProgress {
  return {
    masteryLevel:
      typeof parsed.masteryLevel === "string" ? parsed.masteryLevel : "Developing",
    overviewGist:
      typeof parsed.overviewGist === "string" ? parsed.overviewGist : "",
    deepDiveGist: toStringArray(parsed.deepDiveGist),
    strongAreas: toStringArray(parsed.strongAreas),
    weakAreas: toStringArray(parsed.weakAreas),
    nextSteps: toStringArray(parsed.nextSteps),
    notes: typeof parsed.notes === "string" ? parsed.notes : "",
  };
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string");
}

function firstParagraph(content: string): string {
  const paragraph = content
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .find(Boolean);

  return paragraph ?? content.trim();
}

function extractSectionContent(content: string, heading: RegExp): string {
  const match = content.match(
    new RegExp(`${heading.source}[\\s:]*\\n+([\\s\\S]*?)(?=\\n##|$)`, "i"),
  );

  return match?.[1]?.trim() ?? "";
}

function extractBulletList(content: string, heading: RegExp): string[] {
  const section = extractSectionContent(content, heading);
  if (!section) {
    return [];
  }

  return section
    .split("\n")
    .map((line) => line.replace(/^[-*•]\s*/, "").trim())
    .filter(Boolean);
}

function extractInlineValue(content: string, pattern: RegExp): string | null {
  const match = content.match(pattern);
  return match?.[1]?.trim() ?? null;
}

export function parseConceptProgress(content: string): ConceptProgress {
  const jsonMatch = content.match(/```json\s*([\s\S]*?)```/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[1]) as Record<string, unknown>;
      return normalizeProgress(parsed);
    } catch {
      // Fall through to heuristic parsing.
    }
  }

  const overviewGist =
    extractSectionContent(content, /##?\s*overview/i) || firstParagraph(content);

  return {
    masteryLevel:
      extractInlineValue(content, /mastery\s*level:?\s*(.+)/i) ?? "Developing",
    overviewGist,
    deepDiveGist: extractBulletList(content, /##?\s*deep dive/i),
    strongAreas: extractBulletList(content, /##?\s*strong areas?/i),
    weakAreas: extractBulletList(content, /##?\s*weak areas?/i),
    nextSteps: extractBulletList(content, /##?\s*next steps?/i),
    notes: extractSectionContent(content, /##?\s*notes?/i),
  };
}
