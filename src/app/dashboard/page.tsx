import { getSessionOrGuest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  BrainCircuit, Target, Clock, Trophy,
  Sparkles, GraduationCap, Timer, FileText, Zap
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardOverview() {
  const session = await getSessionOrGuest();
  const userId = (session.user as { id: string }).id;

  let testsCount = 0;
  let avgAccuracy = 0;
  let totalScore = 0;
  let maxPossibleScore = 0;
  let recentTests: {
    id: string;
    title: string;
    totalQuestions: number;
    score: number | null;
    completed: boolean;
    createdAt: Date;
  }[] = [];

  if (userId) {
    const allTests = await prisma.mockTest.findMany({
      where: { userId },
      select: {
        id: true,
        title: true,
        score: true,
        totalQuestions: true,
        completed: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    recentTests = allTests.slice(0, 5);
    const scoredTests = allTests.filter((t) => t.score !== null);
    testsCount = scoredTests.length;
    if (testsCount > 0) {
      scoredTests.forEach((t) => {
        totalScore += t.score ?? 0;
        maxPossibleScore += t.totalQuestions * 2;
      });
      avgAccuracy = maxPossibleScore > 0 ? Math.round((totalScore / maxPossibleScore) * 100) : 0;
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, Aspirant!</h1>
        <p className="text-gray-400">Here is a summary of your UGC NET preparation based on your completed tests.</p>
      </div>

      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-slate-900 border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Tests Completed</CardTitle>
            <Target className="h-4 w-4 text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{testsCount}</div>
            <p className="text-xs text-emerald-400 mt-1">Total completed tests</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Avg. Accuracy</CardTitle>
            <BrainCircuit className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{avgAccuracy}%</div>
            <Progress value={avgAccuracy} className="h-1.5 mt-3 bg-slate-800" />
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Overall Score</CardTitle>
            <Clock className="h-4 w-4 text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalScore}</div>
            <p className="text-xs text-gray-500 mt-1">Out of {maxPossibleScore} possible marks</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Predicted Rank</CardTitle>
            <Trophy className="h-4 w-4 text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
              {avgAccuracy > 75 ? "Top 10%" : avgAccuracy > 60 ? "Top 25%" : avgAccuracy > 40 ? "Top 50%" : "Needs Work"}
            </div>
            <p className="text-xs text-gray-500 mt-1">Based on current accuracy</p>
          </CardContent>
        </Card>
      </div>

      {/* ── Quiz Mode Cards ── */}
      <div>
        <h2 className="text-xl font-bold tracking-tight mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-400" />
          Start a Quiz
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Card 1 — Custom Quiz */}
          <div className="group relative rounded-2xl border border-blue-800/40 bg-gradient-to-br from-blue-950/60 to-slate-900 p-6 overflow-hidden transition-all duration-300 hover:border-blue-500/60 hover:shadow-xl hover:shadow-blue-900/30 hover:-translate-y-0.5">
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-blue-600/10 blur-2xl pointer-events-none group-hover:bg-blue-600/20 transition-all" />
            <div className="relative space-y-4">
              <div className="flex items-start justify-between">
                <div className="bg-blue-500/20 p-3 rounded-xl">
                  <Sparkles className="w-7 h-7 text-blue-400" />
                </div>
                <span className="text-xs font-semibold bg-blue-900/50 text-blue-300 px-3 py-1 rounded-full border border-blue-700/50">
                  AI Powered
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white mb-1">Custom Quiz</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Choose your topic, paper type, difficulty, and number of questions. AI generates targeted questions based on real UGC NET patterns and PYQs.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 py-3 border-y border-blue-900/40">
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-400">5–50</div>
                  <div className="text-xs text-gray-500">Questions</div>
                </div>
                <div className="text-center border-x border-blue-900/40">
                  <div className="text-lg font-bold text-blue-400">Any</div>
                  <div className="text-xs text-gray-500">Topic</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-400">2 pts</div>
                  <div className="text-xs text-gray-500">Per Q</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="bg-slate-800 text-gray-400 px-2 py-1 rounded">Paper 1 or 2</span>
                <span className="bg-slate-800 text-gray-400 px-2 py-1 rounded">Easy / Medium / Hard</span>
                <span className="bg-slate-800 text-gray-400 px-2 py-1 rounded">Instant Feedback</span>
              </div>

              <Link href="/dashboard/generate" className="block">
                <Button
                  id="btn-custom-quiz"
                  className="w-full bg-blue-600 hover:bg-blue-700 h-11 text-base font-semibold shadow-lg shadow-blue-900/40"
                >
                  Start Custom Quiz →
                </Button>
              </Link>
            </div>
          </div>

          {/* Card 2 — UGC NET Full Mock */}
          <div className="group relative rounded-2xl border border-amber-800/40 bg-gradient-to-br from-amber-950/40 to-slate-900 p-6 overflow-hidden transition-all duration-300 hover:border-amber-500/60 hover:shadow-xl hover:shadow-amber-900/20 hover:-translate-y-0.5">
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-amber-600/10 blur-2xl pointer-events-none group-hover:bg-amber-600/20 transition-all" />
            <div className="relative space-y-4">
              <div className="flex items-start justify-between">
                <div className="bg-amber-500/20 p-3 rounded-xl">
                  <GraduationCap className="w-7 h-7 text-amber-400" />
                </div>
                <span className="text-xs font-semibold bg-amber-900/50 text-amber-300 px-3 py-1 rounded-full border border-amber-700/50">
                  Exam Pattern
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white mb-1">UGC NET Full Mock</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Simulate the real UGC NET exam — 150 questions across Paper 1 &amp; Paper 2 with the exact marking scheme and a 3-hour countdown timer.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 py-3 border-y border-amber-900/40">
                <div className="text-center">
                  <div className="text-lg font-bold text-amber-400">150</div>
                  <div className="text-xs text-gray-500">Questions</div>
                </div>
                <div className="text-center border-x border-amber-900/40">
                  <div className="text-lg font-bold text-amber-400 flex items-center justify-center gap-1">
                    <Timer className="w-4 h-4" /> 3 hr
                  </div>
                  <div className="text-xs text-gray-500">Duration</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-amber-400">300</div>
                  <div className="text-xs text-gray-500">Max Marks</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="bg-slate-800 text-gray-400 px-2 py-1 rounded flex items-center gap-1">
                  <FileText className="w-3 h-3" /> Paper 1: 50 Qs (100 marks)
                </span>
                <span className="bg-slate-800 text-gray-400 px-2 py-1 rounded flex items-center gap-1">
                  <FileText className="w-3 h-3" /> Paper 2: 100 Qs (200 marks)
                </span>
                <span className="bg-slate-800 text-gray-400 px-2 py-1 rounded">No negative marking</span>
              </div>

              <Link href="/dashboard/mock" className="block">
                <Button
                  id="btn-ugc-mock"
                  className="w-full bg-amber-600 hover:bg-amber-700 h-11 text-base font-semibold shadow-lg shadow-amber-900/40 text-white"
                >
                  Start Full Mock Exam →
                </Button>
              </Link>
            </div>
          </div>

        </div>
      </div>

      {/* ── Recent Tests ── */}
      {recentTests.length > 0 && (
        <Card className="bg-slate-900 border-gray-800">
          <CardHeader>
            <CardTitle>Recent Tests</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentTests.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-4 p-3 rounded-lg border border-gray-800 bg-slate-950/60"
              >
                <div className="min-w-0">
                  <div className="font-medium text-gray-200 truncate">{t.title}</div>
                  <div className="text-xs text-gray-500">
                    {t.totalQuestions} questions ·{" "}
                    {t.completed || t.score !== null
                      ? `Score: ${t.score ?? 0}/${t.totalQuestions * 2}`
                      : "In progress"}
                  </div>
                </div>
                <Link href={`/dashboard/test/${t.id}`}>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-gray-700 bg-slate-900 text-gray-200 hover:bg-slate-800 shrink-0"
                  >
                    {t.completed || t.score !== null ? "Review / Retake" : "Resume"}
                  </Button>
                </Link>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* ── AI Performance Analysis ── */}
      <Card className="bg-slate-900 border-gray-800">
        <CardHeader>
          <CardTitle>AI Performance Analysis &amp; Suggestions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {testsCount === 0 ? (
            <p className="text-gray-400">Take your first mock test to unlock personalized AI suggestions!</p>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-blue-900/50 bg-blue-900/10">
                <h3 className="font-bold text-blue-400 mb-1">Current Standing</h3>
                <p className="text-sm text-gray-300">
                  {avgAccuracy >= 80
                    ? "Exceptional performance! You are scoring well above the standard NET cutoff. Focus on edge-case PYQs to maintain this momentum."
                    : avgAccuracy >= 60
                    ? "Good progress! You are in the safe zone but need to push your accuracy higher. Focus on eliminating silly mistakes in Assertion-Reason questions."
                    : "You are currently below the target threshold. Focus heavily on core concepts before attempting full-length mixed difficulty tests."}
                </p>
              </div>

              <div className="p-4 rounded-lg border border-amber-900/50 bg-amber-900/10">
                <h3 className="font-bold text-amber-400 mb-1">Actionable Suggestions</h3>
                <ul className="text-sm text-gray-300 list-disc pl-5 space-y-2 mt-2">
                  {avgAccuracy < 60 && (
                    <li>
                      <strong className="text-white">Revisit the Syllabus:</strong> Your accuracy suggests foundational gaps. Review the Paper 1 Teaching &amp; Research Aptitude sections in the syllabus tab.
                    </li>
                  )}
                  <li>
                    <strong className="text-white">Target Weak Areas:</strong> Generate small, 5-question tests strictly on &quot;Hard&quot; difficulty for topics you recently struggled with.
                  </li>
                  <li>
                    <strong className="text-white">Master the PYQs:</strong> Visit the{" "}
                    <span className="text-amber-400 font-semibold">PYQ &amp; Important</span> hub daily to review repeated concepts from your past tests.
                  </li>
                  {avgAccuracy >= 60 && (
                    <li>
                      <strong className="text-white">Full Mock Simulation:</strong> Try the{" "}
                      <span className="text-amber-400 font-semibold">UGC NET Full Mock</span> to build 3-hour stamina and time-management skills under real exam conditions.
                    </li>
                  )}
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
