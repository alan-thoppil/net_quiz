import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { PAPER_1_SYLLABUS, PAPER_2_CS_SYLLABUS } from "./syllabus";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

// Max questions to request in a single Gemini call.
// Keeping batches ≤25 avoids response truncation and connection resets.
const MAX_BATCH_SIZE = 25;
const MODEL_CANDIDATES = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];

export interface GeneratedQuestion {
  content: string;
  type: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  conceptRef: string | null;
  pyqRelevance: string | null;
}

const QUESTION_RESPONSE_SCHEMA: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      content: { type: Type.STRING },
      type: { type: Type.STRING },
      options: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
      correctAnswer: { type: Type.STRING },
      explanation: { type: Type.STRING },
      conceptRef: { type: Type.STRING },
      pyqRelevance: { type: Type.STRING },
    },
    required: ["content", "type", "options", "correctAnswer", "explanation"],
  },
};

function isComputerScienceTopic(topic: string): boolean {
  return /\b(computer|cs|software|operating\s*system|os|dbms|database|sql|network|algorithm|data\s*structure|compiler|toc|theory\s*of\s*computation|architecture|digital\s*logic|ai|artificial\s*intelligence|programming|discrete)\b/i.test(
    topic
  );
}

function buildPrompt(
  topic: string,
  paperType: string,
  difficulty: string,
  count: number
): string {
  const isPaper1 = paperType === "1" || paperType.toLowerCase().includes("general");
  const syllabusContext = isPaper1
    ? PAPER_1_SYLLABUS
    : isComputerScienceTopic(topic)
      ? PAPER_2_CS_SYLLABUS
      : "";

  const syllabusSection = syllabusContext
    ? `\nSYLLABUS REFERENCE FOR CONTEXT:\n${syllabusContext}\n`
    : "";

  return `You are an expert UGC NET examiner. Generate exactly ${count} high-quality, conceptual, and analytical multiple-choice questions for UGC NET Paper ${paperType}.

Topic: ${topic}
Difficulty: ${difficulty}
${syllabusSection}
Rules:
1. Match real UGC NET exam patterns using a mix of "MCQ", "Match", "AssertionReason", and "Statement" types.
2. EVERY question MUST have EXACTLY 4 distinct choices in "options".
3. Format special question types properly inside "content" (using \\n line breaks), NEVER by putting list items or statements into "options":
   - For "Match" (Match the following): Put BOTH List I and List II inside "content" (e.g., "Match List I with List II:\\nList I:\\n(A) ...\\n(B) ...\\n(C) ...\\n(D) ...\\n\\nList II:\\n(I) ...\\n(II) ...\\n(III) ...\\n(IV) ..."). The 4 "options" MUST be the 4 pairing combinations, e.g.:
     ["A-III, B-II, C-I, D-IV", "A-I, B-II, C-III, D-IV", "A-II, B-IV, C-I, D-III", "A-IV, B-I, C-II, D-III"]
     (or "1-a, 2-b, 3-c, 4-d" style combinations).
   - For "AssertionReason": Put both "Assertion (A): ..." and "Reason (R): ..." inside "content" separated by \\n. The 4 "options" must be the 4 standard Assertion-Reason choices.
   - For "Statement": Put "Statement I: ..." and "Statement II: ..." inside "content" separated by \\n. The 4 "options" must be the 4 true/false combination choices.
4. For standard "MCQ", do not prefix options with "A.", "B.", etc.
5. "correctAnswer" MUST be an EXACT, character-for-character copy of one of the 4 strings in "options".
6. Include a clear "explanation", a short "conceptRef", and "pyqRelevance" (e.g., "High - Repeated in 2021, 2023" or "Medium").
7. Return a JSON array of exactly ${count} objects matching the schema.`;
}

