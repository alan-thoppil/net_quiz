"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Home, Settings, LogOut, FileText, BarChart } from "lucide-react";
import { signOut } from "next-auth/react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const links = [
    { name: "Overview", href: "/dashboard", icon: Home },
    { name: "Generate Test", href: "/dashboard/generate", icon: FileText },
    { name: "PYQ & Important", href: "/dashboard/practice", icon: BookOpen },
    { name: "Syllabus", href: "/dashboard/syllabus", icon: BookOpen },
    { name: "Analytics", href: "/dashboard/analytics", icon: BarChart },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-slate-950 text-white overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-gray-800 bg-slate-900 hidden md:flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-gray-800">
          <div className="bg-blue-600/20 p-2 rounded-lg">
            <BookOpen className="w-6 h-6 text-blue-400" />
          </div>
          <span className="font-bold text-lg tracking-tight">NET AI Prep</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors ${
                  isActive 
                    ? "bg-blue-600/10 text-blue-400" 
                    : "text-gray-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                <link.icon className="w-5 h-5" />
                <span className="font-medium">{link.name}</span>
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-gray-800">
          <button 
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex items-center gap-3 px-3 py-3 w-full rounded-lg text-gray-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 border-b border-gray-800 bg-slate-900/50 flex items-center px-6 md:hidden">
          <span className="font-bold text-lg">NET AI Prep</span>
        </header>
        <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-950">
          {children}
        </div>
      </main>
    </div>
  );
}
