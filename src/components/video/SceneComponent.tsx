import { AbsoluteFill, useCurrentFrame, interpolate, Audio } from "remotion";
import { Scene } from "./types";

export const SceneComponent: React.FC<{ scene: Scene }> = ({ scene }) => {
    const frame = useCurrentFrame();

    // Fade in from frame 0 to 15
    const opacity = interpolate(frame, [0, 15], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    // Subtle scale up animation that runs throughout the standard scene duration
    const scale = interpolate(frame, [0, 300], [0.95, 1.05], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    return (
        <AbsoluteFill className="bg-[#09090b] text-white overflow-hidden font-sans">
            {scene.audioUrl && <Audio src={scene.audioUrl} />}

            {/* Ambient Podcast Layout Gradient */}
            <div
                className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-zinc-950/80 to-black pointer-events-none"
                style={{ opacity: interpolate(frame, [0, 60], [0, 1]) }}
            />

            <div
                className="w-full h-full flex flex-col items-center justify-between px-16 py-12"
                style={{ opacity, transform: `scale(${scale})` }}
            >
                {/* TOP HEADER: Chapter Title */}
                {scene.chapterTitle && (
                    <div className="w-full flex justify-center mt-4">
                        <div className="px-6 py-2 bg-purple-500/10 text-purple-300 rounded-full border border-purple-500/20 tracking-wider uppercase text-sm font-bold backdrop-blur-md">
                            {scene.chapterTitle}
                        </div>
                    </div>
                )}

                {/* MIDDLE: Primary Topic & Diagram Container */}
                <div className="flex-1 w-full flex flex-col lg:flex-row items-center justify-center gap-12 z-10 my-8 max-w-7xl mx-auto">
                    {/* Left/Center Text */}
                    <div className={`flex flex-col justify-center ${scene.svgIllustration ? 'w-5/12 text-left' : 'w-full text-center'} h-full pl-8 z-10`}>
                        <h2 className={`font-extrabold leading-[1.1] text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400 drop-shadow-xl ${scene.svgIllustration ? 'text-5xl lg:text-6xl mb-8' : 'text-7xl md:text-8xl'}`}>
                            {scene.visualContext}
                        </h2>
                    </div>

                    {/* SVG Diagram Container */}
                    {scene.svgIllustration && (
                        <div className="w-7/12 h-[80%] flex items-center justify-center bg-zinc-900/40 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 shadow-[0_0_80px_rgba(168,85,247,0.15)] p-12 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-blue-500/5 pointer-events-none rounded-[2.5rem]" />
                            <div
                                className="w-full h-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:max-h-full drop-shadow-2xl"
                                dangerouslySetInnerHTML={{ __html: scene.svgIllustration }}
                                style={{ transform: `translateY(${Math.sin(frame / 40) * 12}px)` }}
                            />
                        </div>
                    )}
                </div>

                {/* BOTTOM: "NotebookLM" Style Host visualizer and transcription */}
                <div className="w-full max-w-5xl mx-auto bg-zinc-900/60 backdrop-blur-3xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex items-stretch z-20 transition-all">
                    {/* Host Avatar & Pulse */}
                    <div className="w-32 bg-black/40 flex flex-col items-center justify-center p-6 border-r border-white/5 relative">
                        {/* Dynamic Waveform Simulation */}
                        <div className="absolute inset-0 flex items-center justify-center gap-1 opacity-20 group-hover:opacity-40">
                            {[...Array(6)].map((_, i) => (
                                <div 
                                    key={i} 
                                    className="w-1 bg-purple-500 rounded-full" 
                                    style={{ 
                                        height: `${30 + 40 * Math.sin(frame / 5 + i)}%`,
                                        opacity: interpolate(Math.sin((frame + i*10) / 10), [-1, 1], [0.3, 1]) 
                                    }} 
                                />
                            ))}
                        </div>
                        {/* Static Avatar Badge */}
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white font-bold text-2xl z-10 shadow-[0_0_30px_rgba(168,85,247,0.4)]">
                            AI
                        </div>
                        <span className="text-xs text-purple-400 mt-3 font-semibold uppercase tracking-widest z-10">Host</span>
                    </div>

                    {/* Transcription */}
                    <div className="flex-1 p-8 flex items-center">
                        <p className="text-2xl font-medium text-gray-200 leading-snug">
                            {scene.text}
                        </p>
                    </div>
                </div>
            </div>
        </AbsoluteFill>
    );
};
