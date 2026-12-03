import json
import os
import re
import sys
import urllib.request

def get_groq_key():
    with open(".env.local", "r", encoding="utf-8") as f:
        m = re.search(r"^GROQ_API_KEY=(.+)$", f.read(), re.M)
    if not m:
        raise RuntimeError("GROQ_API_KEY not found in .env.local")
    return m.group(1).strip()

def main():
    topic = " ".join(sys.argv[1:]) if len(sys.argv) > 1 else "How a 4-Stroke Engine Works"
    key = get_groq_key()

    prompt = (
        f'Create a blueprint-style technical lesson on "{topic}". '
        'Return ONLY valid JSON with: title, scenes (array of {text, durationInSeconds, visualContext, chapterTitle, svgIllustration}), pdfGuide, quiz.'
    )

    req = urllib.request.Request(
        "https://api.groq.com/openai/v1/chat/completions",
        data=json.dumps({
            "model": "openai/gpt-oss-120b",
            "messages": [{"role": "user", "content": prompt}],
            "response_format": {"type": "json_object"},
            "temperature": 0.6,
        }).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
            "User-Agent": "LearnFlow/1.0",
        },
        method="POST",
    )

    with urllib.request.urlopen(req, timeout=60) as resp:
        body = json.loads(resp.read().decode("utf-8"))

    lesson = json.loads(body["choices"][0]["message"]["content"])
    with open("lesson_output.json", "w", encoding="utf-8") as f:
        json.dump(lesson, f, indent=2)

    print(f"Saved lesson_output.json | Title: {lesson.get('title')} | Scenes: {len(lesson.get('scenes', []))} | Quiz: {len(lesson.get('quiz', []))}")

if __name__ == "__main__":
    main()
