"use client";

import { Player, PlayerRef } from "@remotion/player";
import { useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { LessonComposition } from "./LessonComposition";
import { LessonVideoProps } from "./types";

export const LessonPlayer: React.FC<LessonVideoProps> = ({ title, scenes, lessonId }) => {
    const playerRef = useRef<PlayerRef>(null);
    const [isSpeaking, setIsSpeaking] = useState(false);

    const toggleSpeech = () => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            return;
        }
        window.speechSynthesis.cancel();
        const fullScript = scenes.map((s) => s.text).filter(Boolean).join(". ");
        const utterance = new SpeechSynthesisUtterance(fullScript);
        utterance.rate = 1.0;
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
    };

    // If there are no scenes to render, just show a fallback to avoid crash
    if (!scenes || scenes.length === 0) {
        return (
            <div className="w-full aspect-video rounded-2xl overflow-hidden border border-zinc-800 flex items-center justify-center bg-zinc-900 shadow-2xl">
                <p className="text-gray-400">No video data generated for this lesson.</p>
            </div>
        );
    }

    // Calculate total duration
    const totalDurationInSeconds = scenes.reduce((acc, scene) => acc + (scene.durationInSeconds || 2), 0);
    // Ensure we have at least 1 frame to satisfy Remotion's strict requirements
    const durationInFrames = Math.max(30, Math.round(totalDurationInSeconds * 30));

    // Ensure scenes have safe duration calculations for nested rendering
    const safeScenes = scenes.map(scene => ({
        ...scene,
        durationInSeconds: scene.durationInSeconds || 2 // fallback to 2 seconds if falsy
    }));

    // Calculate start frames for each chapter
    let accFrames = 0;
    const chapters: { title: string; startFrame: number }[] = [];

    safeScenes.forEach((scene) => {
        const durationFrames = Math.max(30, Math.round(scene.durationInSeconds * 30));
        if (scene.chapterTitle && scene.chapterTitle.trim().length > 0) {
            chapters.push({
                title: scene.chapterTitle,
                startFrame: accFrames
            });
        }
        accFrames += durationFrames;
    });

    return (
        <div className="w-full flex flex-col gap-6">
            <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-2xl relative bg-black shrink-0">
                <Player
                    ref={playerRef}
                    component={LessonComposition}
                    inputProps={{ title, scenes: safeScenes }}
                    durationInFrames={durationInFrames}
                    fps={30}
                    compositionWidth={1920}
                    compositionHeight={1080}
                    style={{
                        width: "100%",
                        height: "100%",
                    }}
                    controls
                    onEnded={async () => {
                        if (lessonId) {
                            try {
                                await fetch('/api/progress', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ lessonId, completed: true }),
                                });
                                console.log("Progress saved: Lesson completed");
                            } catch (err) {
                                console.error("Failed to save progress:", err);
                            }
                        }
                    }}
                />
            </div>

            <div className="flex items-center justify-end">
                <button
                    type="button"
                    onClick={toggleSpeech}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-sm font-medium text-gray-200 transition-colors"
                >
                    {isSpeaking ? <><VolumeX className="w-4 h-4 text-red-400" /> Stop Voiceover</> : <><Volume2 className="w-4 h-4 text-yellow-400" /> Play Voiceover</>}
                </button>
            </div>

            {chapters.length > 0 && (
                <div className="bg-zinc-950/50 p-6 rounded-2xl border border-white/5">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Jump to Chapter</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {chapters.map((chap, idx) => (
                            <button
                                key={idx}
                                onClick={() => playerRef.current?.seekTo(chap.startFrame)}
                                className="text-left px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-purple-500/50 hover:bg-zinc-800 transition-colors flex items-center gap-3 group"
                            >
                                <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-400 group-hover:bg-purple-500 group-hover:text-white flex items-center justify-center font-bold text-sm transition-colors shrink-0">
                                    {idx + 1}
                                </div>
                                <span className="text-sm font-medium text-gray-200 line-clamp-2">{chap.title}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