function sanitizeJsonText(raw: string): string {
  let text = raw.replace(/^```[a-zA-Z]*\s*/g, "").replace(/```\s*$/g, "").trim();

  // If the model included wrapper prose around the JSON array, extract the array.
  if (!text.startsWith("[") && !text.startsWith("{")) {
    const firstBracket = text.indexOf("[");
    const lastBracket = text.lastIndexOf("]");
    if (firstBracket !== -1 && lastBracket > firstBracket) {
      text = text.slice(firstBracket, lastBracket + 1);
    }
  }

  // Escape raw control characters inside JSON string values.
  return text.replace(/"((?:[^"\\]|\\.)*)"/g, (_match: string, inner: string) => {
    const sanitized = inner
      .replace(/\r\n/g, "\\n")
      .replace(/\r/g, "\\n")
      .replace(/\n/g, "\\n")
      .replace(/\t/g, "\\t")
      .replace(
        /[\u0000-\u001F]/g,
        (c: string) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`
      );
    return `"${sanitized}"`;
  });
}

function resolveCorrectAnswer(rawAnswer: string, options: string[]): string | null {
  const answer = rawAnswer.trim();
  if (!answer) return null;

  // 1. Exact match
  const exact = options.find((opt) => opt === answer);
  if (exact) return exact;

  // 2. Case-insensitive / collapsed-whitespace match
  const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
  const normAnswer = norm(answer);
  const ciMatch = options.find((opt) => norm(opt) === normAnswer);
  if (ciMatch) return ciMatch;

  // 3. Letter/index indicators like "A", "B", "Option 2", "2", "(b)", "B) ..."
  const letterMatch = answer.match(/^(?:option\s*)?\(?([A-Da-d1-4])\)?(?:[.):\s]|$)/i);
  if (letterMatch) {
    const token = letterMatch[1].toUpperCase();
    const indexMap: Record<string, number> = {
      A: 0,
      "1": 0,
      B: 1,
      "2": 1,
      C: 2,
      "3": 2,
      D: 3,
      "4": 3,
    };
    const idx = indexMap[token];
    if (idx !== undefined && idx < options.length) {
      return options[idx];
    }
  }

  // 4. Stripped prefix match (e.g., option is "A. Foo" and answer is "Foo" or vice versa)
  const stripPrefix = (s: string) =>
    norm(s).replace(/^(?:option\s*)?\(?[a-d1-4]\)\s*|^[a-d1-4][.:]\s*/i, "");
  const strippedAnswer = stripPrefix(answer);
  if (strippedAnswer) {
    const prefixMatch = options.find((opt) => stripPrefix(opt) === strippedAnswer);
    if (prefixMatch) return prefixMatch;
  }

  return null;
}

function normalizeQuestions(parsed: unknown): GeneratedQuestion[] {
  const rawList: unknown[] = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === "object" && Array.isArray((parsed as { questions?: unknown[] }).questions)
      ? (parsed as { questions: unknown[] }).questions
      : [];

  const normalized: GeneratedQuestion[] = [];

  for (const item of rawList) {
    if (!item || typeof item !== "object") continue;
    const raw = item as Record<string, unknown>;

    const content = typeof raw.content === "string" ? raw.content.trim() : "";
    const rawOptions = Array.isArray(raw.options)
      ? raw.options
          .filter((o): o is string => typeof o === "string" && o.trim().length > 0)
          .map((o) => o.trim())
      : [];

    if (!content || rawOptions.length < 2) continue;

    // Deduplicate options while preserving order; UGC NET questions always have 4 options.
    const options = Array.from(new Set(rawOptions));
    if (options.length !== 4) continue;

    // Guard against malformed "Match the following" where list items were placed in options
    // instead of pairing combinations like "A-1, B-2, C-3, D-4" or "1-a, 2-b, 3-c, 4-d".
    const rawType = typeof raw.type === "string" ? raw.type.trim() : "MCQ";
    const isMatchQuestion =
      rawType.toLowerCase() === "match" || /\bmatch\b.*\b(following|list)\b/i.test(content);
    if (isMatchQuestion) {
      const pairingPattern = /\(?[A-Da-d1-4]\)?\s*[-–:→=]\s*\(?[A-Da-d1-4IVXivx]+\)?/;
      const pairingOptionCount = options.filter((o) => pairingPattern.test(o)).length;
      if (pairingOptionCount < 3) continue;
    }

    const rawCorrect = typeof raw.correctAnswer === "string" ? raw.correctAnswer : "";
    const correctAnswer = resolveCorrectAnswer(rawCorrect, options);
    if (!correctAnswer) continue;

    const explanation =
      typeof raw.explanation === "string" && raw.explanation.trim().length > 0
        ? raw.explanation.trim()
        : `The correct answer is "${correctAnswer}".`;

    const type =
      typeof raw.type === "string" && raw.type.trim().length > 0
        ? raw.type.trim()
        : "MCQ";

    const conceptRef =
      typeof raw.conceptRef === "string" && raw.conceptRef.trim().length > 0
        ? raw.conceptRef.trim()
        : null;

    const pyqRelevance =
      typeof raw.pyqRelevance === "string" && raw.pyqRelevance.trim().length > 0
        ? raw.pyqRelevance.trim()
        : null;

    normalized.push({
      content,
      type,
      options,
      correctAnswer,
      explanation,
      conceptRef,
      pyqRelevance,
    });
  }

  return normalized;
}

function sanitizeAndParse(raw: string): GeneratedQuestion[] {
  const cleaned = sanitizeJsonText(raw);
  const parsed: unknown = JSON.parse(cleaned);
  return normalizeQuestions(parsed);
}

/** Single Gemini call with model fallback and retry on transient failures */
async function callGemini(prompt: string): Promise<GeneratedQuestion[]> {
  if (!process.env.GEMINI_API_KEY?.trim()) {
    throw new Error("GEMINI_API_KEY is missing in environment configuration.");
  }

  let lastError: unknown;

  for (const model of MODEL_CANDIDATES) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: QUESTION_RESPONSE_SCHEMA,
            thinkingConfig: { thinkingBudget: 0 },
          },
        });
        const text = response.text || "[]";
        const questions = sanitizeAndParse(text);
        if (questions.length === 0) {
          throw new Error(`Model ${model} returned no valid questions.`);
        }
        return questions;
      } catch (error: unknown) {
        lastError = error;
        const status =
          typeof error === "object" && error !== null && "status" in error
            ? (error as { status?: number }).status
            : undefined;
        // On 503/404/429, immediately fall back to the next model after 1st try
        if (status === 503 || status === 404 || status === 429) {
          console.warn(`Gemini ${model} returned status ${status}, trying fallback...`);
          break;
        }
        if (attempt < 2) {
          await new Promise((r) => setTimeout(r, 1500));
        }
      }
    }
  }

  console.error("Gemini API Error:", lastError);
  const detail = lastError instanceof Error ? lastError.message : "Unknown error";
  throw new Error(`Failed to generate questions: ${detail}`);
}

/**
 * Generate `count` questions by splitting into batches of MAX_BATCH_SIZE
 * and running them sequentially to avoid ECONNRESET on large payloads.
 */
export async function generateQuestions(
  topic: string,
  paperType: string,
  difficulty: string,
  count: number
): Promise<GeneratedQuestion[]> {
  const results: GeneratedQuestion[] = [];
  const maxAttempts = Math.ceil(count / MAX_BATCH_SIZE) + 2;
  let iterations = 0;

  let remaining = count;
  while (remaining > 0 && iterations < maxAttempts) {
    iterations++;
    const batchSize = Math.min(remaining, MAX_BATCH_SIZE);
    const prompt = buildPrompt(topic, paperType, difficulty, batchSize);
    const batch = await callGemini(prompt);
    const take = batch.slice(0, remaining);
    results.push(...take);
    remaining -= take.length;

    if (remaining > 0) {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }

  return results;
}
