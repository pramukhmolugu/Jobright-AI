// Common stop words to filter out during keyword extraction
const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for",
  "of", "with", "by", "from", "as", "is", "was", "are", "were", "been",
  "be", "have", "has", "had", "do", "does", "did", "will", "would",
  "could", "should", "may", "might", "shall", "can", "need", "must",
  "it", "its", "this", "that", "these", "those", "i", "we", "you",
  "he", "she", "they", "me", "us", "him", "her", "them", "my", "our",
  "your", "his", "their", "what", "which", "who", "whom", "where",
  "when", "why", "how", "all", "each", "every", "both", "few", "more",
  "most", "other", "some", "such", "no", "not", "only", "own", "same",
  "so", "than", "too", "very", "just", "about", "above", "after",
  "again", "also", "am", "an", "any", "because", "before", "below",
  "between", "both", "but", "came", "come", "could", "day", "did",
  "different", "does", "don", "down", "during", "end", "even", "find",
  "first", "get", "give", "go", "going", "good", "great", "here",
  "help", "if", "into", "know", "last", "let", "like", "long", "look",
  "made", "make", "many", "much", "new", "next", "now", "number", "off",
  "old", "one", "over", "part", "people", "place", "point", "right",
  "said", "see", "sentence", "set", "show", "small", "state", "still",
  "take", "tell", "then", "there", "thing", "think", "thought", "time",
  "two", "under", "up", "us", "use", "want", "way", "well", "went",
  "what", "while", "who", "will", "word", "work", "world", "year",
  "etc", "per", "via", "able", "across", "within", "without",
  "including", "include", "includes", "included", "using", "used",
  "based", "ensure", "strong", "highly", "required", "preferred",
  "experience", "working", "ability", "team", "role", "position",
  "company", "job", "candidate", "apply", "application", "resume",
  "responsibilities", "requirements", "qualifications", "skills",
  "years", "year", "plus", "minimum", "maximum", "least", "equivalent",
  "related", "relevant", "proven", "track", "record", "demonstrated",
  "excellent", "outstanding", "exceptional",
]);

