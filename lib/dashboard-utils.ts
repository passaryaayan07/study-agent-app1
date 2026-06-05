import { createClient } from "@/lib/supabase";

interface Concept {
  id: string;
  subject: string;
  concept: string;
  mastery_level: string;
  weak_areas: string[] | null;
  strong_areas: string[] | null;
  next_steps: string[] | null;
  updated_at: string;
}

export async function fetchConcepts(): Promise<Concept[]> {
  const supabase = createClient();

  if (!supabase) {
    console.warn(
      "Supabase client not available in fetchConcepts. Returning empty concept list.",
    );
    return [];
  }

  const { data, error } = await supabase
    .from("concepts")
    .select("*")
    .order("last_updated", { ascending: false });

  if (error) {
    console.error("Error fetching concepts:", error);
    return [];
  }

  return data || [];
}

export function getMasteryScore(level: string | null): number {
  const scores: { [key: string]: number } = {
    Strong: 4,
    Proficient: 3,
    Developing: 2,
    Introduced: 1,
    "In Progress": 0,
  };
  return scores[level || ""] ?? 0;
}

export function getMasteryColor(level: string | null): string {
  const colors: { [key: string]: string } = {
    Strong: "bg-green-900 text-green-200",
    Proficient: "bg-blue-900 text-blue-200",
    Developing: "bg-yellow-900 text-yellow-200",
    Introduced: "bg-gray-700 text-gray-200",
    "In Progress": "bg-red-900 text-red-200",
  };
  return colors[level || ""] ?? "bg-gray-700 text-gray-200";
}

export function getSubjectColor(subject: string | null): string {
  const colors: { [key: string]: string } = {
    Physics: "bg-blue-600",
    Biology: "bg-green-600",
    Mathematics: "bg-purple-600",
    "Computer Science": "bg-orange-600",
    Chemistry: "bg-red-600",
  };
  return colors[subject || ""] ?? "bg-gray-600";
}

export function getSubjectAbrev(subject: string | null): string {
  const abbrevs: { [key: string]: string } = {
    Physics: "PH",
    Biology: "BIO",
    Mathematics: "MATH",
    "Computer Science": "CS",
    Chemistry: "CHEM",
  };
  return abbrevs[subject || ""] ?? subject?.substring(0, 2).toUpperCase() ?? "?";
}
