import { Navigation } from "@/app/components/Navigation";
import { ConceptCard } from "@/app/components/ConceptCard";
import { fetchConcepts, getMasteryScore } from "@/lib/dashboard-utils";

export default async function Dashboard() {
  const concepts = await fetchConcepts();

  // Calculate stats
  const totalConcepts = concepts.length;
  const uniqueSubjects = new Set(concepts.map((c) => c.subject)).size;

  const totalMasteryScore = concepts.reduce(
    (sum, c) => sum + getMasteryScore(c.mastery_level),
    0
  );
  const averageMasteryPercent =
    concepts.length > 0 ? Math.round((totalMasteryScore / (concepts.length * 4)) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-900">
      <Navigation />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Stats Row */}
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg bg-gray-800 p-6 border border-gray-700">
            <div className="text-4xl font-bold text-blue-400">{totalConcepts}</div>
            <div className="text-sm text-gray-400">Concepts Studied</div>
          </div>
          <div className="rounded-lg bg-gray-800 p-6 border border-gray-700">
            <div className="text-4xl font-bold text-purple-400">{uniqueSubjects}</div>
            <div className="text-sm text-gray-400">Unique Subjects</div>
          </div>
          <div className="rounded-lg bg-gray-800 p-6 border border-gray-700">
            <div className="text-4xl font-bold text-green-400">{averageMasteryPercent}%</div>
            <div className="text-sm text-gray-400">Average Mastery</div>
          </div>
        </div>

        {/* Concepts Grid */}
        {concepts.length === 0 ? (
          <div className="rounded-lg border border-gray-700 bg-gray-800 p-8 text-center">
            <p className="text-gray-400">
              No concepts yet. Start chatting to add some!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {concepts.map((concept) => (
              <ConceptCard
                key={concept.id}
                id={concept.id}
                subject={concept.subject}
                concept={concept.concept}
                masteryLevel={concept.mastery_level}
                strongAreas={concept.strong_areas}
                weakAreas={concept.weak_areas}
                nextSteps={concept.next_steps}
                updatedAt={concept.updated_at}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
