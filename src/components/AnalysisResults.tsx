"use client";

import { KeywordAnalysis } from "@/lib/keywords";

interface AnalysisResultsProps {
  analysis: KeywordAnalysis;
  onTailor: () => void;
  isTailoring: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  programming: "Programming Languages",
  frameworks: "Frameworks & Libraries",
  cloud: "Cloud & Infrastructure",
  databases: "Databases",
  tools: "Tools & Platforms",
  data: "Data & AI/ML",
  methodologies: "Methodologies",
  soft_skills: "Soft Skills",
  certifications: "Certifications",
};

function ScoreRing({ percentage }: { percentage: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const getColor = (pct: number) => {
    if (pct >= 75) return { stroke: "#22c55e", bg: "#f0fdf4", text: "#15803d" };
    if (pct >= 50) return { stroke: "#eab308", bg: "#fefce8", text: "#a16207" };
    if (pct >= 25) return { stroke: "#f97316", bg: "#fff7ed", text: "#c2410c" };
    return { stroke: "#ef4444", bg: "#fef2f2", text: "#dc2626" };
  };

  const colors = getColor(percentage);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg className="w-36 h-36 transform -rotate-90" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="8"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={colors.stroke}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold" style={{ color: colors.text }}>
            {percentage}%
          </span>
          <span className="text-xs text-gray-500 mt-0.5">match</span>
        </div>
      </div>
      <p className="text-sm text-gray-600 mt-2 font-medium">
        {percentage >= 75
          ? "Strong match!"
          : percentage >= 50
          ? "Good foundation"
          : percentage >= 25
          ? "Needs improvement"
          : "Significant gaps"}
      </p>
    </div>
  );
}

export default function AnalysisResults({
  analysis,
  onTailor,
  isTailoring,
}: AnalysisResultsProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Score Card */}
      <div className="card">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <ScoreRing percentage={analysis.matchPercentage} />
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Resume Match Analysis
            </h3>
            <p className="text-gray-600 mb-4">
              Your resume matches{" "}
              <span className="font-semibold text-primary-600">
                {analysis.matchedKeywords.length}
              </span>{" "}
              keywords from the job description.{" "}
              {analysis.missingKeywords.length > 0 && (
                <>
                  There are{" "}
                  <span className="font-semibold text-red-600">
                    {analysis.missingKeywords.length}
                  </span>{" "}
                  important keywords missing.
                </>
              )}
            </p>
            <button
              onClick={onTailor}
              disabled={isTailoring}
              className="btn-primary text-base"
            >
              {isTailoring ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  AI is Tailoring Your Resume...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                  Tailor My Resume
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      {Object.keys(analysis.categoryBreakdown).length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Skills Breakdown by Category
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(analysis.categoryBreakdown).map(
              ([category, { matched, missing }]) => (
                <div
                  key={category}
                  className="p-4 rounded-lg border border-gray-100 bg-gray-50"
                >
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">
                    {CATEGORY_LABELS[category] || category}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {matched.map((kw) => (
                      <span
                        key={kw}
                        className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full"
                      >
                        {kw}
                      </span>
                    ))}
                    {missing.map((kw) => (
                      <span
                        key={kw}
                        className="px-2 py-0.5 text-xs font-medium bg-red-100 text-red-700 rounded-full"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Keyword Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Matched Keywords */}
        <div className="card">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            <h3 className="text-base font-semibold text-gray-900">
              Matched Keywords ({analysis.matchedKeywords.length})
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {analysis.matchedKeywords.map((kw) => (
              <span
                key={kw}
                className="px-2.5 py-1 text-xs font-medium bg-green-50 text-green-700 rounded-md border border-green-200"
              >
                {kw}
              </span>
            ))}
            {analysis.matchedKeywords.length === 0 && (
              <p className="text-sm text-gray-400">No matched keywords found</p>
            )}
          </div>
        </div>

        {/* Missing Keywords */}
        <div className="card">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 bg-red-500 rounded-full" />
            <h3 className="text-base font-semibold text-gray-900">
              Missing Keywords ({analysis.missingKeywords.length})
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {analysis.missingKeywords.map((kw) => (
              <span
                key={kw}
                className="px-2.5 py-1 text-xs font-medium bg-red-50 text-red-700 rounded-md border border-red-200"
              >
                {kw}
              </span>
            ))}
            {analysis.missingKeywords.length === 0 && (
              <p className="text-sm text-gray-400">
                No missing keywords - great job!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
