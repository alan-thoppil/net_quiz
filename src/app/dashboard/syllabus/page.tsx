"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen } from "lucide-react";
import { PAPER_1_SYLLABUS, PAPER_2_CS_SYLLABUS } from "@/lib/syllabus";

export default function SyllabusPage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">UGC NET Syllabus</h1>
        <p className="text-gray-400">Reference the official syllabus used by our AI to generate your mock tests.</p>
      </div>

      <Card className="bg-slate-900 border-gray-800">
        <CardHeader className="border-b border-gray-800 pb-4">
          <CardTitle className="flex items-center gap-2 text-white">
            <BookOpen className="w-5 h-5 text-blue-400" />
            Official Syllabus
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <Tabs defaultValue="paper1" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-slate-950 border border-gray-800">
              <TabsTrigger value="paper1" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                Paper 1 (General Paper)
              </TabsTrigger>
              <TabsTrigger value="paper2" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                Paper 2 (Computer Science)
              </TabsTrigger>
            </TabsList>

            <TabsContent value="paper1">
              <ScrollArea className="h-[600px] w-full rounded-md border border-gray-800 bg-slate-950 p-6">
                <pre className="text-gray-300 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                  {PAPER_1_SYLLABUS.trim()}
                </pre>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="paper2">
              <ScrollArea className="h-[600px] w-full rounded-md border border-gray-800 bg-slate-950 p-6">
                <pre className="text-gray-300 whitespace-pre-wrap font-sans text-sm leading-relaxed">
                  {PAPER_2_CS_SYLLABUS.trim()}
                </pre>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
