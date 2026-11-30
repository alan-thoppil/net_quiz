import { prisma } from "@/lib/prisma";
import { getSessionOrGuest } from "@/lib/auth";
import { redirect } from "next/navigation";
import TestEngine from "./TestEngine";

function safeParseOptions(rawOptions: string): string[] {
  try {
    const parsed: unknown = JSON.parse(rawOptions);
    if (Array.isArray(parsed)) {
      return parsed.filter((o): o is string => typeof o === "string");
    }
  } catch {
    // fallback below
  }
  return [];
}

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSessionOrGuest();
  const userId = (session.user as { id: string }).id;

  const mockTest = await prisma.mockTest.findUnique({
    where: { id },
    include: {
      questions: {
        include: {
          question: true,
        },
        orderBy: { order: "asc" },
      },
    },
  });

  if (!mockTest || mockTest.userId !== userId) {
    redirect("/dashboard");
  }

  const questionsData = mockTest.questions.map((mq) => ({
    id: mq.question.id,
    content: mq.question.content,
    options: safeParseOptions(mq.question.options),
    type: mq.question.type,
    correctAnswer: mq.question.correctAnswer,
    explanation: mq.question.explanation,
    conceptRef: mq.question.conceptRef,
    pyqRelevance: mq.question.pyqRelevance,
    initialUserAnswer: mq.userAnswer,
    initialMarkedForReview: mq.markedForReview,
  }));

  // paperType === 0 means it's a combined UGC NET full mock (Paper 1 + Paper 2)
  const isMockExam = mockTest.paperType === 0;
  const paper1Count = isMockExam
    ? mockTest.questions.filter((mq) => mq.question.paperType === 1).length
    : 0;

  return (
    <div className="h-[calc(100vh-4rem)] md:h-screen -m-6 md:-m-8">
      <TestEngine
        testId={mockTest.id}
        title={mockTest.title}
        questions={questionsData}
        mockMode={isMockExam}
        paper1Count={paper1Count}
        initialCompleted={mockTest.completed}
      />
    </div>
  );
}
