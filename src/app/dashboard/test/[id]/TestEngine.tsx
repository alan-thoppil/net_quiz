"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, CheckCircle2, AlertCircle, Flag, ChevronRight, ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

type Question = {
  id: string;
  content: string;
  options: string[];
  type: string;
  correctAnswer: string;
  explanation: string;
  conceptRef: string | null;
  pyqRelevance: string | null;
};

export default function TestEngine({ 
  testId, 
  title, 
  questions 
}: { 
  testId: string; 
  title: string; 
  questions: Question[]; 
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<number, boolean>>({});
  const [timeLeft, setTimeLeft] = useState(questions.length * 60); // 1 min per question
  const [isSubmitted, setIsSubmitted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (isSubmitted) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isSubmitted]);

  const currentQ = questions[currentIndex];

  const handleSelectOption = (opt: string) => {
    if (isSubmitted) return;
    setAnswers(prev => ({ ...prev, [currentIndex]: opt }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) setCurrentIndex(curr => curr + 1);
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex(curr => curr - 1);
  };

  const toggleMarkReview = () => {
    setMarkedForReview(prev => ({ ...prev, [currentIndex]: !prev[currentIndex] }));
  };

  const handleSubmit = async () => {
    setIsSubmitted(true);
    const correctCount = questions.filter((q, i) => answers[i] === q.correctAnswer).length;
    const score = correctCount * 2;
    try {
      await fetch("/api/save-score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testId, score }),
      });
    } catch (e) {
      console.error("Failed to save score");
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (isSubmitted) {
    const correctCount = questions.filter((q, i) => answers[i] === q.correctAnswer).length;
    const score = correctCount * 2; // 2 marks per question
    
    return (
      <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-500">
            Test Completed!
          </h1>
          <p className="text-xl text-gray-400">You scored {score} out of {questions.length * 2} marks.</p>
          <div className="flex justify-center gap-4 text-sm mt-4">
            <span className="bg-emerald-900/30 text-emerald-400 px-4 py-2 rounded-full font-medium">
              Correct: {correctCount}
            </span>
            <span className="bg-red-900/30 text-red-400 px-4 py-2 rounded-full font-medium">
              Incorrect: {questions.length - correctCount}
            </span>
          </div>
          <Button onClick={() => router.push("/dashboard")} className="mt-6 bg-blue-600 hover:bg-blue-700">
            Back to Dashboard
          </Button>
        </div>

        <div className="space-y-6 mt-12">
          <h2 className="text-2xl font-bold">Detailed Analysis</h2>
          {questions.map((q, i) => {
            const isCorrect = answers[i] === q.correctAnswer;
            const didAttempt = answers[i] !== undefined;

            return (
              <Card key={i} className={`border-l-4 ${isCorrect ? 'border-l-emerald-500' : didAttempt ? 'border-l-red-500' : 'border-l-gray-500'} bg-slate-900/50 border-y-0 border-r-0`}>
                <CardContent className="p-6 space-y-4">
                  <div className="flex gap-3">
                    <span className="font-bold text-gray-500">Q{i + 1}.</span>
                    <p className="font-medium text-lg text-gray-200">{q.content}</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-8">
                    {q.options.map((opt, oIdx) => (
                      <div 
                        key={oIdx} 
                        className={`p-3 rounded-lg border ${
                          opt === q.correctAnswer 
                            ? 'bg-emerald-900/30 border-emerald-500/50 text-emerald-200' 
                            : opt === answers[i] 
                              ? 'bg-red-900/30 border-red-500/50 text-red-200' 
                              : 'bg-slate-800/50 border-gray-700/50 text-gray-400'
                        }`}
                      >
                        {opt}
                      </div>
                    ))}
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
    );
  }

  return (
    <div className="flex h-full bg-slate-950">
      {/* Main Exam Area */}
      <div className="flex-1 flex flex-col min-h-0">
        <header className="h-16 flex items-center justify-between px-6 border-b border-gray-800 bg-slate-900">
          <h2 className="font-bold text-lg truncate pr-4 text-gray-200">{title}</h2>
          <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-lg font-mono text-xl text-amber-400 shrink-0">
            <Clock className="w-5 h-5" />
            {formatTime(timeLeft)}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-10">
          <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-right-4 duration-300">
            <div className="flex justify-between items-end border-b border-gray-800 pb-4">
              <span className="text-xl font-bold text-gray-400">Question {currentIndex + 1} of {questions.length}</span>
              <span className="bg-blue-900/30 text-blue-400 px-3 py-1 rounded text-sm font-medium">2 Marks</span>
            </div>

            <p className="text-xl md:text-2xl leading-relaxed font-medium text-gray-100">
              {currentQ.content}
            </p>

            <div className="space-y-3 pt-4">
              {currentQ.options.map((opt, i) => {
                const isSelected = answers[currentIndex] === opt;
                return (
                  <button
                    key={i}
                    onClick={() => handleSelectOption(opt)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4 ${
                      isSelected 
                        ? "border-blue-500 bg-blue-900/20 text-white shadow-[0_0_15px_rgba(59,130,246,0.15)]" 
                        : "border-gray-800 bg-slate-900 hover:border-gray-600 hover:bg-slate-800 text-gray-300"
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      isSelected ? "border-blue-500 text-blue-500" : "border-gray-600 text-transparent"
                    }`}>
                      {isSelected && <div className="w-3 h-3 rounded-full bg-blue-500" />}
                    </div>
                    <span className="text-lg">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <footer className="h-20 border-t border-gray-800 bg-slate-900 flex items-center justify-between px-6 shrink-0">
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={toggleMarkReview}
              className={`border-gray-700 bg-slate-800 ${markedForReview[currentIndex] ? 'text-amber-400 border-amber-500/50' : 'text-gray-300'}`}
            >
              <Flag className="w-4 h-4 mr-2" />
              {markedForReview[currentIndex] ? "Marked for Review" : "Mark for Review"}
            </Button>
            <Button 
              variant="ghost" 
              onClick={() => setAnswers(prev => { const newAns = {...prev}; delete newAns[currentIndex]; return newAns; })}
              className="text-gray-400 hover:text-white"
            >
              Clear Response
            </Button>
          </div>
          
          <div className="flex gap-3">
            <Button variant="outline" onClick={handlePrev} disabled={currentIndex === 0} className="border-gray-700 bg-slate-800 hover:bg-slate-700">
              <ChevronLeft className="w-4 h-4 mr-1" /> Previous
            </Button>
            {currentIndex === questions.length - 1 ? (
              <Button onClick={handleSubmit} className="bg-emerald-600 hover:bg-emerald-700">
                Submit Test <CheckCircle2 className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleNext} className="bg-blue-600 hover:bg-blue-700">
                Save & Next <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </div>
        </footer>
      </div>

      {/* Right Question Palette */}
      <div className="w-72 border-l border-gray-800 bg-slate-900 hidden lg:flex flex-col">
        <div className="p-4 border-b border-gray-800 shrink-0">
          <h3 className="font-bold text-gray-200">Question Palette</h3>
        </div>
        
        <ScrollArea className="flex-1 p-4">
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
                  onClick={() => setCurrentIndex(i)}
                  className={`w-12 h-12 rounded-lg border flex items-center justify-center font-medium transition-all ${bgClass}`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-gray-800 shrink-0 text-sm space-y-2 text-gray-400">
          <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-emerald-600/30 border border-emerald-500" /> Answered</div>
          <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-amber-600/30 border border-amber-500" /> Marked</div>
          <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-purple-600/30 border border-purple-500" /> Answered & Marked</div>
          <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-slate-800 border border-gray-700" /> Not Answered</div>
        </div>
      </div>
    </div>
  );
}