// Technical skill categories for better matching
const SKILL_PATTERNS: Record<string, RegExp[]> = {
  programming: [
    /\b(javascript|typescript|python|java|c\+\+|c#|ruby|go|golang|rust|swift|kotlin|php|scala|r|matlab)\b/gi,
  ],
  frameworks: [
    /\b(react|angular|vue|next\.?js|node\.?js|express|django|flask|spring|rails|laravel|\.net|fastapi|svelte|nuxt)\b/gi,
  ],
  cloud: [
    /\b(aws|azure|gcp|google cloud|amazon web services|cloud computing|serverless|lambda|ec2|s3|kubernetes|k8s|docker|terraform|cloudformation)\b/gi,
  ],
  databases: [
    /\b(sql|mysql|postgresql|postgres|mongodb|redis|dynamodb|cassandra|elasticsearch|oracle|sqlite|firebase|supabase)\b/gi,
  ],
  tools: [
    /\b(git|github|gitlab|bitbucket|jira|confluence|jenkins|ci\/cd|circleci|travis|github actions|webpack|vite|npm|yarn|pip)\b/gi,
  ],
  data: [
    /\b(machine learning|ml|ai|artificial intelligence|deep learning|nlp|natural language|data science|data engineering|etl|data pipeline|pandas|numpy|tensorflow|pytorch|scikit|spark|hadoop|tableau|power bi)\b/gi,
  ],
  methodologies: [
    /\b(agile|scrum|kanban|waterfall|devops|devsecops|ci\/cd|tdd|bdd|pair programming|code review|microservices|rest|restful|graphql|api|soap)\b/gi,
  ],
  soft_skills: [
    /\b(leadership|communication|collaboration|problem.solving|analytical|critical thinking|project management|mentoring|stakeholder|cross.functional)\b/gi,
  ],
  certifications: [
    /\b(certified|certification|pmp|aws certified|azure certified|google certified|scrum master|csm|cissp|cka|ceh|comptia)\b/gi,
  ],
};

export interface KeywordAnalysis {
  matchedKeywords: string[];
  missingKeywords: string[];
  matchPercentage: number;
  jobKeywords: string[];
  resumeKeywords: string[];
  categoryBreakdown: Record<string, { matched: string[]; missing: string[] }>;
}

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[^\w\s+#./]/g, " ").replace(/\s+/g, " ").trim();
}

function extractKeywordsFromText(text: string): Set<string> {
  const normalized = normalizeText(text);
  const words = normalized.split(/\s+/);
  const keywords = new Set<string>();

  // Extract single words (excluding stop words)
  for (const word of words) {
    if (word.length > 2 && !STOP_WORDS.has(word)) {
      keywords.add(word);
    }
  }

  // Extract bigrams (two-word phrases)
  for (let i = 0; i < words.length - 1; i++) {
    const bigram = `${words[i]} ${words[i + 1]}`;
    if (!STOP_WORDS.has(words[i]) && !STOP_WORDS.has(words[i + 1])) {
      keywords.add(bigram);
    }
  }

  return keywords;
}

function extractSkillKeywords(text: string): Map<string, Set<string>> {
  const categoryMatches = new Map<string, Set<string>>();

  for (const [category, patterns] of Object.entries(SKILL_PATTERNS)) {
    const matches = new Set<string>();
    for (const pattern of patterns) {
      const found = text.match(pattern);
      if (found) {
        for (const match of found) {
          matches.add(match.toLowerCase());
        }
      }
    }
    if (matches.size > 0) {
      categoryMatches.set(category, matches);
    }
  }

  return categoryMatches;
}

export function analyzeKeywords(
  resumeText: string,
  jobDescription: string
): KeywordAnalysis {
  // Extract skill-based keywords using patterns
  const jobSkills = extractSkillKeywords(jobDescription);
  const resumeSkills = extractSkillKeywords(resumeText);

  // Extract general keywords
  const jobKeywordsSet = extractKeywordsFromText(jobDescription);
  const resumeKeywordsSet = extractKeywordsFromText(resumeText);

  // Build matched and missing lists
  const matchedKeywords = new Set<string>();
  const missingKeywords = new Set<string>();
  const categoryBreakdown: Record<string, { matched: string[]; missing: string[] }> = {};

  // Analyze skill categories
  for (const [category, jobCategorySkills] of Array.from(jobSkills.entries())) {
    const resumeCategorySkills = resumeSkills.get(category) || new Set<string>();
    const matched: string[] = [];
    const missing: string[] = [];

    for (const skill of jobCategorySkills) {
      if (resumeCategorySkills.has(skill)) {
        matched.push(skill);
        matchedKeywords.add(skill);
      } else {
        missing.push(skill);
        missingKeywords.add(skill);
      }
    }

    if (matched.length > 0 || missing.length > 0) {
      categoryBreakdown[category] = { matched, missing };
    }
  }

  // Analyze general keywords (only important ones - longer than 3 chars, not already captured)
  for (const keyword of jobKeywordsSet) {
    if (keyword.length > 3 && !matchedKeywords.has(keyword) && !missingKeywords.has(keyword)) {
      if (resumeKeywordsSet.has(keyword)) {
        matchedKeywords.add(keyword);
      }
    }
  }

  // Calculate match percentage based on skill keywords (more meaningful than general words)
  const totalJobSkills = Array.from(jobSkills.values()).reduce(
    (sum, set) => sum + set.size,
    0
  );

  let matchPercentage: number;
  if (totalJobSkills > 0) {
    const matchedSkillCount = Array.from(matchedKeywords).filter((k) => {
      for (const skills of jobSkills.values()) {
        if (skills.has(k)) return true;
      }
      return false;
    }).length;
    // Weight: 70% skill match, 30% general keyword overlap
    const skillMatch = matchedSkillCount / totalJobSkills;
    const generalOverlap =
      jobKeywordsSet.size > 0
        ? Array.from(jobKeywordsSet).filter((k) => resumeKeywordsSet.has(k)).length /
          jobKeywordsSet.size
        : 0;
    matchPercentage = Math.round((skillMatch * 0.7 + generalOverlap * 0.3) * 100);
  } else {
    // Fallback to general keyword matching
    const overlap = Array.from(jobKeywordsSet).filter((k) =>
      resumeKeywordsSet.has(k)
    ).length;
    matchPercentage =
      jobKeywordsSet.size > 0 ? Math.round((overlap / jobKeywordsSet.size) * 100) : 0;
  }

  return {
    matchedKeywords: Array.from(matchedKeywords).slice(0, 50),
    missingKeywords: Array.from(missingKeywords).slice(0, 30),
    matchPercentage: Math.min(matchPercentage, 100),
    jobKeywords: Array.from(jobKeywordsSet).slice(0, 100),
    resumeKeywords: Array.from(resumeKeywordsSet).slice(0, 100),
    categoryBreakdown,
  };
}
