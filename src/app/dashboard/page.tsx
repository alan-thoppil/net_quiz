import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BrainCircuit, Target, Clock, Trophy, BookOpen } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardOverview() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  let testsCount = 0;
  let avgAccuracy = 0;
  let totalScore = 0;
  let maxPossibleScore = 0;

  if (userId) {
    const tests = await prisma.mockTest.findMany({
      where: { userId, score: { not: null } },
      select: { score: true, totalQuestions: true }
    });

    testsCount = tests.length;
    
    if (testsCount > 0) {
      tests.forEach((t: any) => {
        totalScore += t.score || 0;
        maxPossibleScore += t.totalQuestions * 2; // 2 marks per question
      });
      avgAccuracy = Math.round((totalScore / maxPossibleScore) * 100);
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, Aspirant!</h1>
        <p className="text-gray-400">Here is a summary of your UGC NET preparation based on your completed tests.</p>
      </div>

      {/* Stats Grid */}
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
              {avgAccuracy > 75 ? 'Top 10%' : avgAccuracy > 60 ? 'Top 25%' : avgAccuracy > 40 ? 'Top 50%' : 'Needs Work'}
            </div>
            <p className="text-xs text-gray-500 mt-1">Based on current accuracy</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <Card className="bg-slate-900 border-gray-800">
            <CardHeader>
              <CardTitle>AI Performance Analysis & Suggestions</CardTitle>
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
                        : "You are currently below the target threshold. Focus heavily on core concepts before attempting full-length mixed difficulty tests."
                      }
                    </p>
                  </div>

                  <div className="p-4 rounded-lg border border-amber-900/50 bg-amber-900/10">
                    <h3 className="font-bold text-amber-400 mb-1">Actionable Suggestions</h3>
                    <ul className="text-sm text-gray-300 list-disc pl-5 space-y-2 mt-2">
                      {avgAccuracy < 60 && (
                        <li><strong className="text-white">Revisit the Syllabus:</strong> Your accuracy suggests foundational gaps. Review the Paper 1 Teaching & Research Aptitude sections in the syllabus tab.</li>
                      )}
                      <li><strong className="text-white">Target Weak Areas:</strong> Generate small, 5-question tests strictly on "Hard" difficulty for topics you recently struggled with.</li>
                      <li><strong className="text-white">Master the PYQs:</strong> Visit the <span className="text-amber-400 font-semibold">PYQ & Important</span> hub daily to review repeated concepts from your past tests.</li>
                      {avgAccuracy >= 60 && (
                        <li><strong className="text-white">Time Management:</strong> Try generating a 50-question full Paper 1 test to build stamina and time-management skills.</li>
                      )}
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-blue-900/50 to-purple-900/50 border-blue-800/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-400" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Link href="/dashboard/generate" className="block">
                <Button className="w-full bg-blue-600 hover:bg-blue-700 h-12">
                  Generate Mock Test
                </Button>
              </Link>
              <Link href="/dashboard/practice" className="block">
                <Button variant="outline" className="w-full border-gray-700 bg-gray-800/50 hover:bg-gray-800 h-12 text-amber-400">
                  Practice PYQ & Important
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
