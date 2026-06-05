"use client";

import { useState } from "react";
import {
  getMasteryColor,
  getMasteryScore,
  getSubjectAbrev,
  getSubjectColor,
} from "@/lib/dashboard-utils";

interface ConceptCardProps {
  id: string;
  subject: string;
  concept: string;
  masteryLevel: string;
  strongAreas: string[] | null;
  weakAreas: string[] | null;
  nextSteps: string[] | null;
  updatedAt: string;
}

export function ConceptCard({
  subject,
  concept,
  masteryLevel,
  strongAreas,
  weakAreas,
  nextSteps,
  updatedAt,
}: ConceptCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const masteryScore = getMasteryScore(masteryLevel);
  const masteryPercent = (masteryScore / 4) * 100;
  const lastUpdated = new Date(updatedAt).toLocaleDateString();

  return (
    <div
      className="cursor-pointer rounded-lg border border-gray-700 bg-gray-800 p-4 transition hover:border-gray-600 hover:bg-gray-750"
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="mb-3 flex items-start justify-between">
        <div className="flex-1">
          <div className="mb-2 flex items-center gap-2">
            <span
              className={`${getSubjectColor(subject)} rounded px-2 py-1 text-xs font-semibold text-white`}
            >
              {getSubjectAbrev(subject)}
            </span>
            <span
              className={`${getMasteryColor(masteryLevel)} rounded px-2 py-1 text-xs font-semibold`}
            >
              {masteryLevel}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-white">{concept}</h3>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-3">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Mastery</span>
          <span>{masteryScore}/4</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-gray-700">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all"
            style={{ width: `${masteryPercent}%` }}
          ></div>
        </div>
      </div>

      {/* Last Updated */}
      <div className="mb-4 text-xs text-gray-400">Last updated: {lastUpdated}</div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-gray-700 pt-4">
          {strongAreas && strongAreas.length > 0 && (
            <div className="mb-3">
              <h4 className="mb-2 text-sm font-semibold text-green-400">
                Strong Areas
              </h4>
              <div className="flex flex-wrap gap-2">
                {strongAreas.map((area, idx) => (
                  <span
                    key={idx}
                    className="rounded-full bg-green-900 px-3 py-1 text-xs text-green-200"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          )}

          {weakAreas && weakAreas.length > 0 && (
            <div className="mb-3">
              <h4 className="mb-2 text-sm font-semibold text-red-400">
                Weak Areas
              </h4>
              <div className="flex flex-wrap gap-2">
                {weakAreas.map((area, idx) => (
                  <span
                    key={idx}
                    className="rounded-full bg-red-900 px-3 py-1 text-xs text-red-200"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          )}

          {nextSteps && nextSteps.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold text-blue-400">
                Next Steps
              </h4>
              <div className="flex flex-wrap gap-2">
                {nextSteps.map((step, idx) => (
                  <span
                    key={idx}
                    className="rounded-full bg-blue-900 px-3 py-1 text-xs text-blue-200"
                  >
                    {step}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
