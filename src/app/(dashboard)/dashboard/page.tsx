"use client";

import { motion } from "framer-motion";
import { Search, PlayCircle, Clock, BarChart, Loader2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

// Extend this interface based on your schema
interface Lesson {
    id: string;
    topic: string;
    level: string;
    created_at: string;
    script_json?: {
        title?: string;
        scenes?: Array<{
            durationInSeconds: number;
        }>;
    };
}

export default function DashboardPage() {
    const supabase = createClient();
    const router = useRouter();
    const [topic, setTopic] = useState("");
    const [level, setLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [isLoadingLessons, setIsLoadingLessons] = useState(true);

    useEffect(() => {
        async function loadData() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                const raw = sessionStorage.getItem("local_lesson");
                if (raw) {
                    try {
                        setLessons([JSON.parse(raw)]);
                    } catch { /* ignore */ }
                }
                setIsLoadingLessons(false);
                return;
            }

            const { data, error } = await supabase
                .from('lessons')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (!error && data) {
                setLessons(data);
            }
            setIsLoadingLessons(false);
        }
        loadData();
    }, [supabase]);

    const handleGenerate = async () => {
        if (!topic.trim()) return;
        setErrorMsg(null);
        setIsGenerating(true);
        try {
            const response = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ topic, level }),
            });

            const data = await response.json();
            if (!response.ok) {
                setErrorMsg(data.error || "Failed to generate lesson");
                setIsGenerating(false);
                return;
            }

            sessionStorage.setItem("local_lesson", JSON.stringify({
                id: "local",
                topic,
                level,
                script_json: data,
            }));
            setTopic("");
            setIsGenerating(false);
            router.push("/lesson/local");

        } catch (error) {
            console.error(error);
            setErrorMsg("Network error while generating lesson. Please try again.");
            setIsGenerating(false);
        }
    };

    return (
        <div className="p-6 md:p-10 pb-24 h-full flex flex-col">
            {/* Search Header */}
            <div className="max-w-3xl mb-12">
                <h1 className="text-3xl font-bold mb-6">What do you want to learn today?</h1>
                <div className="relative flex items-center bg-[#17171b]/80 border border-white/10 rounded-2xl p-2 pl-4 shadow-lg focus-within:border-[#b9abff]/50 transition-colors">
                    <Search className="w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                        disabled={isGenerating}
                        placeholder="Type any topic here (e.g. Photosynthesis, Algebra, World War II)..."
                        className="w-full bg-transparent border-none text-white px-4 py-3 focus:outline-none focus:ring-0 placeholder-gray-500 disabled:opacity-50"
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating || !topic.trim()}
                        className="bg-[#f4f4f5] text-[#09090b] px-6 py-2.5 rounded-xl font-medium hover:bg-[#36d67e] transition-colors disabled:opacity-50 flex items-center gap-2 shrink-0"
                    >
                        {isGenerating ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating</> : "Generate"}
                    </button>
                </div>

                {/* Level selector & quick-pick topics */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        {(["beginner", "intermediate", "advanced"] as const).map((lvl) => (
                            <button
                                key={lvl}
                                type="button"
                                disabled={isGenerating}
                                onClick={() => setLevel(lvl)}
                                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                                    level === lvl
                                        ? "bg-[#b9abff] text-[#09090b]"
                                        : "bg-[#17171b] text-gray-400 hover:text-white border border-white/10"
                                }`}
                            >
                                {lvl}
                            </button>
                        ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        {["How a 4-Stroke Engine Works", "How HTTPS Works", "How Neural Networks Learn"].map((sample) => (
                            <button
                                key={sample}
                                type="button"
                                disabled={isGenerating}
                                onClick={() => setTopic(sample)}
                                className="px-3 py-1 rounded-full text-xs bg-zinc-900/80 hover:bg-zinc-800 text-gray-300 border border-zinc-800 transition-colors"
                            >
                                {sample}
                            </button>
                        ))}
                    </div>
                </div>

                {isGenerating && (
                    <p className="mt-3 text-sm text-purple-400">Generating blueprint diagrams, voiceover, and quiz (~15s)...</p>
                )}
                {errorMsg && (
                    <p className="mt-3 text-sm text-red-400 bg-red-950/40 border border-red-500/30 rounded-lg px-3 py-2">{errorMsg}</p>
                )}
            </div>

            {/* Content Rows */}
            <div className="flex-1 space-y-10">
                {isLoadingLessons ? (
                    <div className="flex items-center gap-2 text-gray-500">
                        <Loader2 className="w-4 h-4 animate-spin" /> Loading your lessons...
                    </div>
                ) : lessons.length > 0 ? (
                    <ContentRow title="Your Generated Lessons" items={lessons} />
                ) : (
                    <div className="text-center p-12 border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/30">
                        <h3 className="text-xl font-semibold mb-2">No lessons yet</h3>
                        <p className="text-gray-400">Generate your first topic above to start learning!</p>
                    </div>
                )}
            </div>
        </div>
    );
}

function ContentRow({ title, items }: { title: string, items: Lesson[] }) {
    return (
        <div>
            <h2 className="text-xl font-semibold mb-4 text-white/90">{title}</h2>

            {/* Horizontal Scroll Container */}
            <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide snap-x">
                {items.map((lesson, idx) => (
                    <Link href={`/lesson/${lesson.id}`} key={lesson.id}>
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.4, delay: idx * 0.1 }}
                            className="w-[280px] md:w-[320px] bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden group cursor-pointer hover:border-zinc-700 transition-colors snap-start flex-shrink-0 flex flex-col h-full"
                        >
                            {/* Thumbnail Placeholder */}
                            <div className={`h-40 w-full bg-gradient-to-br from-purple-900/50 to-blue-900/50 relative overflow-hidden shrink-0`}>
                                {/* Overlay */}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                                    <PlayCircle className="w-12 h-12 text-white" />
                                </div>

                                <div className="absolute top-3 left-3 px-2 py-1 bg-black/60 backdrop-blur-md rounded border border-white/10 text-xs font-medium uppercase tracking-wider">
                                    {lesson.level}
                                </div>
                            </div>

                            {/* Card Content */}
                            <div className="p-5 flex-1 flex flex-col">
                                <h3 className="font-semibold text-lg line-clamp-2 leading-snug mb-3 group-hover:text-purple-400 transition-colors flex-1">
                                    {lesson.script_json?.title || lesson.topic}
                                </h3>
                                <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
                                    <div className="flex items-center gap-1.5 opacity-80">
                                        <Clock className="w-4 h-4" />
                                        {lesson.script_json?.scenes ? `${Math.round(lesson.script_json.scenes.reduce((acc: number, s: { durationInSeconds: number }) => acc + s.durationInSeconds, 0) / 60)} min` : '-'}
                                    </div>
                                    <div className="flex items-center gap-1.5 opacity-80">
                                        <BarChart className="w-4 h-4" />
                                        {lesson.script_json?.scenes?.length || 0} scenes
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
