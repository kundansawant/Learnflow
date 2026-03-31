"use client";

import { motion } from "framer-motion";
import { ArrowRight, Search, Zap, Play, BookText, BrainCircuit, Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });
  }, [supabase.auth]);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    if (!user) {
      router.push("/login");
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, level: "beginner" }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Failed to generate lesson");
        setIsGenerating(false);
        return;
      }

      // Ideally redirect to the lesson page, e.g. /lesson/[id]
      // But for now, we'll just redirect to dashboard
      router.push("/dashboard");
      router.refresh();

    } catch (error) {
      console.error(error);
      alert("An error occurred");
      setIsGenerating(false);
    }
  };
  return (
    <div className="min-h-screen bg-black text-white selection:bg-purple-500/30 overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">LearnFlow</span>
          </div>
          <div className="flex items-center gap-6">
            {user ? (
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-full bg-white text-black text-sm font-semibold hover:bg-gray-200 transition-colors"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="px-4 py-2 rounded-full bg-white text-black text-sm font-semibold hover:bg-gray-200 transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-20 px-6">
        {/* Hero Section */}
        <div className="max-w-4xl mx-auto text-center mt-12 mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-8">
              <span className="flex h-2 w-2 rounded-full bg-purple-500 animate-pulse"></span>
              <span className="text-sm font-medium text-gray-300">LearnFlow AI is now in beta</span>
            </div>

            <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight mb-8">
              Learn <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">Anything.</span> <br /> Instantly.
            </h1>

            <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
              Type a topic and our AI will generate your personal animated video course and study guide in seconds. Stop searching, start learning.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative max-w-2xl mx-auto group"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative flex items-center bg-zinc-900 border border-zinc-800 rounded-3xl p-2 pl-6 shadow-2xl">
              <Search className="w-6 h-6 text-gray-500" />
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                disabled={isGenerating}
                placeholder="What do you want to learn today?"
                className="w-full bg-transparent border-none text-white px-4 py-4 focus:outline-none focus:ring-0 text-lg placeholder-gray-500 disabled:opacity-50"
              />
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !topic.trim()}
                className="bg-white text-black px-6 py-4 rounded-2xl font-semibold flex items-center gap-2 hover:bg-gray-200 transition-colors whitespace-nowrap disabled:opacity-50 disabled:hover:bg-white min-w-[180px] justify-center"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    Start Learning <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* Quick Topics */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap justify-center gap-3 mt-10"
          >
            <span className="text-gray-500 text-sm py-2 px-2">Try:</span>
            {["Quantum Physics", "React Hooks", "Roman Empire", "Machine Learning"].map((t) => (
              <button
                key={t}
                onClick={() => setTopic(t)}
                className="px-4 py-2 rounded-full border border-zinc-800 bg-zinc-900/50 text-sm text-gray-300 hover:border-zinc-700 hover:text-white transition-colors"
              >
                {t}
              </button>
            ))}
          </motion.div>
        </div>

        {/* How it Works */}
        <div className="max-w-7xl mx-auto mt-32">
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Zap className="text-yellow-500" />}
              title="1. Tell us what you want"
              desc="Enter any topic in the world. From high school biology to advanced astrophysics."
              delay={0.1}
            />
            <FeatureCard
              icon={<Play className="text-blue-500" />}
              title="2. Watch your video"
              desc="We instantly generate an animated, narrated video explaining your topic step-by-step."
              delay={0.2}
            />
            <FeatureCard
              icon={<BookText className="text-purple-500" />}
              title="3. Read the guide"
              desc="Download the automatically generated PDF study guide complete with examples and a quiz."
              delay={0.3}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, desc, delay = 0 }: { icon: React.ReactNode, title: string, desc: string, delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="p-8 rounded-3xl bg-zinc-900/50 border border-zinc-800 hover:border-purple-500/50 transition-all cursor-default shadow-lg group"
    >
      <div className="w-12 h-12 bg-zinc-800 group-hover:bg-purple-500/20 rounded-2xl flex items-center justify-center mb-6 transition-colors">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-3 group-hover:text-purple-400 transition-colors">{title}</h3>
      <p className="text-gray-400 leading-relaxed">{desc}</p>
    </motion.div>
  );
}
