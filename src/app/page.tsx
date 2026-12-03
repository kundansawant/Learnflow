"use client";

import { motion } from "framer-motion";
import { Search, Zap, Play, BookText, BrainCircuit, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const router = useRouter();

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setErrorMsg(null);
    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, level: "beginner" }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || "Failed to generate lesson");
        setIsGenerating(false);
        return;
      }

      sessionStorage.setItem(
        "local_lesson",
        JSON.stringify({
          id: "local",
          topic,
          level: "beginner",
          script_json: data,
        })
      );
      router.push("/lesson/local");
    } catch (error) {
      console.error(error);
      setErrorMsg("Network error while generating lesson.");
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white selection:bg-[#b9abff]/30 overflow-hidden">
      {/* Smoked-glass Navigation */}
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 w-[89vw] max-w-6xl z-50 rounded-2xl border border-white/10 bg-[#17171b]/80 backdrop-blur-xl shadow-[0_8px_40px_rgba(0,0,0,0.6)]">
        <div className="px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-white/10 border border-white/15 flex items-center justify-center">
              <BrainCircuit className="w-4 h-4 text-[#b9abff]" />
            </div>
            <span className="font-semibold text-base tracking-tight">LearnFlow</span>
          </div>
          <div className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className="px-4 py-1.5 rounded-md bg-[#f4f4f5] text-[#09090b] text-sm font-medium hover:bg-[#36d67e] transition-colors"
            >
              Open studio
            </Link>
          </div>
        </div>
      </nav>

      <main className="pt-36 pb-20 px-6 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="rounded-2xl border border-white/10 bg-[#17171b]/80 backdrop-blur-xl p-8 md:p-14 shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
        >
          <p className="text-[11px] uppercase tracking-[0.2em] text-white/40 mb-5 font-medium">
            REAL-TIME LEARNING STUDIO
          </p>
          <h1 className="text-5xl md:text-7xl font-medium tracking-[-0.045em] leading-[0.97] bg-gradient-to-b from-[#dcdce0] to-[#bdbdc3] bg-clip-text text-transparent mb-6">
            Designed
            <br />
            for mastery.
          </h1>
          <p className="text-white/55 text-base md:text-lg max-w-xl mb-10 leading-relaxed">
            Generate blueprint-style animated lessons, voiceovers, study guides, and quizzes on any topic in seconds.
          </p>

          {/* Topic Input */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-[#050507]/80 border border-white/10 rounded-xl p-2 focus-within:border-[#b9abff]/50 transition-colors">
            <div className="flex items-center flex-1 px-3">
              <Search className="w-4 h-4 text-white/40 shrink-0" />
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                disabled={isGenerating}
                placeholder="Type any topic (e.g. How a 4-Stroke Engine Works)..."
                className="w-full bg-transparent border-none text-white px-3 py-2.5 text-sm focus:outline-none placeholder-white/35 disabled:opacity-50"
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !topic.trim()}
              className="px-5 py-2.5 rounded-lg bg-[#f4f4f5] text-[#09090b] text-sm font-medium hover:bg-[#36d67e] transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shrink-0"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Generating...
                </>
              ) : (
                "Generate"
              )}
            </button>
          </div>

          {errorMsg && (
            <p className="mt-3 text-sm text-red-400">{errorMsg}</p>
          )}

          {/* Feature Shards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-10 pt-8 border-t border-white/10">
            <div className="p-4 rounded-xl bg-[#050507]/60 border border-white/5">
              <Play className="w-4 h-4 text-[#36d67e] mb-2" />
              <h3 className="text-sm font-medium text-white mb-1">Blueprint Video</h3>
              <p className="text-xs text-white/50">Technical SVG diagrams with live voiceover.</p>
            </div>
            <div className="p-4 rounded-xl bg-[#050507]/60 border border-white/5">
              <BookText className="w-4 h-4 text-[#b9abff] mb-2" />
              <h3 className="text-sm font-medium text-white mb-1">Study Guide & PDF</h3>
              <p className="text-xs text-white/50">Structured notes ready to export anytime.</p>
            </div>
            <div className="p-4 rounded-xl bg-[#050507]/60 border border-white/5">
              <Zap className="w-4 h-4 text-yellow-400 mb-2" />
              <h3 className="text-sm font-medium text-white mb-1">Knowledge Check</h3>
              <p className="text-xs text-white/50">Interactive quiz with instant explanations.</p>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
