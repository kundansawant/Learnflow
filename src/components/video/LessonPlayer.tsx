"use client";

import { Player, PlayerRef } from "@remotion/player";
import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { LessonComposition } from "./LessonComposition";
import { LessonVideoProps } from "./types";

export const LessonPlayer: React.FC<LessonVideoProps> = ({ title, scenes, lessonId }) => {
    const playerRef = useRef<PlayerRef>(null);
    const [isMuted, setIsMuted] = useState(false);
    const lastSpokenSceneRef = useRef<number>(-1);

    // Ensure scenes have safe duration calculations for nested rendering
    const safeScenes = (scenes || []).map(scene => ({
        ...scene,
        durationInSeconds: scene.durationInSeconds || 4
    }));

    const totalDurationInSeconds = safeScenes.reduce((acc, scene) => acc + scene.durationInSeconds, 0);
    const durationInFrames = Math.max(30, Math.round(totalDurationInSeconds * 30));

    // Calculate start frames for each chapter and scene
    let accFrames = 0;
    const sceneRanges: { start: number; end: number; text: string }[] = [];
    const chapters: { title: string; startFrame: number }[] = [];

    safeScenes.forEach((scene) => {
        const durationFrames = Math.max(30, Math.round(scene.durationInSeconds * 30));
        sceneRanges.push({ start: accFrames, end: accFrames + durationFrames, text: scene.text });
        if (scene.chapterTitle && scene.chapterTitle.trim().length > 0) {
            chapters.push({ title: scene.chapterTitle, startFrame: accFrames });
        }
        accFrames += durationFrames;
    });

    const speakScene = (idx: number) => {
        if (isMuted || typeof window === "undefined" || !("speechSynthesis" in window)) return;
        const text = sceneRanges[idx]?.text;
        if (!text) return;
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 1.0;
        window.speechSynthesis.speak(u);
    };

    useEffect(() => {
        const player = playerRef.current;
        if (!player) return;

        const onPlay = () => {
            const frame = player.getCurrentFrame();
            const idx = sceneRanges.findIndex((r) => frame >= r.start && frame < r.end);
            if (idx !== -1) {
                lastSpokenSceneRef.current = idx;
                speakScene(idx);
            }
        };

        const onFrameUpdate = (e: { detail: { frame: number } }) => {
            if (!player.isPlaying()) return;
            const frame = e.detail.frame;
            const idx = sceneRanges.findIndex((r) => frame >= r.start && frame < r.end);
            if (idx !== -1 && idx !== lastSpokenSceneRef.current) {
                lastSpokenSceneRef.current = idx;
                speakScene(idx);
            }
        };

        const onPauseOrEnd = () => {
            if (typeof window !== "undefined" && "speechSynthesis" in window) {
                window.speechSynthesis.cancel();
            }
        };

        player.addEventListener("play", onPlay);
        player.addEventListener("frameupdate", onFrameUpdate);
        player.addEventListener("pause", onPauseOrEnd);
        player.addEventListener("ended", onPauseOrEnd);

        return () => {
            player.removeEventListener("play", onPlay);
            player.removeEventListener("frameupdate", onFrameUpdate);
            player.removeEventListener("pause", onPauseOrEnd);
            player.removeEventListener("ended", onPauseOrEnd);
            onPauseOrEnd();
        };
    });

    if (!scenes || scenes.length === 0) {
        return (
            <div className="w-full aspect-video rounded-2xl overflow-hidden border border-white/10 flex items-center justify-center bg-[#17171b] shadow-2xl">
                <p className="text-gray-400">No video data generated for this lesson.</p>
            </div>
        );
    }

    return (
        <div className="w-full flex flex-col gap-4">
            <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-2xl relative bg-black shrink-0 border border-white/10">
                <Player
                    ref={playerRef}
                    component={LessonComposition}
                    inputProps={{ title, scenes: safeScenes }}
                    durationInFrames={durationInFrames}
                    fps={30}
                    compositionWidth={1920}
                    compositionHeight={1080}
                    style={{ width: "100%", height: "100%" }}
                    autoPlay
                    controls
                    onEnded={async () => {
                        if (lessonId && lessonId !== "local") {
                            try {
                                await fetch('/api/progress', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ lessonId, completed: true }),
                                });
                            } catch (err) {
                                console.error("Failed to save progress:", err);
                            }
                        }
                    }}
                />
                <button
                    type="button"
                    onClick={() => {
                        const next = !isMuted;
                        setIsMuted(next);
                        if (next && typeof window !== "undefined" && "speechSynthesis" in window) {
                            window.speechSynthesis.cancel();
                        }
                    }}
                    title={isMuted ? "Unmute voiceover" : "Mute voiceover"}
                    className="absolute top-3 right-3 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/70 hover:bg-black/90 border border-white/15 text-xs font-medium text-white backdrop-blur-md transition-colors"
                >
                    {isMuted ? <><VolumeX className="w-3.5 h-3.5 text-red-400" /> Muted</> : <><Volume2 className="w-3.5 h-3.5 text-[#36d67e]" /> Voice On</>}
                </button>
            </div>

            {chapters.length > 0 && (
                <div className="bg-[#17171b]/80 p-5 rounded-2xl border border-white/10">
                    <h3 className="text-xs font-bold text-white/50 uppercase tracking-wider mb-3">Jump to Chapter</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {chapters.map((chap, idx) => (
                            <button
                                key={idx}
                                onClick={() => {
                                    lastSpokenSceneRef.current = -1;
                                    playerRef.current?.seekTo(chap.startFrame);
                                }}
                                className="text-left px-4 py-3 rounded-xl bg-[#050507] border border-white/10 hover:border-[#b9abff]/50 transition-colors flex items-center gap-3 group"
                            >
                                <div className="w-7 h-7 rounded-full bg-[#b9abff]/15 text-[#b9abff] group-hover:bg-[#b9abff] group-hover:text-[#09090b] flex items-center justify-center font-bold text-xs transition-colors shrink-0">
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
