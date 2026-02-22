"use client";

import { useState } from "react";
import ResumeUploader from "@/components/ResumeUploader";
import JobDescriptionInput from "@/components/JobDescriptionInput";
import AnalysisResults from "@/components/AnalysisResults";
import TailoredResult from "@/components/TailoredResult";
import { KeywordAnalysis } from "@/lib/keywords";

type Step = "upload" | "analyze" | "results" | "tailored";

export default function Home() {
  const [step, setStep] = useState<Step>("upload");
  const [resumeText, setResumeText] = useState("");
  const [resumeFileName, setResumeFileName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState<KeywordAnalysis | null>(null);
  const [tailoredResume, setTailoredResume] = useState("");
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTailoring, setIsTailoring] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleResumeUpload = (text: string, fileName: string) => {
    setResumeText(text);
    setResumeFileName(fileName);
    setIsParsingResume(false);
    setStep("analyze");
    setError(null);
  };

  const handleAnalyze = async (jd: string) => {
    setJobDescription(jd);
    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, jobDescription: jd }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Analysis failed");
        return;
      }

      setAnalysis(data);
      setStep("results");
    } catch {
      setError("Failed to analyze. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTailor = async () => {
    if (!analysis) return;
    setIsTailoring(true);
    setError(null);

    try {
      const response = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText,
          jobDescription,
          missingKeywords: analysis.missingKeywords,
          matchPercentage: analysis.matchPercentage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Tailoring failed");
        return;
      }

      setTailoredResume(data.tailoredResume);
      setStep("tailored");
    } catch {
      setError("Failed to tailor resume. Please try again.");
    } finally {
      setIsTailoring(false);
    }
  };

  const handleReset = () => {
    setStep("upload");
    setResumeText("");
    setResumeFileName("");
    setJobDescription("");
    setAnalysis(null);
    setTailoredResume("");
    setError(null);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary-600 rounded-lg flex items-center justify-center">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Resume Tailor</h1>
              <p className="text-xs text-gray-500">AI-Powered Resume Optimization</p>
            </div>
          </div>
          {step !== "upload" && (
            <button
              onClick={handleReset}
              className="text-sm text-gray-500 hover:text-gray-700 font-medium"
            >
              Start Over
            </button>
          )}
        </div>
      </header>

      {/* Progress Steps */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-sm">
            {[
              { key: "upload", label: "Upload Resume" },
              { key: "analyze", label: "Paste Job Description" },
              { key: "results", label: "View Analysis" },
              { key: "tailored", label: "Download" },
            ].map((s, i) => {
              const steps: Step[] = ["upload", "analyze", "results", "tailored"];
              const currentIdx = steps.indexOf(step);
              const stepIdx = i;
              const isActive = step === s.key;
              const isCompleted = stepIdx < currentIdx;

              return (
                <div key={s.key} className="flex items-center gap-2">
                  {i > 0 && (
                    <div
                      className={`w-8 h-0.5 ${
                        isCompleted ? "bg-primary-500" : "bg-gray-200"
                      }`}
                    />
                  )}
                  <div
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      isActive
                        ? "bg-primary-100 text-primary-700"
                        : isCompleted
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {isCompleted ? (
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    ) : (
                      <span>{i + 1}</span>
                    )}
                    <span className="hidden sm:inline">{s.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Error Banner */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <svg
              className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="text-sm font-medium text-red-800">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-400 hover:text-red-600"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        )}

        {/* Step 1: Upload Resume */}
        {step === "upload" && (
          <div className="max-w-xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Tailor Your Resume for Any Job
              </h2>
              <p className="text-gray-600">
                Upload your resume PDF and paste a job description to get an
                AI-optimized resume that matches the requirements.
              </p>
            </div>
            <ResumeUploader
              onUpload={handleResumeUpload}
              isLoading={isParsingResume}
            />
          </div>
        )}

        {/* Step 2: Job Description */}
        {step === "analyze" && (
          <div className="max-w-xl mx-auto">
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
              <svg
                className="w-4 h-4 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span className="text-sm text-green-700">
                Resume uploaded: <strong>{resumeFileName}</strong>
              </span>
            </div>
            <JobDescriptionInput
              onSubmit={handleAnalyze}
              isLoading={isAnalyzing}
            />
          </div>
        )}

        {/* Step 3: Analysis Results */}
        {step === "results" && analysis && (
          <AnalysisResults
            analysis={analysis}
            onTailor={handleTailor}
            isTailoring={isTailoring}
          />
        )}

        {/* Step 4: Tailored Resume */}
        {step === "tailored" && tailoredResume && (
          <TailoredResult
            tailoredText={tailoredResume}
            originalText={resumeText}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-auto">
        <div className="max-w-5xl mx-auto px-4 py-4 text-center text-xs text-gray-400">
          Resume Tailor - AI-powered resume optimization tool
        </div>
      </footer>
    </div>
  );
}
