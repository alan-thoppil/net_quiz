import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: "AIzaSyBXn9JLZqPDLAmDHpts0pVy0LZQpU6_lew" });

import { PAPER_1_SYLLABUS, PAPER_2_CS_SYLLABUS } from './syllabus';

export async function generateQuestions(
  topic: string, 
  paperType: string, 
  difficulty: string, 
  count: number
) {
  const isPaper1 = paperType === "1" || paperType.toLowerCase().includes("general");
  const syllabusContext = isPaper1 ? PAPER_1_SYLLABUS : PAPER_2_CS_SYLLABUS;

  const prompt = `
  You are an expert UGC NET examiner. Generate ${count} high-quality, conceptual, and analytical multiple-choice questions for UGC NET Paper ${paperType}.
  
  Topic: ${topic}
  Difficulty: ${difficulty}
  
  SYLLABUS REFERENCE FOR CONTEXT:
  ${syllabusContext}
  
  Rules:
  1. The questions must match the real UGC NET exam level and patterns (conceptual, assertion-reason, match the following styles).
  2. The distractors must be realistic and challenging.
  3. Include a detailed explanation, concept reference, and state if it's a commonly repeated topic (PYQ Relevance).
  4. Return the result STRICTLY as a JSON array of objects with this schema:
  [
    {
      "content": "Question text here",
      "type": "MCQ", 
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "correctAnswer": "Option 2",
      "explanation": "Detailed explanation of why this is correct and others are wrong.",
      "conceptRef": "Name of the core concept",
      "pyqRelevance": "High/Medium/Low - Repeated in 2021, 2023 etc."
    }
  ]
  Do not wrap the JSON in markdown blocks like \`\`\`json. Return only the raw JSON.
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    
    let text = response.text || "[]";
    // Strip markdown formatting if Gemini includes it
    text = text.replace(/```json\n/g, "").replace(/```/g, "").trim();
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate questions. Please try again.");
  }
}
