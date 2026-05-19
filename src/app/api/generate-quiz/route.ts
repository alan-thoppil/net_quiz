import { NextResponse } from "next/dist/server/web/spec-extension/response";
import { generateQuestions } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";

import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { topic, paperType, difficulty, count } = await req.json();

    if (!topic || !paperType || !difficulty || !count) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const questionsData = await generateQuestions(topic, paperType.toString(), difficulty, Number(count));

    if (!Array.isArray(questionsData) || questionsData.length === 0) {
      throw new Error("Invalid format received from Gemini.");
    }

    // Save questions and create a mock test
    const mockTest = await prisma.mockTest.create({
      data: {
        userId: (session.user as any).id,
        title: `Mock Test: ${topic}`,
        paperType: Number(paperType),
        totalQuestions: questionsData.length,
      }
    });

    const mockTestQuestions = [];
    
    for (let i = 0; i < questionsData.length; i++) {
      const q = questionsData[i];
      const savedQuestion = await prisma.question.create({
        data: {
          paperType: Number(paperType),
          topic: topic,
          difficulty: difficulty,
          content: q.content,
          type: q.type || "MCQ",
          options: JSON.stringify(q.options),
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          conceptRef: q.conceptRef,
          pyqRelevance: q.pyqRelevance
        }
      });

      await prisma.mockTestQuestion.create({
        data: {
          mockTestId: mockTest.id,
          questionId: savedQuestion.id,
          order: i + 1,
        }
      });
    }

    return NextResponse.json({ success: true, mockTestId: mockTest.id });
  } catch (error: any) {
    console.error("Quiz Generation Error:", error);
    return NextResponse.json({ error: error.message || "Something went wrong" }, { status: 500 });
  }
}
