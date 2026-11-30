import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionOrGuest } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getSessionOrGuest();
    const userId = (session.user as { id: string }).id;

    const body = await req.json();
    const testId = typeof body.testId === "string" ? body.testId : "";
    const timeTaken =
      typeof body.timeTaken === "number" && Number.isFinite(body.timeTaken)
        ? Math.max(0, Math.round(body.timeTaken))
        : null;

    if (!testId) {
      return NextResponse.json({ error: "testId is required" }, { status: 400 });
    }

    const mockTest = await prisma.mockTest.findUnique({
      where: { id: testId },
      include: {
        questions: {
          include: { question: true },
          orderBy: { order: "asc" },
        },
      },
    });

    if (!mockTest || mockTest.userId !== userId) {
      return NextResponse.json({ error: "Mock test not found" }, { status: 404 });
    }

    const answers =
      body.answers && typeof body.answers === "object"
        ? (body.answers as Record<string, string>)
        : null;
    const markedForReview =
      body.markedForReview && typeof body.markedForReview === "object"
        ? (body.markedForReview as Record<string, boolean>)
        : {};

    let computedScore =
      typeof body.score === "number" && Number.isFinite(body.score)
        ? Math.max(0, Math.round(body.score))
        : 0;
    let correctCount = 0;

    if (answers) {
      const topicStats = new Map<string, { attempts: number; correct: number }>();

      const updates = mockTest.questions.map((mq, idx) => {
        const userAnswerRaw = answers[String(idx)];
        const userAnswer = typeof userAnswerRaw === "string" ? userAnswerRaw : null;
        const isCorrect =
          userAnswer !== null &&
          userAnswer.trim() === mq.question.correctAnswer.trim();

        if (isCorrect) {
          correctCount += 1;
        }

        if (userAnswer !== null) {
          const prev = topicStats.get(mq.question.topic) ?? { attempts: 0, correct: 0 };
          topicStats.set(mq.question.topic, {
            attempts: prev.attempts + 1,
            correct: prev.correct + (isCorrect ? 1 : 0),
          });
        }

        return {
          id: mq.id,
          userAnswer,
          isCorrect: userAnswer !== null ? isCorrect : null,
          markedForReview: Boolean(markedForReview[String(idx)]),
        };
      });

      computedScore = correctCount * 2;

      await prisma.$transaction(async (tx) => {
        await tx.mockTest.update({
          where: { id: testId },
          data: {
            score: computedScore,
            completed: true,
            ...(timeTaken !== null ? { timeTaken } : {}),
          },
        });

        for (const u of updates) {
          await tx.mockTestQuestion.update({
            where: { id: u.id },
            data: {
              userAnswer: u.userAnswer,
              isCorrect: u.isCorrect,
              markedForReview: u.markedForReview,
            },
          });
        }

        for (const [topicName, stats] of topicStats.entries()) {
          const existing = await tx.topicProgress.findUnique({
            where: { userId_topicName: { userId, topicName } },
          });

          const newAttemptCount = (existing?.attemptCount ?? 0) + stats.attempts;
          const newCorrectCount = (existing?.correctCount ?? 0) + stats.correct;
          const masteryLevel =
            newAttemptCount > 0 ? Math.round((newCorrectCount / newAttemptCount) * 100) : 0;

          await tx.topicProgress.upsert({
            where: { userId_topicName: { userId, topicName } },
            create: {
              userId,
              topicName,
              attemptCount: newAttemptCount,
              correctCount: newCorrectCount,
              masteryLevel,
            },
            update: {
              attemptCount: newAttemptCount,
              correctCount: newCorrectCount,
              masteryLevel,
              lastAttemptAt: new Date(),
            },
          });
        }
      });
    } else {
      await prisma.mockTest.update({
        where: { id: testId },
        data: {
          score: computedScore,
          completed: true,
          ...(timeTaken !== null ? { timeTaken } : {}),
        },
      });
    }

    return NextResponse.json({
      success: true,
      score: computedScore,
      correctCount,
      totalQuestions: mockTest.questions.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to save score";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
