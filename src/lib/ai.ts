import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function withRetry<T>(fn: () => Promise<T>, retries = 4, delayMs = 2000): Promise<T> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try { return await fn(); } catch (err: any) {
      const shouldRetry = (err?.status === 529 || err?.status === 503 || err?.status === 429) && attempt < retries;
      if (!shouldRetry) throw err;
      const wait = delayMs * Math.pow(2, attempt);
      console.log(`[AI] Retry ${attempt + 1}/${retries} after ${wait}ms`);
      await new Promise(r => setTimeout(r, wait));
    }
  }
  throw new Error("Max retries exceeded");
}

function extractJSON(text: string): any {
  let t = text.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    console.error("[AI] No JSON found:", t.slice(0, 300));
    throw new Error("No JSON found in AI response");
  }
  try { return JSON.parse(t.slice(start, end + 1)); }
  catch (e: any) {
    console.error("[AI] JSON parse error:", e.message, t.slice(start, start + 300));
    throw new Error("Invalid JSON: " + e.message);
  }
}

export function cleanText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n").replace(/\r/g, "\n")
    .replace(/\t/g, " ").replace(/[ ]{2,}/g, " ")
    .replace(/\n{4,}/g, "\n\n\n")
    .replace(/[^\x20-\x7E\n]/g, "")
    .trim();
}

// ─── Extract summary directly from raw text (no AI) ──────────────────────────
// Finds the professional summary section and returns it verbatim
export function extractSummaryFromText(text: string): string | null {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);

  // Find summary section start
  const summaryKeywords = ["professional summary", "summary", "profile", "about me", "career objective", "objective"];
  let startIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    const lower = lines[i].toLowerCase().replace(/[^a-z ]/g, "").trim();
    if (summaryKeywords.some(kw => lower.includes(kw))) {
      startIdx = i + 1; // start from next line
      break;
    }
  }
  if (startIdx === -1) return null;

  // Find end of summary (next major section heading)
  const sectionKeywords = ["professional career", "career", "experience", "employment", "work history",
    "technical expertise", "technical skills", "skills", "education", "academic", "projects",
    "certifications", "achievements", "responsibilities"];
  let endIdx = lines.length;
  for (let i = startIdx; i < lines.length; i++) {
    const lower = lines[i].toLowerCase().replace(/[^a-z ]/g, "").trim();
    if (sectionKeywords.some(kw => lower === kw || lower.startsWith(kw + " ") || lower.endsWith(" " + kw))) {
      endIdx = i;
      break;
    }
    // Stop if we've gone more than 60 lines
    if (i - startIdx > 60) { endIdx = i; break; }
  }

  const summaryLines = lines.slice(startIdx, endIdx)
    .map(l => l.replace(/^[v•\-\*►▪▸◆→●]\s*/, "• ").replace(/^[0-9]+\.\s*/, "• ")) // normalize bullets
    .filter(l => l.length > 5);

  if (summaryLines.length === 0) return null;
  return summaryLines.join("\n");
}

async function askJSON(prompt: string, maxTokens = 4000): Promise<any> {
  const text = await withRetry(() =>
    client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: maxTokens,
      messages: [{ role: "user", content: prompt }],
    })
  ).then(m => {
    const c = m.content[0];
    if (c.type !== "text") throw new Error("Unexpected response type");
    console.log("[AI] Response length:", c.text.length);
    return c.text;
  });
  return extractJSON(text);
}

export async function parseCvWithAI(rawText: string) {
  const text = cleanText(rawText);
  console.log("[AI] Full CV text length:", text.length);

  // Extract summary DIRECTLY from text — no AI, 100% verbatim
  const verbatimSummary = extractSummaryFromText(text);
  console.log("[AI] Extracted verbatim summary length:", verbatimSummary?.length || 0);

  // PASS 1: Personal info, skills, education, certifications
  const pass1 = await askJSON(
`Extract from this CV. Return ONLY valid JSON.

IMPORTANT: The person's name is often at the very top of the CV or in a header section (e.g. "VAHID SK"). Look carefully for it - it's usually the first prominent text before any labels like "Email" or "Phone". Do NOT return "Not provided" - look harder.

{
  "name": "person full name - look at top of document",
  "email": "email or null",
  "phone": "phone or null",
  "location": "city/country or null",
  "linkedin": "linkedin url or null",
  "role": "current job title",
  "skills": {
    "Programming Languages": ["Java","Python"],
    "Frameworks": ["Spring Boot","Angular"],
    "Cloud": ["GCP","Azure"],
    "Databases": ["BigQuery","SQL"],
    "Tools": ["Git","Maven"],
    "Domain": ["Machine Learning","Microservices"]
  },
  "education": [
    {"degree": "degree","institute": "institute","period": "years","score": "grade or null"}
  ],
  "certifications": ["cert name 1","cert name 2"]
}

CV:
${text.slice(0, 10000)}`,
    3000
  );
  console.log("[AI] Pass 1 — name:", pass1.name, "skills:", Object.keys(pass1.skills || {}).length, "edu:", pass1.education?.length);

  // PASS 2: All experiences + ALL projects — send full text
  const pass2 = await askJSON(
`Extract ALL work experiences and ALL projects from this CV. Do NOT skip any project. Return ONLY valid JSON:

{
  "experiences": [
    {
      "role": "job title",
      "company": "company name",
      "period": "date range",
      "location": null,
      "bullets": ["key responsibility or achievement"]
    }
  ],
  "projects": [
    {
      "name": "exact project title",
      "desc": "full project description verbatim",
      "impact": "responsibilities and technologies"
    }
  ]
}

This CV has multiple projects (Project 1 through Project 9 or more). Extract every single one.

CV:
${text}`,
    4000
  );
  console.log("[AI] Pass 2 — experiences:", pass2.experiences?.length, "projects:", pass2.projects?.length);

  return {
    name: pass1.name || null,
    email: pass1.email || null,
    phone: pass1.phone || null,
    location: pass1.location || null,
    linkedin: pass1.linkedin || null,
    role: pass1.role || null,
    // Use verbatim extracted summary — fall back to AI only if extraction failed
    summary: verbatimSummary || pass1.summary || null,
    skills: pass1.skills || {},
    education: pass1.education || [],
    certifications: pass1.certifications || [],
    experiences: pass2.experiences || [],
    projects: pass2.projects || [],
  };
}

export async function enhanceBullets(bullets: string[], role: string, company: string): Promise<string[]> {
  return askJSON(
    `Rewrite these CV bullets for ${role} at ${company}. Strong action verbs, quantified where possible. Return ONLY a JSON array of strings.\n\n${JSON.stringify(bullets)}`,
    800
  );
}

export async function enhanceSummary(summary: string, role: string, years: number): Promise<string> {
  const m = await withRetry(() =>
    client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 300,
      messages: [{ role: "user", content: `Rewrite this summary for a ${role} with ${years}+ years. 3 sentences, punchy, ATS-optimised. Return only the text.\n\n${summary}` }],
    })
  );
  return (m.content[0] as any).text.trim();
}

export async function scoreAts(cvText: string): Promise<{ score: number; atsPass: number; keywordMatch: number; clarityScore: number; suggestions: string[] }> {
  return askJSON(
    `Score this CV for ATS. Return ONLY JSON: {"score":85,"atsPass":80,"keywordMatch":75,"clarityScore":90,"suggestions":["tip1","tip2"]}\n\nCV:\n${cvText.slice(0, 3000)}`,
    600
  );
}
