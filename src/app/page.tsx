import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-b from-slate-900 to-black text-white">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
        <p className="fixed left-0 top-0 flex w-full justify-center border-b border-gray-800 bg-gradient-to-b from-zinc-900 pb-6 pt-8 backdrop-blur-2xl lg:static lg:w-auto lg:rounded-xl lg:border lg:bg-gray-900 lg:p-4">
          AI-Powered UGC NET Prep
        </p>
      </div>

      <div className="relative flex place-items-center mt-20 md:mt-32">
        <div className="text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 mb-6">
            Master UGC NET
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto mb-10">
            Generate AI-powered mock tests, analyze syllabus, and practice repeated concepts using Gemini AI.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/dashboard">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg rounded-full shadow-lg shadow-blue-500/20 transition-all hover:scale-105">
                Get Started
              </Button>
            </Link>
            <Link href="/about">
              <Button size="lg" variant="outline" className="border-gray-700 text-gray-300 hover:text-white hover:bg-gray-800 px-8 py-6 text-lg rounded-full transition-all">
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="mb-32 grid text-center lg:max-w-5xl lg:w-full lg:mb-0 lg:grid-cols-3 lg:text-left mt-24 gap-8">
        <div className="group rounded-2xl border border-gray-800 bg-gray-900/50 px-5 py-6 transition-colors hover:border-blue-500/50 hover:bg-gray-800/50">
          <h2 className="mb-3 text-2xl font-semibold">
            AI Syllabus Analysis <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">-&gt;</span>
          </h2>
          <p className="m-0 max-w-[30ch] text-sm opacity-70 text-gray-400">
            Upload PDFs to extract topics, important concepts, and weightage.
          </p>
        </div>

        <div className="group rounded-2xl border border-gray-800 bg-gray-900/50 px-5 py-6 transition-colors hover:border-emerald-500/50 hover:bg-gray-800/50">
          <h2 className="mb-3 text-2xl font-semibold">
            Smart Mock Tests <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">-&gt;</span>
          </h2>
          <p className="m-0 max-w-[30ch] text-sm opacity-70 text-gray-400">
            Real CBT simulation focusing on repeated PYQ trends.
          </p>
        </div>

        <div className="group rounded-2xl border border-gray-800 bg-gray-900/50 px-5 py-6 transition-colors hover:border-purple-500/50 hover:bg-gray-800/50">
          <h2 className="mb-3 text-2xl font-semibold">
            Deep Analytics <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">-&gt;</span>
          </h2>
          <p className="m-0 max-w-[30ch] text-sm opacity-70 text-gray-400">
            Track performance, identify weak areas, and get study plans.
          </p>
        </div>
      </div>
    </main>
  );
}
