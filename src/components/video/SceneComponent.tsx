import { AbsoluteFill, useCurrentFrame, interpolate, Audio } from "remotion";
import { Scene } from "./types";

const sanitizeSvg = (svg: string) =>
    svg
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
        .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "")
        .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
        .replace(/javascript:/gi, "");

export const SceneComponent: React.FC<{ scene: Scene }> = ({ scene }) => {
    const frame = useCurrentFrame();

    // Fade in from frame 0 to 15
    const opacity = interpolate(frame, [0, 15], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    // Ink-in reveal from frame 0 to 24
    const inkProgress = interpolate(frame, [0, 24], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    // Mechanical slide-in for the active diagram
    const slideX = interpolate(frame, [10, 35], [24, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });

    return (
        <AbsoluteFill
            className="text-sky-100 overflow-hidden font-sans"
            style={{
                backgroundColor: "#0B1E3B",
                backgroundImage:
                    "linear-gradient(to right, rgba(147,197,253,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(147,197,253,0.08) 1px, transparent 1px), linear-gradient(to right, rgba(147,197,253,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(147,197,253,0.16) 1px, transparent 1px)",
                backgroundSize: "24px 24px, 24px 24px, 120px 120px, 120px 120px",
            }}
        >
            {scene.audioUrl && <Audio src={scene.audioUrl} />}

            {/* Blueprint Outer Border & Corner Title Block */}
            <div className="absolute inset-4 border border-sky-300/30 pointer-events-none" />
            {scene.chapterTitle && (
                <div className="absolute top-6 right-6 z-30 border border-sky-300/40 bg-[#08162C]/90 px-4 py-2 font-mono text-xs uppercase tracking-widest text-yellow-300">
                    TAKEAWAY // {scene.chapterTitle}
                </div>
            )}

            <div
                className="w-full h-full flex flex-col items-center justify-between px-14 py-10"
                style={{ opacity }}
            >
                {/* MIDDLE: Primary Callout & Blueprint SVG Mechanism */}
                <div className="flex-1 w-full flex flex-col lg:flex-row items-center justify-center gap-10 z-10 my-6 max-w-7xl mx-auto">
                    {/* Left/Center Mono Callout */}
                    <div className={`flex flex-col justify-center ${scene.svgIllustration ? 'w-5/12 text-left' : 'w-full text-center'} h-full pl-6 z-10`}>
                        <span className="font-mono text-xs uppercase tracking-[0.25em] text-yellow-400 mb-3">
                            REF // MECHANISM
                        </span>
                        <h2 className={`font-mono font-bold leading-[1.15] text-sky-50 ${scene.svgIllustration ? 'text-4xl lg:text-5xl mb-6' : 'text-6xl md:text-7xl'}`}>
                            {scene.visualContext}
                        </h2>
                        <div className="w-full border-t border-dashed border-yellow-400/70 my-2" />
                    </div>

                    {/* Blueprint SVG Container */}
                    {scene.svgIllustration && (
                        <div className="w-7/12 h-[80%] flex items-center justify-center bg-[#08162C]/70 border border-sky-300/30 p-10 relative overflow-hidden">
                            <div
                                className="w-full h-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:max-h-full"
                                dangerouslySetInnerHTML={{ __html: sanitizeSvg(scene.svgIllustration) }}
                                style={{
                                    opacity: inkProgress,
                                    transform: `translateX(${slideX}px) translateY(${Math.sin(frame / 30) * 6}px)`,
                                }}
                            />
                        </div>
                    )}
                </div>

                {/* BOTTOM: Mono Narration Bar */}
                <div className="w-full max-w-5xl mx-auto bg-[#08162C]/90 border border-sky-300/30 overflow-hidden flex items-stretch z-20">
                    <div className="w-28 bg-sky-950/60 flex flex-col items-center justify-center p-4 border-r border-sky-300/20">
                        <span className="font-mono text-xs text-yellow-400 font-bold tracking-widest">AUDIO</span>
                        <span className="font-mono text-[10px] text-sky-300/70 mt-1">LIVE</span>
                    </div>
                    <div className="flex-1 p-6 flex items-center">
                        <p className="font-mono text-xl text-sky-100 leading-snug">
                            {scene.text}
                        </p>
                    </div>
                </div>
            </div>
        </AbsoluteFill>
    );
};
