"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useParams, useRouter } from "next/navigation";
import { Loader2, ArrowLeft, Download } from "lucide-react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { LessonPlayer } from "@/components/video/LessonPlayer";
import { Scene } from "@/components/video/types";

interface QuizQuestion {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
}

interface LessonData {
    id: string;
    topic: string;
    level: string;
    script_json?: {
        title?: string;
        pdfGuide?: string;
        quiz?: QuizQuestion[];
        scenes?: Array<{
            text: string;
            durationInSeconds: number;
            visualContext: string;
            chapterTitle?: string;
        }>;
    };
}

export default function LessonPage() {
    const params = useParams();
    const router = useRouter();
    const supabase = createClient();
    const [lesson, setLesson] = useState<LessonData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [answers, setAnswers] = useState<Record<number, number>>({});

    useEffect(() => {
        async function fetchLesson() {
            if (params.id === "local") {
                const raw = sessionStorage.getItem("local_lesson");
                setLesson(raw ? JSON.parse(raw) : null);
                setIsLoading(false);
                return;
            }

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push("/login");
                return;
            }

            const { data, error } = await supabase
                .from('lessons')
                .select('*')
                .eq('id', params.id as string)
                .single();

            if (error || !data) {
                console.error("Error fetching lesson:", error);
                setLesson(null);
            } else {
                setLesson(data);
            }
            setIsLoading(false);
        }

        fetchLesson();
    }, [params.id, supabase, router]);

    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
            </div>
        );
    }

    if (!lesson) {
        return (
            <div className="flex h-full items-center justify-center flex-col gap-4">
                <p className="text-gray-400">Lesson not found.</p>
                <Link href="/dashboard" className="text-purple-400 hover:text-purple-300">Return to Dashboard</Link>
            </div>
        );
    }

    // Extract generated content from the JSON that was saved by Gemini
    const pdfGuideContent = lesson.script_json?.pdfGuide || "# Study Guide\nContent generation issue.";
    const scenes = lesson.script_json?.scenes || [];
    const quiz = lesson.script_json?.quiz || [];
    const lessonTitle = lesson.script_json?.title || lesson.topic;

    const handleDownloadPDF = async () => {
        const element = document.getElementById('pdf-content');
        if (!element) return;
        
        // Import html2pdf dynamically to avoid SSR issues
        const html2pdf = (await import('html2pdf.js')).default;
        
        const opt = {
            margin: 1,
            filename: `${lesson.topic.replace(/\s+/g, '_')}_Study_Guide.pdf`,
            image: { type: 'jpeg' as const, quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, logging: true },
            jsPDF: { unit: 'in' as const, format: 'letter' as const, orientation: 'portrait' as const }
        };

        html2pdf().set(opt).from(element).save();
    };

    return (
        <div className="flex flex-col h-full bg-[#050507]">
            {/* Header */}
            <header className="h-16 border-b border-white/10 flex items-center justify-between px-6 shrink-0 bg-[#17171b]/80 backdrop-blur-xl sticky top-0 z-10 hide-on-print">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard" className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <h1 className="font-semibold text-lg">{lessonTitle}</h1>
                        <p className="text-xs text-[#b9abff] uppercase tracking-widest">{lesson.level}</p>
                    </div>
                </div>

                <button
                    onClick={handleDownloadPDF}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 rounded-lg text-sm font-medium border border-zinc-800 transition-colors hide-on-print"
                >
                    <Download className="w-4 h-4" />
                    Save PDF
                </button>
            </header>

            {/* Split View Content */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                {/* Left Side: Video Player */}
                <div className="w-full lg:w-1/2 xl:w-7/12 border-b lg:border-b-0 lg:border-r border-white/10 bg-zinc-950/30 flex flex-col relative hide-on-print">
                    <div className="flex-1 w-full flex items-center justify-center p-6 relative group">
                        <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-center">
                            <LessonPlayer title={lessonTitle} scenes={scenes as Scene[]} lessonId={lesson.id} />
                        </div>
                    </div>
                </div>

                {/* Right Side: PDF Study Guide & Quiz */}
                <div className="w-full lg:w-1/2 xl:w-5/12 overflow-y-auto bg-zinc-950 print-content" id="pdf-content">
                    <div className="p-8 max-w-3xl mx-auto prose prose-invert prose-purple prose-img:rounded-xl">
                        <ReactMarkdown>
                            {pdfGuideContent}
                        </ReactMarkdown>
                    </div>
                    {quiz.length > 0 && (
                        <div className="p-8 pt-0 max-w-3xl mx-auto space-y-6 hide-on-print">
                            <h2 className="text-xl font-bold text-white border-t border-white/10 pt-6">Knowledge Check</h2>
                            {quiz.map((q, qi) => {
                                const picked = answers[qi];
                                const answered = picked !== undefined;
                                return (
                                    <div key={qi} className="p-4 rounded-xl bg-zinc-900/70 border border-white/10 space-y-3">
                                        <p className="font-medium text-white">{qi + 1}. {q.question}</p>
                                        <div className="space-y-2">
                                            {q.options.map((opt, oi) => {
                                                const isCorrect = oi === q.correctIndex;
                                                const isPicked = picked === oi;
                                                let cls = "w-full text-left px-3 py-2 rounded-lg text-sm border transition-colors ";
                                                if (!answered) cls += "border-white/10 hover:bg-white/5 text-gray-300";
                                                else if (isCorrect) cls += "border-emerald-500/60 bg-emerald-500/15 text-emerald-200";
                                                else if (isPicked) cls += "border-red-500/60 bg-red-500/15 text-red-200";
                                                else cls += "border-white/5 text-gray-500";
                                                return (
                                                    <button key={oi} disabled={answered} onClick={() => setAnswers(a => ({ ...a, [qi]: oi }))} className={cls}>
                                                        {opt}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {answered && <p className="text-xs text-gray-400">{q.explanation}</p>}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
