import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import TestEngine from "./TestEngine";

import { authOptions } from "@/lib/auth";

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    redirect("/login");
  }

  const mockTest = await prisma.mockTest.findUnique({
    where: { id },
    include: {
      questions: {
        include: {
          question: true
        },
        orderBy: { order: 'asc' }
      }
    }
  });

  if (!mockTest || mockTest.userId !== (session.user as any).id) {
    redirect("/dashboard");
  }

  // Format data for client component
  const questionsData = mockTest.questions.map(mq => ({
    id: mq.question.id,
    content: mq.question.content,
    options: JSON.parse(mq.question.options),
    type: mq.question.type,
    // Hide correct answer and explanation for CBT!
    // We will verify answers on the server later, or we can send them if we want instant feedback.
    // Since it's a mock test, usually we show results at the end. For this demo, let's include it so the engine can grade it immediately at the end without another API call.
    correctAnswer: mq.question.correctAnswer,
    explanation: mq.question.explanation,
    conceptRef: mq.question.conceptRef,
    pyqRelevance: mq.question.pyqRelevance
  }));

  return (
    <div className="h-[calc(100vh-4rem)] md:h-[calc(100vh-6rem)] -m-6 md:-m-8">
      <TestEngine testId={mockTest.id} title={mockTest.title} questions={questionsData} />
    </div>
  );
}
