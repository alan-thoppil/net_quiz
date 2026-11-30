import { NextResponse } from "next/server";
import { generateQuestions } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";
import { getSessionOrGuest } from "@/lib/auth";

export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    const session = await getSessionOrGuest();
    const userId = (session.user as { id: string }).id;

    const body = await req.json();
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    const paperTypeNum = Number(body.paperType);
    const difficulty = typeof body.difficulty === "string" ? body.difficulty.trim() : "";
    const requestedCount = Number(body.count);

    if (
      !topic ||
      (paperTypeNum !== 1 && paperTypeNum !== 2) ||
      !difficulty ||
      !Number.isInteger(requestedCount) ||
      requestedCount < 1 ||
      requestedCount > 100
    ) {
      return NextResponse.json(
        { error: "Invalid quiz parameters. Provide topic, paperType (1 or 2), difficulty, and count (1-100)." },
        { status: 400 }
      );
    }

    const questionsData = await generateQuestions(
      topic,
      paperTypeNum.toString(),
      difficulty,
      requestedCount
    );

    if (!Array.isArray(questionsData) || questionsData.length === 0) {
      throw new Error("No valid questions were generated. Please try again.");
    }

    const mockTest = await prisma.$transaction(async (tx) => {
      const test = await tx.mockTest.create({
        data: {
          userId,
          title: `Mock Test: ${topic}`,
          paperType: paperTypeNum,
          totalQuestions: questionsData.length,
        },
      });

      for (let i = 0; i < questionsData.length; i++) {
        const q = questionsData[i];
        const savedQuestion = await tx.question.create({
          data: {
            paperType: paperTypeNum,
            topic,
            difficulty,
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
            questionId: savedQuestion.id,
            order: i + 1,
          },
        });
      }

      return test;
    });

    return NextResponse.json({ success: true, mockTestId: mockTest.id });
  } catch (error: unknown) {
    console.error("Quiz Generation Error:", error);
    const message = error instanceof Error ? error.message : "Something went wrong";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
