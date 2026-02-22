"use client";

import { useState } from "react";
import { generateResumePDF } from "@/lib/pdf-generator";

interface TailoredResultProps {
  tailoredText: string;
  originalText: string;
}

export default function TailoredResult({
  tailoredText,
  originalText,
}: TailoredResultProps) {
  const [showOriginal, setShowOriginal] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = () => {
    setDownloading(true);
    try {
      // Try to extract name from first line of resume
      const firstLine = tailoredText.split("\n").find((l) => l.trim().length > 0);
      const candidateName =
        firstLine && firstLine.trim().length < 50
          ? firstLine.trim().replace(/[*#]/g, "")
          : "Resume";

      const doc = generateResumePDF(tailoredText, candidateName);
      doc.save("tailored-resume.pdf");
    } catch (error) {
      console.error("PDF generation error:", error);
      // Fallback: download as text
      const blob = new Blob([tailoredText], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "tailored-resume.txt";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(tailoredText);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              Tailored Resume Ready!
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Your resume has been optimized for this job description
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={handleCopy} className="btn-secondary text-sm">
              <span className="flex items-center gap-1.5">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                Copy
              </span>
            </button>
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="btn-primary text-sm"
            >
              <span className="flex items-center gap-1.5">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                {downloading ? "Generating..." : "Download PDF"}
              </span>
            </button>
          </div>
        </div>

        {/* Toggle */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setShowOriginal(false)}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              !showOriginal
                ? "bg-primary-100 text-primary-700"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Tailored Version
          </button>
          <button
            onClick={() => setShowOriginal(true)}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
              showOriginal
                ? "bg-primary-100 text-primary-700"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Original
          </button>
        </div>

        {/* Content */}
        <div className="bg-gray-50 rounded-lg p-6 max-h-[600px] overflow-y-auto">
          <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans leading-relaxed">
            {showOriginal ? originalText : tailoredText}
          </pre>
        </div>
      </div>
    </div>
  );
}
