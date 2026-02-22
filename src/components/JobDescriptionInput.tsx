"use client";

import { useState } from "react";

interface JobDescriptionInputProps {
  onSubmit: (text: string) => void;
  isLoading: boolean;
}

export default function JobDescriptionInput({
  onSubmit,
  isLoading,
}: JobDescriptionInputProps) {
  const [text, setText] = useState("");

  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
          <svg
            className="w-5 h-5 text-purple-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Job Description
          </h2>
          <p className="text-sm text-gray-500">
            Paste the full job description
          </p>
        </div>
      </div>

      <textarea
        className="input-field h-48 resize-none font-mono text-sm"
        placeholder="Paste the complete job description here...&#10;&#10;Include the job title, requirements, qualifications, responsibilities, and any other details from the job posting."
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={isLoading}
      />

      <div className="flex items-center justify-between mt-4">
        <p className="text-xs text-gray-400">
          {text.length > 0 ? `${text.split(/\s+/).filter(Boolean).length} words` : ""}
        </p>
        <button
          className="btn-primary"
          onClick={() => onSubmit(text)}
          disabled={!text.trim() || isLoading}
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <svg
                className="w-4 h-4 animate-spin"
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
              Analyzing...
            </span>
          ) : (
            "Analyze Match"
          )}
        </button>
      </div>
    </div>
  );
}
