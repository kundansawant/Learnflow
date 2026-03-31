export interface Scene {
    text: string;
    durationInSeconds: number;
    visualContext: string;
    chapterTitle?: string;
    audioUrl?: string;
    svgIllustration?: string;
}

export interface LessonVideoProps {
    title: string;
    scenes: Scene[];
    lessonId?: string;
}
