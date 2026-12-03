<p align="center">
  <img src="assets/banner.png" alt="LearnFlow Banner" width="100%">
</p>

# LearnFlow — Any Topic. Blueprint Video, Study Guide & Quiz Instantly.

LearnFlow is an AI-powered learning studio built with **Next.js 14**, **Remotion**, **Tailwind CSS**, and **Supabase**. Enter any topic and difficulty level (`Beginner`, `Intermediate`, or `Advanced`) to generate:

1. **Blueprint Technical-Drawing Video**: Animated Remotion scenes rendered live in the browser with pale cyan linework on a blueprint grid, dashed yellow flow highlights, and synchronized voiceover (`speechSynthesis` + optional Google TTS).
2. **Comprehensive Study Guide + PDF Export**: Markdown study notes rendered alongside the video with one-click PDF download (`html2pdf.js`).
3. **Interactive Knowledge Check Quiz**: Auto-generated multiple-choice questions with instant grading and explanations.
4. **Guest Mode & Optional Accounts**: Works out of the box without login/signup (lessons play immediately via `sessionStorage`), or connect **Supabase** to persist lessons and progress per user.

---

## Technical Architecture

### 1. Intelligence Layer (Any OpenAI-Compatible LLM)
[`src/app/api/generate/route.ts`](src/app/api/generate/route.ts) supports **Groq** (`openai/gpt-oss-120b`), **OpenAI** (`gpt-4o-mini`), or any OpenAI-compatible provider (OpenRouter, Together, Fireworks, Ollama) to output structured JSON containing:
- `title`
- `scenes[]` (`text`, `durationInSeconds`, `visualContext`, `chapterTitle`, `svgIllustration`)
- `pdfGuide` (Markdown)
- `quiz[]` (`question`, `options`, `correctIndex`, `explanation`)

### 2. In-Browser Video & Audio Engine (Remotion + Web Speech)
- **Remotion (`@remotion/player`)** renders React-based animations at 30 FPS directly in the browser with zero server rendering latency.
- **SVG Sanitization** in [`src/components/video/SceneComponent.tsx`](src/components/video/SceneComponent.tsx) strips unsafe tags/attributes before rendering AI-generated blueprint SVGs.
- **Auto-Synced Voiceover** in [`src/components/video/LessonPlayer.tsx`](src/components/video/LessonPlayer.tsx) ties browser `window.speechSynthesis` directly to Remotion's `play`, `frameupdate`, `pause`, and `ended` events (with a `Voice On / Muted` toggle).

### 3. Persistence & Auth (Optional Supabase)
- **Guest Mode**: Enabled by default—no login required.
- **Signed-In Mode**: When Supabase is configured and a user is signed in, generated lessons and completion progress are stored in PostgreSQL with Row-Level Security (RLS).

---

## Project Structure

```text
learnflow/
├── scripts/
│   └── generate_lesson.py          # Standalone Python CLI to test lesson JSON generation
├── supabase/
│   └── migrations/01_init.sql      # Idempotent PostgreSQL + RLS schema for Supabase
├── src/
│   ├── app/
│   │   ├── page.tsx                # Smoked-glass landing page & instant topic generator
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx          # Sidebar + mobile navigation
│   │   │   ├── dashboard/page.tsx  # Topic generator, level selector & sample chips
│   │   │   ├── lesson/[id]/page.tsx# Split-view Remotion player, study guide & quiz
│   │   │   ├── library/page.tsx    # Saved lessons view
│   │   │   └── settings/page.tsx   # User/guest profile view
│   │   └── api/
│   │       ├── generate/route.ts   # LLM + TTS lesson generation endpoint
│   │       └── progress/route.ts   # Lesson completion tracking endpoint
│   ├── components/video/           # Remotion Composition, LessonPlayer & SceneComponent
│   └── utils/supabase/             # Supabase client, server & middleware helpers
└── assets/                         # Project branding
```

---

## Setup & Installation

### 1. Clone & Install
```bash
git clone https://github.com/kundansawant/Learnflow.git
cd Learnflow
npm install
```

### 2. Create `.env.local` and Add Your API Key
Create a file named `.env.local` in the root directory of the project. Add **one** of the following LLM configurations:

**Option A — Groq (Recommended, fast):**
```env
GROQ_API_KEY=your_groq_api_key_here
```

**Option B — OpenAI:**
```env
OPENAI_API_KEY=your_openai_api_key_here
```

**Option C — Any OpenAI-Compatible Provider (OpenRouter, Together, Ollama, etc.):**
```env
LLM_API_KEY=your_api_key_here
LLM_BASE_URL=https://api.your-provider.com/v1
LLM_MODEL=your-model-name
```

**Optional — Supabase (only needed if you want user login & saved lessons in PostgreSQL):**
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Supabase Database Setup (Optional)
If you want to persist lessons and user progress in Supabase:
1. Open your project in the **Supabase Dashboard** → **SQL Editor**.
2. Copy the entire contents of [`supabase/migrations/01_init.sql`](supabase/migrations/01_init.sql) and run it.
   - It creates `public.users`, `public.lessons`, and `public.progress` with Row-Level Security (RLS) policies, cascade deletes, and an auth trigger (`on_auth_user_created`).
   - The script is idempotent (`if not exists` / `drop ... if exists`), so it is safe to re-run.

### 4. Run Locally
```bash
npm run dev
```
Open **http://localhost:3000** (or **http://localhost:3000/dashboard**) in your browser.
