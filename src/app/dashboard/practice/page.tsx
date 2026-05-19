import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertCircle, Star } from "lucide-react";
import { redirect } from "next/navigation";

export default async function PracticePage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    redirect("/login");
  }

  const userId = (session.user as any).id;

  // Fetch all questions for this user's tests
  const userTests = await prisma.mockTest.findMany({
    where: { userId },
    include: {
      questions: {
        include: {
          question: true
        }
      }
    }
  });

  const allQuestions = userTests.flatMap((test: any) => test.questions.map((q: any) => q.question));

  // Categorize questions
  const pyqQuestions = allQuestions.filter((q: any) => q.pyqRelevance && q.pyqRelevance.trim() !== "" && q.pyqRelevance.toLowerCase() !== "none");
  
  // Basic heuristic: important if conceptRef has "important" or "repeated" in it, or if it's explicitly tagged.
  // We'll just take all questions that have a conceptRef since they are conceptual, but prioritize those with high relevance.
  // We can also just categorize by "Has Concept Ref" vs "Has PYQ Relevance"
  const importantQuestions = allQuestions.filter((q: any) => q.conceptRef && q.conceptRef.length > 5);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Practice Hub</h1>
        <p className="text-gray-400">Review important concepts and Previous Year Questions (PYQs) from your past tests.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-slate-900 border-amber-900/50">
          <CardHeader className="border-b border-gray-800 pb-4">
            <CardTitle className="flex items-center gap-2 text-amber-400">
              <AlertCircle className="w-5 h-5" />
              Previous Year Questions (PYQs)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[600px] p-6">
              {pyqQuestions.length === 0 ? (
                <p className="text-gray-500 text-center py-10">No PYQs found yet. Generate more tests to build your PYQ bank!</p>
              ) : (
                <div className="space-y-6">
                  {pyqQuestions.map((q: any, i: number) => (
                    <div key={i} className="bg-slate-950 p-4 rounded-lg border border-gray-800 space-y-3">
                      <p className="font-medium text-gray-200">{q.content}</p>
                      <div className="bg-emerald-900/20 text-emerald-400 p-3 rounded text-sm border border-emerald-900/50">
                        <span className="font-bold">Correct Answer:</span> {q.correctAnswer}
                      </div>
                      <div className="text-sm text-amber-500 bg-amber-900/10 p-2 rounded">
                        <span className="font-bold">Trend:</span> {q.pyqRelevance}
                      </div>
                      <p className="text-sm text-gray-400">{q.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-blue-900/50">
          <CardHeader className="border-b border-gray-800 pb-4">
            <CardTitle className="flex items-center gap-2 text-blue-400">
              <Star className="w-5 h-5" />
              Important Repeated Concepts
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[600px] p-6">
              {importantQuestions.length === 0 ? (
                <p className="text-gray-500 text-center py-10">No important concepts saved yet. Take more tests!</p>
              ) : (
                <div className="space-y-6">
                  {importantQuestions.map((q: any, i: number) => (
                    <div key={i} className="bg-slate-950 p-4 rounded-lg border border-gray-800 space-y-3">
                      <p className="font-medium text-gray-200">{q.content}</p>
                      <div className="text-sm text-blue-400 bg-blue-900/20 p-2 rounded">
                        <span className="font-bold">Key Concept:</span> {q.conceptRef}
                      </div>
                      <div className="bg-emerald-900/20 text-emerald-400 p-3 rounded text-sm border border-emerald-900/50">
                        <span className="font-bold">Correct Answer:</span> {q.correctAnswer}
                      </div>
                      <p className="text-sm text-gray-400">{q.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
