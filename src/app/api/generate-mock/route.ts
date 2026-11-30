import { NextResponse } from "next/server";
import { generateQuestions } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";
import { getSessionOrGuest } from "@/lib/auth";

// UGC NET Full Mock: Paper 1 = 50 Qs (General), Paper 2 = 100 Qs (Subject)
const PAPER1_COUNT = 50;
const PAPER2_COUNT = 100;
export const maxDuration = 300;

export async function POST(req: Request) {
  try {
    const session = await getSessionOrGuest();
    const userId = (session.user as { id: string }).id;

    const body = await req.json();
    const subject = typeof body.paper2Subject === "string" ? body.paper2Subject.trim() : "";

    if (!subject) {
      return NextResponse.json({ error: "Paper 2 subject is required" }, { status: 400 });
    }

    // Generate sequentially to avoid simultaneous long-running connections
    // that can trigger rate limits or ECONNRESET.
    console.log("Generating Paper 1 (50 Qs)…");
    const paper1Questions = await generateQuestions(
      "UGC NET Paper 1 — General Teaching & Research Aptitude, Logical Reasoning, Data Interpretation, Communication, Higher Education",
      "1",
      "Mixed",
      PAPER1_COUNT
    );

    console.log("Generating Paper 2 (100 Qs)…");
    const paper2Questions = await generateQuestions(
      subject,
      "2",
      "Mixed",
      PAPER2_COUNT
    );

    if (!Array.isArray(paper1Questions) || paper1Questions.length === 0) {
      throw new Error("Failed to generate Paper 1 questions.");
    }
    if (!Array.isArray(paper2Questions) || paper2Questions.length === 0) {
      throw new Error("Failed to generate Paper 2 questions.");
    }

    const actualPaper1Count = paper1Questions.length;
    const allQuestions = [...paper1Questions, ...paper2Questions];

    const mockTest = await prisma.$transaction(
      async (tx) => {
        const test = await tx.mockTest.create({
          data: {
            userId,
            title: `UGC NET Full Mock — ${subject}`,
            paperType: 0, // 0 = combined (both papers)
            totalQuestions: allQuestions.length,
          },
        });

        for (let i = 0; i < allQuestions.length; i++) {
          const q = allQuestions[i];
          const isPaper1 = i < actualPaper1Count;

          const savedQ = await tx.question.create({
            data: {
              paperType: isPaper1 ? 1 : 2,
              topic: isPaper1 ? "General Aptitude (Paper 1)" : subject,
              difficulty: "Mixed",
              content: q.content,
              type: q.type,
              options: JSON.stringify(q.options),
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
              conceptRef: q.conceptRef,
              pyqRelevance: q.pyqRelevance,
            },
          });

          await tx.mockTestQuestion.create({
            data: {
              mockTestId: test.id,
              questionId: savedQ.id,
              order: i + 1,
            },
          });
        }

        return test;
      },
      { timeout: 30000 }
    );

    return NextResponse.json({ success: true, mockTestId: mockTest.id });
  } catch (error: unknown) {
    console.error("Full Mock Generation Error:", error);
    const message = error instanceof Error ? error.message : "Failed to generate full mock exam";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
