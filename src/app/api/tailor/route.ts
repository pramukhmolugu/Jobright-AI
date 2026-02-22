import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { resumeText, jobDescription, missingKeywords, matchPercentage } = body;

    if (!resumeText || !jobDescription) {
      return NextResponse.json(
        { error: "Resume text and job description are required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY is not configured. Add it to your .env file." },
        { status: 500 }
      );
    }

    const client = new Anthropic({ apiKey });

    const prompt = `You are an expert resume writer and career coach. Your job is to tailor a resume to perfectly match a job description while keeping it truthful and professional.

CURRENT RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

MISSING KEYWORDS THAT NEED TO BE INCORPORATED:
${(missingKeywords || []).join(", ")}

CURRENT MATCH SCORE: ${matchPercentage || 0}%

INSTRUCTIONS:
1. Rewrite the resume to better match this specific job description
2. Naturally incorporate the missing keywords into relevant sections
3. Strengthen bullet points with quantifiable achievements where possible
4. Reorganize sections to highlight the most relevant experience first
5. Use action verbs that align with the job requirements
6. Keep the same overall structure (sections like Summary, Experience, Education, Skills)
7. Do NOT fabricate experience or skills the person doesn't have - only rephrase and emphasize existing experience to better align with the job
8. Make the language more impactful and specific to the role
9. Ensure ATS (Applicant Tracking System) compatibility by using standard section headers

OUTPUT FORMAT:
Return ONLY the tailored resume text. Use clear section headers in ALL CAPS (e.g., PROFESSIONAL SUMMARY, WORK EXPERIENCE, EDUCATION, SKILLS).
Use bullet points (starting with - ) for experience items.
Use **bold** for job titles and company names.
Do not include any explanations or commentary, just the resume content.`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const tailoredResume =
      message.content[0].type === "text" ? message.content[0].text : "";

    return NextResponse.json({ tailoredResume });
  } catch (error: unknown) {
    console.error("Tailoring error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to tailor resume";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
