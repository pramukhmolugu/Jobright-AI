import { NextRequest, NextResponse } from "next/server";
import { analyzeKeywords } from "@/lib/keywords";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { resumeText, jobDescription } = body;

    if (!resumeText || !jobDescription) {
      return NextResponse.json(
        { error: "Both resume text and job description are required" },
        { status: 400 }
      );
    }

    const analysis = analyzeKeywords(resumeText, jobDescription);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: "Failed to analyze keywords" },
      { status: 500 }
    );
  }
}
