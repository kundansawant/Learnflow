import { Sequence, AbsoluteFill } from "remotion";
import { SceneComponent } from "./SceneComponent";
import { LessonVideoProps } from "./types";

export const LessonComposition: React.FC<LessonVideoProps> = ({ scenes }) => {
    let currentFrame = 0;

    return (
        <AbsoluteFill className="bg-black">
            {scenes.map((scene, index) => {
                // Ensure every scene has a minimum length so player doesn't crash on very short scenes
                const durationInFrames = Math.max(30, Math.round(scene.durationInSeconds * 30));
                const startFrame = currentFrame;
                currentFrame += durationInFrames;

                return (
                    <Sequence key={index} from={startFrame} durationInFrames={durationInFrames}>
                        <SceneComponent scene={scene} />
                    </Sequence>
                );
            })}
        </AbsoluteFill>
    );
};
