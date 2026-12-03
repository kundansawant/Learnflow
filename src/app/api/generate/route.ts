import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import * as googleTTS from 'google-tts-api';
// Using a robust byte-length estimation for Google TTS MP3s to avoid ffprobe requirement on Vercel

export async function POST(req: Request) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        // Guest mode enabled: allow generation without login; save to DB only when signed in

        const body = await req.json();
        const { topic, level = 'beginner' } = body;

        if (!topic) {
            return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
        }

        const apiKey = process.env.LLM_API_KEY || process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;
        const baseUrl = process.env.LLM_BASE_URL || (process.env.OPENAI_API_KEY && !process.env.GROQ_API_KEY ? 'https://api.openai.com/v1' : 'https://api.groq.com/openai/v1');
        const modelName = process.env.LLM_MODEL || (process.env.OPENAI_API_KEY && !process.env.GROQ_API_KEY ? 'gpt-4o-mini' : 'openai/gpt-oss-120b');

        if (!apiKey) {
            return NextResponse.json({ error: 'LLM API key is not configured (set GROQ_API_KEY, OPENAI_API_KEY, or LLM_API_KEY)' }, { status: 500 });
        }

        const prompt = `You are a lively technical narrator—like a master engineer explaining a mechanism on a blueprint. Create a deep, high-quality, structured lesson about "${topic}" aiming for a ${level} audience.

Return ONLY valid JSON matching this exact structure:
{
  "title": "Lesson title",
  "scenes": [
    {
      "text": "Narrator script under 200 characters max per scene. Conversational, vivid, pointing out how the mechanism works and why a wrong version fails.",
      "durationInSeconds": 6,
      "visualContext": "Short bold technical callout for the concept",
      "chapterTitle": "Corner title block takeaway (or empty string)",
      "svgIllustration": "Raw XML <svg viewBox='0 0 800 450' xmlns='http://www.w3.org/2000/svg'>...</svg> depicting THIS EXACT step of '${topic}'. Use clean, well-spaced geometric boxes/cylinders/arrows (max 10 shapes, no overlapping text), pale cyan/white strokes (#E0F2FE, #93C5FD, stroke-width='2.5', fill='rgba(14,116,144,0.18)'), a dashed yellow (#FACC15) highlight/flow line showing the active mechanism, and clear <text font-family='monospace' font-size='18' fill='#E0F2FE'> labels for the real parts of '${topic}'. No markdown fences."
    }
  ],
  "pdfGuide": "Comprehensive study guide in Markdown.",
  "quiz": [
    {
      "question": "Question text",
      "options": ["A", "B", "C", "D"],
      "correctIndex": 0,
      "explanation": "Why this is correct"
    }
  ]
}

Generate 12-15 scenes and 3-5 quiz questions.`;

        const groqRes = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: modelName,
                messages: [{ role: 'user', content: prompt }],
                response_format: { type: 'json_object' },
                temperature: 0.6,
            }),
        });

        if (!groqRes.ok) {
            const errText = await groqRes.text();
            throw new Error(`LLM API error (${groqRes.status}): ${errText}`);
        }

        const groqJson = await groqRes.json();
        const responseText = groqJson.choices?.[0]?.message?.content;
        if (!responseText) {
            throw new Error('Empty response from LLM');
        }
        const generatedData = JSON.parse(responseText);

        // Attach audio URLs to the scenes in parallel using Google Translate TTS
        // and calculate true audio duration to fix Remotion sync drift
        if (generatedData.scenes && Array.isArray(generatedData.scenes)) {
            await Promise.all(generatedData.scenes.map(async (scene: { text?: string; audioUrl?: string; durationInSeconds?: number }) => {
                if (!scene.text) return;
                try {
                    const textToRead = scene.text.length > 200 ? scene.text.substring(0, 199) : scene.text;
                    const base64 = await googleTTS.getAudioBase64(textToRead, {
                        lang: 'en-US',
                        slow: false,
                        host: 'https://translate.google.com',
                    });
                    scene.audioUrl = `data:audio/mp3;base64,${base64}`;

                    // Google TTS typically outputs 24kbps (3000 bytes/sec) CBR MP3.
                    const audioBuffer = Buffer.from(base64, 'base64');
                    scene.durationInSeconds = (audioBuffer.length / 3000) + 0.5;
                } catch (e) {
                    console.error("TTS generation error:", e);
                    const wordCount = scene.text.split(" ").length;
                    scene.durationInSeconds = Math.max(2, (wordCount / 2.3) + 1);
                }
            }));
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
