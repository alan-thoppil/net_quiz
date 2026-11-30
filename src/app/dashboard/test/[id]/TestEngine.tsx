"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  Flag,
  ChevronRight,
  ChevronLeft,
  LayoutGrid,
  RotateCcw,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Question = {
  id: string;
  content: string;
  options: string[];
  type: string;
  correctAnswer: string;
  explanation: string;
  conceptRef: string | null;
  pyqRelevance: string | null;
  initialUserAnswer?: string | null;
  initialMarkedForReview?: boolean;
};

function buildInitialAnswers(questions: Question[], completed: boolean): Record<number, string> {
  if (!completed) return {};
  const map: Record<number, string> = {};
  questions.forEach((q, idx) => {
    if (q.initialUserAnswer) {
      map[idx] = q.initialUserAnswer;
    }
  });
  return map;
}

function buildInitialMarked(questions: Question[], completed: boolean): Record<number, boolean> {
  if (!completed) return {};
  const map: Record<number, boolean> = {};
  questions.forEach((q, idx) => {
    if (q.initialMarkedForReview) {
      map[idx] = true;
    }
  });
  return map;
}

export default function TestEngine({
  testId,
  title,
  questions,
  mockMode = false,
  paper1Count = 0,
  initialCompleted = false,
}: {
  testId: string;
  title: string;
  questions: Question[];
  mockMode?: boolean;
  paper1Count?: number;
  initialCompleted?: boolean;
}) {
  const initialDuration = mockMode ? 10800 : Math.max(questions.length * 60, 60);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>(() =>
    buildInitialAnswers(questions, initialCompleted)
  );
  const [markedForReview, setMarkedForReview] = useState<Record<number, boolean>>(() =>
    buildInitialMarked(questions, initialCompleted)
  );
  const [timeLeft, setTimeLeft] = useState(initialCompleted ? 0 : initialDuration);
  const [isSubmitted, setIsSubmitted] = useState(initialCompleted);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMobilePalette, setShowMobilePalette] = useState(false);
  const router = useRouter();

  // Keep refs synced so timer auto-submit always sends the latest answers.
  const answersRef = useRef(answers);
  const markedRef = useRef(markedForReview);
  const timeLeftRef = useRef(timeLeft);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    markedRef.current = markedForReview;
  }, [markedForReview]);

  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  const handleSubmit = useCallback(async () => {
    if (isSubmittingRef.current || isSubmitted) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);

    const currentAnswers = answersRef.current;
    const currentMarked = markedRef.current;
    const elapsed = Math.max(0, initialDuration - timeLeftRef.current);
    const correctCount = questions.filter(
      (q, i) => currentAnswers[i]?.trim() === q.correctAnswer.trim()
    ).length;
    const score = correctCount * 2;

    try {
      const res = await fetch("/api/save-score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          testId,
          score,
          answers: currentAnswers,
          markedForReview: currentMarked,
          timeTaken: elapsed,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        toast.error(errData.error || "Score saved locally, but failed to sync to database.");
      } else {
        toast.success("Test submitted!");
        router.refresh();
      }
    } catch {
      toast.error("Network error while saving score.");
    } finally {
      setIsSubmitted(true);
      setIsSubmitting(false);
      isSubmittingRef.current = false;
    }
  }, [initialDuration, isSubmitted, questions, router, testId]);

  useEffect(() => {
    if (isSubmitted || questions.length === 0) return;
    const timer = setInterval(() => {
      const next = timeLeftRef.current - 1;
      if (next <= 0) {
        clearInterval(timer);
        timeLeftRef.current = 0;
        setTimeLeft(0);
        void handleSubmit();
      } else {
        timeLeftRef.current = next;
        setTimeLeft(next);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isSubmitted, questions.length, handleSubmit]);

  const handleRetake = () => {
    setAnswers({});
    setMarkedForReview({});
    setCurrentIndex(0);
    setTimeLeft(initialDuration);
    setIsSubmitted(false);
    setShowMobilePalette(false);
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) {
      return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s
        .toString()
        .padStart(2, "0")}`;
    }
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (questions.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-amber-400" />
        <h2 className="text-2xl font-bold text-white">No Questions Found</h2>
        <p className="text-gray-400 max-w-md">
          This test does not contain any questions. Try generating a new test.
        </p>
        <Button onClick={() => router.push("/dashboard/generate")} className="bg-blue-600 hover:bg-blue-700">
          Generate New Test
        </Button>
      </div>
    );
  }

  const currentQ = questions[currentIndex] ?? questions[0];

  const handleSelectOption = (opt: string) => {
    if (isSubmitted) return;
    setAnswers((prev) => ({ ...prev, [currentIndex]: opt }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) setCurrentIndex((curr) => curr + 1);
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex((curr) => curr - 1);
  };

  const toggleMarkReview = () => {
    setMarkedForReview((prev) => ({ ...prev, [currentIndex]: !prev[currentIndex] }));
  };

  if (isSubmitted) {
    const correctCount = questions.filter(
      (q, i) => answers[i]?.trim() === q.correctAnswer.trim()
    ).length;
    const score = correctCount * 2;
    const attemptedCount = Object.keys(answers).length;

    const p1Correct =
      mockMode && paper1Count > 0
        ? questions
            .slice(0, paper1Count)
            .filter((q, i) => answers[i]?.trim() === q.correctAnswer.trim()).length
        : null;
    const p2Correct =
      mockMode && paper1Count > 0
        ? questions
            .slice(paper1Count)
            .filter((q, i) => answers[paper1Count + i]?.trim() === q.correctAnswer.trim()).length
        : null;

    return (
      <div className="h-full overflow-y-auto p-6 md:p-10">
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in zoom-in duration-500 pb-10">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-500">
              {mockMode ? "Mock Exam Completed!" : "Test Completed!"}
            </h1>
            <p className="text-xl text-gray-400">
              You scored <strong className="text-white">{score}</strong> out of {questions.length * 2} marks.
            </p>
            {mockMode && p1Correct !== null && p2Correct !== null && (
              <div className="flex justify-center gap-4 text-sm mt-2 flex-wrap">
                <span className="bg-blue-900/30 text-blue-300 px-4 py-2 rounded-full font-medium border border-blue-800/50">
                  Paper 1: {p1Correct * 2}/{paper1Count * 2} marks
                </span>
                <span className="bg-amber-900/30 text-amber-300 px-4 py-2 rounded-full font-medium border border-amber-800/50">
                  Paper 2: {p2Correct * 2}/{(questions.length - paper1Count) * 2} marks
                </span>
              </div>
            )}
            <div className="flex justify-center gap-4 text-sm mt-2 flex-wrap">
              <span className="bg-emerald-900/30 text-emerald-400 px-4 py-2 rounded-full font-medium">
                Correct: {correctCount}
              </span>
              <span className="bg-red-900/30 text-red-400 px-4 py-2 rounded-full font-medium">
                Wrong: {Math.max(0, attemptedCount - correctCount)}
              </span>
              <span className="bg-slate-800 text-gray-300 px-4 py-2 rounded-full font-medium">
                Skipped: {questions.length - attemptedCount}
              </span>
            </div>
            <div className="flex justify-center gap-3 pt-4 flex-wrap">
              <Button onClick={() => router.push("/dashboard")} className="bg-blue-600 hover:bg-blue-700">
                Back to Dashboard
              </Button>
              <Button
                variant="outline"
                onClick={handleRetake}
                className="border-gray-700 bg-slate-900 text-gray-200 hover:bg-slate-800"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Retake Test
              </Button>
            </div>
          </div>

          <div className="space-y-6 mt-12">
            <h2 className="text-2xl font-bold text-white">Detailed Analysis</h2>
            {questions.map((q, i) => {
              const userAns = answers[i];
              const isCorrect = userAns?.trim() === q.correctAnswer.trim();
              const didAttempt = userAns !== undefined;

              return (
                <Card
                  key={q.id + i}
                  className={`border-l-4 ${
                    isCorrect
                      ? "border-l-emerald-500"
                      : didAttempt
                        ? "border-l-red-500"
                        : "border-l-gray-500"
                  } bg-slate-900/50 border-y-0 border-r-0`}
                >
                  <CardContent className="p-6 space-y-4">
                    <div className="flex gap-3">
                      <span className="font-bold text-gray-500">Q{i + 1}.</span>
                      <p className="font-medium text-lg text-gray-200 whitespace-pre-line">{q.content}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-8">
                      {q.options.map((opt, oIdx) => {
                        const isOptCorrect = opt.trim() === q.correctAnswer.trim();
                        const isOptSelected = opt === userAns;
                        return (
                          <div
                            key={oIdx}
                            className={`p-3 rounded-lg border ${
                              isOptCorrect
                                ? "bg-emerald-900/30 border-emerald-500/50 text-emerald-200"
                                : isOptSelected
                                  ? "bg-red-900/30 border-red-500/50 text-red-200"
                                  : "bg-slate-800/50 border-gray-700/50 text-gray-400"
                            }`}
                          >
                            {opt}
                          </div>
                        );
                      })}
                    </div>

                    <div className="pl-8 pt-4 space-y-3">
                      <div className="bg-blue-900/20 border border-blue-800/30 rounded-lg p-4 text-sm text-blue-200">
                        <p className="font-bold mb-1">Explanation:</p>
                        <p>{q.explanation}</p>
                      </div>
                      {q.pyqRelevance && (
                        <div className="inline-flex items-center text-xs bg-amber-900/20 text-amber-400 px-2 py-1 rounded">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          PYQ Trend: {q.pyqRelevance}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const paletteContent = (
    <>
      <ScrollArea className="flex-1 p-4">
        {mockMode && paper1Count > 0 && (
          <div className="mb-3 space-y-1 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" /> Paper 1: Q1–{paper1Count}
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Paper 2: Q{paper1Count + 1}–
              {questions.length}
            </div>
          </div>
        )}
        <div className="grid grid-cols-4 gap-2">
          {questions.map((_, i) => {
            const isAns = answers[i] !== undefined;
            const isMarked = markedForReview[i];
            const isCurr = i === currentIndex;

            let bgClass = "bg-slate-800 text-gray-400 border-gray-700";
            if (isCurr) bgClass = "bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-900/50 scale-110 z-10";
            else if (isAns && isMarked) bgClass = "bg-purple-600/30 text-purple-400 border-purple-500";
            else if (isAns) bgClass = "bg-emerald-600/30 text-emerald-400 border-emerald-500";
            else if (isMarked) bgClass = "bg-amber-600/30 text-amber-400 border-amber-500";

            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setCurrentIndex(i);
                  setShowMobilePalette(false);
                }}
                className={`w-12 h-12 rounded-lg border flex items-center justify-center font-medium transition-all ${bgClass}`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-gray-800 shrink-0 text-sm space-y-2 text-gray-400">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-emerald-600/30 border border-emerald-500" /> Answered (
          {Object.keys(answers).length})
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-amber-600/30 border border-amber-500" /> Marked
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-purple-600/30 border border-purple-500" /> Answered &amp; Marked
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-slate-800 border border-gray-700" /> Not Answered
        </div>
      </div>
    </>
  );

  return (
    <div className="flex h-full bg-slate-950 relative">
      {/* Main Exam Area */}
      <div className="flex-1 flex flex-col min-h-0">
        <header className="h-16 flex items-center justify-between px-4 md:px-6 border-b border-gray-800 bg-slate-900 gap-3 shrink-0">
          <h2 className="font-bold text-base md:text-lg truncate text-gray-200">{title}</h2>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowMobilePalette(true)}
              className="lg:hidden border-gray-700 bg-slate-800 text-gray-200"
            >
              <LayoutGrid className="w-4 h-4 mr-1" />
              {currentIndex + 1}/{questions.length}
            </Button>
            <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg font-mono text-base md:text-xl text-amber-400">
              <Clock className="w-4 h-4 md:w-5 md:h-5" />
              {formatTime(timeLeft)}
            </div>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              size="sm"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-10">
          <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-right-4 duration-300">
            <div className="flex justify-between items-end border-b border-gray-800 pb-4">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xl font-bold text-gray-400">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                {mockMode && paper1Count > 0 && (
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded ${
                      currentIndex < paper1Count
                        ? "bg-blue-900/40 text-blue-300 border border-blue-800/50"
                        : "bg-amber-900/40 text-amber-300 border border-amber-800/50"
                    }`}
                  >
                    {currentIndex < paper1Count ? "Paper 1 — General" : "Paper 2 — Subject"}
                  </span>
                )}
              </div>
              <span className="bg-blue-900/30 text-blue-400 px-3 py-1 rounded text-sm font-medium shrink-0">
                2 Marks
              </span>
            </div>

            <p className="text-xl md:text-2xl leading-relaxed font-medium text-gray-100 whitespace-pre-line">{currentQ.content}</p>

            <div className="space-y-3 pt-4">
              {currentQ.options.map((opt, i) => {
                const isSelected = answers[currentIndex] === opt;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSelectOption(opt)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                      isSelected
                        ? "border-blue-500 bg-blue-900/20 text-white shadow-[0_0_15px_rgba(59,130,246,0.15)]"
                        : "border-gray-800 bg-slate-900 hover:border-gray-600 hover:bg-slate-800 text-gray-300"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? "border-blue-500 text-blue-500" : "border-gray-600 text-transparent"
                      }`}
                    >
                      {isSelected && <div className="w-3 h-3 rounded-full bg-blue-500" />}
                    </div>
                    <span className="text-lg">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <footer className="min-h-20 py-3 border-t border-gray-800 bg-slate-900 flex flex-wrap items-center justify-between gap-3 px-4 md:px-6 shrink-0">
          <div className="flex gap-2 md:gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={toggleMarkReview}
              className={`border-gray-700 bg-slate-800 ${
                markedForReview[currentIndex] ? "text-amber-400 border-amber-500/50" : "text-gray-300"
              }`}
            >
              <Flag className="w-4 h-4 mr-2" />
              {markedForReview[currentIndex] ? "Marked" : "Mark for Review"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() =>
                setAnswers((prev) => {
                  const newAns = { ...prev };
                  delete newAns[currentIndex];
                  return newAns;
                })
              }
              className="text-gray-400 hover:text-white"
            >
              Clear
            </Button>
          </div>

          <div className="flex gap-2 md:gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="border-gray-700 bg-slate-800 hover:bg-slate-700"
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> Previous
            </Button>
            {currentIndex === questions.length - 1 ? (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {isSubmitting ? "Submitting..." : "Submit Test"} <CheckCircle2 className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button type="button" onClick={handleNext} className="bg-blue-600 hover:bg-blue-700">
                Save &amp; Next <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </div>
        </footer>
      </div>

      {/* Desktop Question Palette */}
      <div className="w-72 border-l border-gray-800 bg-slate-900 hidden lg:flex flex-col">
        <div className="p-4 border-b border-gray-800 shrink-0">
          <h3 className="font-bold text-gray-200">Question Palette</h3>
        </div>
        {paletteContent}
      </div>

      {/* Mobile Question Palette Overlay */}
      {showMobilePalette && (
        <div className="fixed inset-0 z-50 bg-black/70 lg:hidden flex justify-end">
          <div className="w-72 max-w-full bg-slate-900 border-l border-gray-800 flex flex-col h-full">
            <div className="p-4 border-b border-gray-800 flex items-center justify-between shrink-0">
              <h3 className="font-bold text-gray-200">Question Palette</h3>
              <button
                type="button"
                onClick={() => setShowMobilePalette(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {paletteContent}
          </div>
        </div>
      )}
    </div>
  );
}
