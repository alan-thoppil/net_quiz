"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Sparkles } from "lucide-react";

const PAPER_TYPE_LABELS: Record<string, string> = {
  "1": "Paper 1 (General)",
  "2": "Paper 2 (Subject Specific)",
};

const DIFFICULTY_LABELS: Record<string, string> = {
  Easy: "Easy (Conceptual)",
  Medium: "Medium (Application)",
  Hard: "Hard (Assertion-Reason/Analytical)",
  Mixed: "Mixed (Real Exam Pattern)",
};

const COUNT_LABELS: Record<string, string> = {
  "5": "5 Questions (Quick Practice)",
  "10": "10 Questions (Standard Quiz)",
  "25": "25 Questions (Half Mock)",
  "50": "50 Questions (Full Paper 1)",
};

export default function GenerateQuizPage() {
  const [topic, setTopic] = useState("");
  const [paperType, setPaperType] = useState("1");
  const [difficulty, setDifficulty] = useState("Medium");
  const [count, setCount] = useState("10");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      toast.error("Please enter a topic");
      return;
    }

    setLoading(true);
    const toastId = toast.loading("Analyzing syllabus & generating questions using Gemini AI...");

    try {
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim(), paperType, difficulty, count }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate");
      }

      toast.success("Mock test generated successfully!", { id: toastId });
      router.push(`/dashboard/test/${data.mockTestId}`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "An error occurred";
      toast.error(message, { id: toastId });
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in zoom-in duration-500">
      <Card className="border-gray-800 bg-slate-900/80 backdrop-blur-sm text-white mt-10">
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-emerald-500/20 p-2 rounded-lg">
              <Sparkles className="w-6 h-6 text-emerald-400" />
            </div>
            <CardTitle className="text-2xl">AI Test Generator</CardTitle>
          </div>
          <CardDescription className="text-gray-400">
            Customize your mock test. Gemini AI will generate conceptual questions based on actual UGC NET patterns and PYQs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="space-y-2">
              <Label className="text-gray-300">Topic / Syllabus Area</Label>
              <Input
                placeholder="e.g. Teaching Aptitude, Data Interpretation, Research Ethics"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="bg-slate-950 border-gray-700"
                disabled={loading}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-gray-300">Paper Type</Label>
                <Select
                  value={paperType}
                  items={PAPER_TYPE_LABELS}
                  onValueChange={(v) => v && setPaperType(v)}
                  disabled={loading}
                >
                  <SelectTrigger className="w-full bg-slate-950 border-gray-700 text-white">
                    <SelectValue placeholder="Select paper type" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-gray-700 text-white">
                    <SelectItem value="1">Paper 1 (General)</SelectItem>
                    <SelectItem value="2">Paper 2 (Subject Specific)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-300">Difficulty Level</Label>
                <Select
                  value={difficulty}
                  items={DIFFICULTY_LABELS}
                  onValueChange={(v) => v && setDifficulty(v)}
                  disabled={loading}
                >
                  <SelectTrigger className="w-full bg-slate-950 border-gray-700 text-white">
                    <SelectValue placeholder="Select difficulty" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-gray-700 text-white">
                    <SelectItem value="Easy">Easy (Conceptual)</SelectItem>
                    <SelectItem value="Medium">Medium (Application)</SelectItem>
                    <SelectItem value="Hard">Hard (Assertion-Reason/Analytical)</SelectItem>
                    <SelectItem value="Mixed">Mixed (Real Exam Pattern)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">Number of Questions</Label>
              <Select
                value={count}
                items={COUNT_LABELS}
                onValueChange={(v) => v && setCount(v)}
                disabled={loading}
              >
                <SelectTrigger className="w-full bg-slate-950 border-gray-700 text-white">
                  <SelectValue placeholder="Select number of questions" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-gray-700 text-white">
                  <SelectItem value="5">5 Questions (Quick Practice)</SelectItem>
                  <SelectItem value="10">10 Questions (Standard Quiz)</SelectItem>
                  <SelectItem value="25">25 Questions (Half Mock)</SelectItem>
                  <SelectItem value="50">50 Questions (Full Paper 1)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 h-12 text-lg mt-4 shadow-lg shadow-emerald-900/50"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating Test via Gemini AI...
                </>
              ) : (
                "Generate Mock Test"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
