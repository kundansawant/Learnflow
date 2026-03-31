import { NextResponse } from 'next/server';
import { GoogleGenerativeAI, Schema, SchemaType } from '@google/generative-ai';
import { createClient } from '@/utils/supabase/server';
import * as googleTTS from 'google-tts-api';
// Using a robust byte-length estimation for Google TTS MP3s to avoid ffprobe requirement on Vercel

export async function POST(req: Request) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user && process.env.NODE_ENV !== 'development') {
            // return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { topic, level = 'beginner' } = body;

        if (!topic) {
            return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
        }

        if (!process.env.GEMINI_API_KEY) {
            return NextResponse.json({ error: 'Gemini API key is not configured' }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

        const schema: Schema = {
            type: SchemaType.OBJECT,
            properties: {
                title: { type: SchemaType.STRING, description: "The title of the lesson" },
                scenes: {
                    type: SchemaType.ARRAY,
                    description: "Array of scenes for the Remotion video. Generate a deeply comprehensive lesson. DO NOT STOP at 1-2 minutes. The video should be as long and detailed as a high-quality Khan Academy lesson.",
                    items: {
                        type: SchemaType.OBJECT,
                        properties: {
                            text: { type: SchemaType.STRING, description: "The narrator script for this scene. CRITICAL NOTE: Keep this under 200 characters max per scene." },
                            durationInSeconds: { type: SchemaType.NUMBER, description: "Estimated duration of the scene in seconds." },
                            visualContext: { type: SchemaType.STRING, description: "A very clear, bold text representing the core concept discussed on screen." },
                            chapterTitle: { type: SchemaType.STRING, description: "If this scene starts a new chapter, the title of the chapter. Put empty string if none." },
                            svgIllustration: { type: SchemaType.STRING, description: "Optional but HIGHLY ENCOURAGED. Raw SVG code representing a diagram, icon, chart, or illustration relevant to the scene. Use rich, stunning, colorful SVG code. Ensure it is highly aesthetic with proper viewBox, scalable elements, gradients, and visually pleasing modern colors. Do NOT wrap in markdown blocks, just raw XML." }
                        },
                        required: ["text", "durationInSeconds", "visualContext", "chapterTitle"]
                    }
                },
                pdfGuide: {
                    type: SchemaType.STRING,
                    description: "A comprehensive study guide formatted in Markdown."
                }
            },
            required: ["title", "scenes", "pdfGuide"]
        };

        const prompt = `You are a lively, incredibly engaging solo podcast host—similar to the energy of a NotebookLM Audio Overview host. Create a deep, high-quality, structured lesson about "${topic}" aiming for a ${level} audience.

The lesson contains two parts: 
1. A cinematic animated explainer script broken down into specific scenes. Keep the dialogue deeply conversational, energetic, and accessible, using vivid analogies. The host should actively reference and "point out" the visual diagrams they are showing the audience. Generate enough scenes to cover the topic in DEEP detail (at least 12-15 scenes).
2. A detailed PDF study guide formatted in Markdown covering the topic comprehensively.

For the video scenes, whenever complex visually abstract concepts, flowcharts, or objects are discussed, generate highly aesthetic, colorful, premium quality raw standard XML SVG code inside 'svgIllustration'. Make the SVGs beautiful and strictly valid. 

Ensure the output adheres strictly to the defined JSON schema.`;

        const result = await model.generateContent({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: schema,
            },
        });

        const responseText = result.response.text();
        const generatedData = JSON.parse(responseText);

        // Attach audio URLs to the scenes using Google Translate TTS
        // and calculate true audio duration to fix Remotion sync drift
        if (generatedData.scenes && Array.isArray(generatedData.scenes)) {
            for (const scene of generatedData.scenes) {
                if (scene.text) {
                    try {
                        const textToRead = scene.text.length > 200 ? scene.text.substring(0, 199) : scene.text;
                        const base64 = await googleTTS.getAudioBase64(textToRead, {
                            lang: 'en-US',
                            slow: false,
                            host: 'https://translate.google.com',
                        });
                        scene.audioUrl = `data:audio/mp3;base64,${base64}`;
                        
                        // Use byte length to estimate duration. 
                        // Google TTS typically outputs 24kbps (3000 bytes/sec) or 32kbps (4000 bytes/sec) CBR MP3.
                        // We use a safe average of 3000 bytes per sec.
                        const audioBuffer = Buffer.from(base64, 'base64');
                        const duration = audioBuffer.length / 3000;
                        // Add 0.5s padding so the scene doesn't cut off abruptly
                        scene.durationInSeconds = duration + 0.5;
                    } catch (e) {
                        console.error("TTS generation error:", e);
                        // Fallback estimation: roughly 140 words per minute ~ 2.3 words/sec
                        const wordCount = scene.text.split(" ").length;
                        scene.durationInSeconds = Math.max(2, (wordCount / 2.3) + 1);
                    }
                }
            }
        }

        if (user) {
            const { error } = await supabase.from('lessons').insert([{
                user_id: user.id,
                topic: topic,
                level: level,
                script_json: generatedData,
                chapters_json: [],
            }]).select();

            if (error) {
                console.error("Error saving lesson:", error);
            }
        }

        return NextResponse.json(generatedData);

    } catch (error) {
        console.error('Error generating lesson:', error);
        return NextResponse.json({ error: (error as Error).message || 'Failed to generate lesson' }, { status: 500 });
    }
}
