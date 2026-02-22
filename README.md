# Resume Tailor - AI-Powered Resume Optimization

Upload your resume, paste a job description, and get an AI-tailored resume that matches the job requirements.

## Features

- **PDF Resume Upload** - Upload your existing resume as a PDF, text is extracted automatically
- **Keyword Analysis** - Compares your resume against the job description to find matched and missing keywords
- **Match Percentage** - Shows how well your resume matches the job description (weighted by technical skills)
- **Skills Breakdown** - Categorized view of your skills vs. job requirements (programming, frameworks, cloud, databases, etc.)
- **AI Resume Tailoring** - One-click AI-powered rewriting that naturally incorporates missing keywords
- **PDF Download** - Download your tailored resume as a professionally formatted PDF

## Quick Start

### Prerequisites

- Node.js 18+
- An Anthropic API key ([get one here](https://console.anthropic.com/))

### Setup

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Add your Anthropic API key to .env
# ANTHROPIC_API_KEY=sk-ant-...

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How It Works

1. **Upload** - Drop your resume PDF onto the upload area
2. **Paste** - Paste the full job description from any job posting
3. **Analyze** - Click "Analyze Match" to see keyword analysis, match percentage, and gaps
4. **Tailor** - Click "Tailor My Resume" to let AI rewrite your resume for this specific job
5. **Download** - Download the optimized resume as a PDF

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **pdf-parse** - PDF text extraction
- **jsPDF** - PDF generation
- **Claude API** - AI-powered resume tailoring

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── analyze/       # Keyword analysis endpoint
│   │   ├── parse-resume/  # PDF text extraction endpoint
│   │   └── tailor/        # AI resume tailoring endpoint
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx           # Main app page
├── components/
│   ├── AnalysisResults.tsx # Match score and keyword display
│   ├── JobDescriptionInput.tsx
│   ├── ResumeUploader.tsx  # Drag-and-drop PDF upload
│   └── TailoredResult.tsx  # Tailored resume viewer + download
├── lib/
│   ├── keywords.ts        # Keyword extraction and matching engine
│   └── pdf-generator.ts   # PDF resume generation
└── types/
    └── pdf-parse.d.ts
```
