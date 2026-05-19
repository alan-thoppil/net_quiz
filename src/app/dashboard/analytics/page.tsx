"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, BrainCircuit, LineChart, Target } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Performance Analytics</h1>
        <p className="text-gray-400">Deep dive into your UGC NET preparation stats.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-900 border-gray-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LineChart className="w-5 h-5 text-blue-400" />
              Score Progression
            </CardTitle>
          </CardHeader>
          <CardContent className="h-64 flex items-center justify-center text-gray-500 border border-dashed border-gray-800 rounded-lg m-4">
            [Chart Area: Recharts Integration Placeholder]
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-gray-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-400" />
              Accuracy by Topic
            </CardTitle>
          </CardHeader>
          <CardContent className="h-64 flex items-center justify-center text-gray-500 border border-dashed border-gray-800 rounded-lg m-4">
            [Radar Chart Area: Placeholder]
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border-gray-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-purple-400" />
            AI Insights & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-slate-900/50 rounded-lg border border-gray-800">
            <h4 className="font-bold text-emerald-400 mb-1">Strong Area: Teaching Aptitude</h4>
            <p className="text-sm text-gray-300">You consistently score above 85% in this area. Focus on solving assertion-reason type questions to maximize your marks.</p>
          </div>
          <div className="p-4 bg-slate-900/50 rounded-lg border border-gray-800">
            <h4 className="font-bold text-red-400 mb-1">Weak Area: Data Interpretation</h4>
            <p className="text-sm text-gray-300">Your accuracy is 35% and you spend an average of 4 minutes per question. We recommend daily practice of 1 DI set.</p>
          </div>
          <div className="p-4 bg-slate-900/50 rounded-lg border border-gray-800">
            <h4 className="font-bold text-amber-400 mb-1">Time Management Alert</h4>
            <p className="text-sm text-gray-300">You are spending too much time on Reading Comprehension. Try reading the questions before the passage.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
