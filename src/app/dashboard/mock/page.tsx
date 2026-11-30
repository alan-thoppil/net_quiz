"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GraduationCap, Timer, FileText, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function MockExamPage() {
  const [paper2Subject, setPaper2Subject] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paper2Subject.trim()) {
      toast.error("Please enter your Paper 2 subject / specialization");
      return;
    }

    setLoading(true);
    const toastId = toast.loading(
      "Generating 150 questions (Paper 1 + Paper 2) using Gemini AI… This may take up to 2 minutes."
    );

    try {
      const res = await fetch("/api/generate-mock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paper2Subject }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate mock exam");

      toast.success("Full mock exam ready! Good luck!", { id: toastId });
      router.push(`/dashboard/test/${data.mockTestId}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      toast.error(message, { id: toastId });
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in zoom-in duration-500 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="bg-amber-500/20 p-4 rounded-2xl">
          <GraduationCap className="w-10 h-10 text-amber-400" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-white">UGC NET Full Mock Exam</h1>
          <p className="text-gray-400 mt-1">Simulate the real exam — exact pattern, timing &amp; marking scheme</p>
        </div>
      </div>

      {/* Exam Info Cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-slate-900 border border-gray-800 rounded-xl p-4 text-center">
          <FileText className="w-6 h-6 text-blue-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">150</div>
          <div className="text-xs text-gray-500 mt-1">Total Questions</div>
          <div className="text-xs text-gray-600 mt-1">P1: 50 + P2: 100</div>
        </div>
        <div className="bg-slate-900 border border-gray-800 rounded-xl p-4 text-center">
          <Timer className="w-6 h-6 text-amber-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">3 hrs</div>
          <div className="text-xs text-gray-500 mt-1">Duration</div>
          <div className="text-xs text-gray-600 mt-1">180 minutes</div>
        </div>
        <div className="bg-slate-900 border border-gray-800 rounded-xl p-4 text-center">
          <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-white">300</div>
          <div className="text-xs text-gray-500 mt-1">Maximum Marks</div>
          <div className="text-xs text-gray-600 mt-1">2 marks per Q</div>
        </div>
      </div>

      {/* Marking Scheme */}
      <div className="bg-slate-900 border border-gray-800 rounded-xl p-5 mb-8 space-y-3">
        <h2 className="font-bold text-gray-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-400" />
          Official UGC NET Marking Scheme
        </h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-3 bg-emerald-900/20 border border-emerald-900/40 rounded-lg p-3">
            <span className="text-2xl font-bold text-emerald-400">+2</span>
            <div>
              <div className="text-emerald-300 font-semibold">Correct Answer</div>
              <div className="text-gray-500 text-xs">2 marks awarded</div>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-slate-800 border border-gray-700 rounded-lg p-3">
            <span className="text-2xl font-bold text-gray-400">0</span>
            <div>
              <div className="text-gray-300 font-semibold">Wrong / Skipped</div>
              <div className="text-gray-500 text-xs">No negative marking</div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs text-gray-500 pt-2 border-t border-gray-800">
          <div>📄 <strong className="text-gray-400">Paper 1:</strong> General — Teaching &amp; Research Aptitude (50 Qs × 2 = 100 marks)</div>
          <div>📄 <strong className="text-gray-400">Paper 2:</strong> Subject Specific (100 Qs × 2 = 200 marks)</div>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleStart}
        className="bg-slate-900 border border-amber-800/30 rounded-2xl p-6 space-y-5"
      >
        <div className="space-y-2">
          <Label className="text-gray-300 font-semibold">
            Paper 2 Subject / Specialization <span className="text-amber-400">*</span>
          </Label>
          <Input
            id="paper2-subject-input"
            placeholder="e.g. Computer Science &amp; Applications, Education, Commerce…"
            value={paper2Subject}
            onChange={(e) => setPaper2Subject(e.target.value)}
            className="bg-slate-950 border-gray-700 text-white h-12 text-base"
            required
            disabled={loading}
          />
          <p className="text-xs text-gray-500">
            Paper 1 (General Aptitude) questions are generated automatically. Enter your optional subject for Paper 2.
          </p>
        </div>

        <Button
          id="btn-start-mock-exam"
          type="submit"
          disabled={loading}
          className="w-full bg-amber-600 hover:bg-amber-700 h-13 text-lg font-bold shadow-lg shadow-amber-900/40 text-white py-4"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Generating Full Mock (150 Qs)…
            </>
          ) : (
            "🎯  Begin Full Mock Exam"
          )}
        </Button>

        {loading && (
          <p className="text-center text-xs text-gray-500 animate-pulse">
            Gemini AI is generating Paper 1 (50 Qs) followed by Paper 2 (100 Qs). Please wait…
          </p>
        )}
      </form>
    </div>
  );
}
