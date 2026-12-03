<p align="center">
  <img src="assets/banner.png" alt="LearnFlow Banner" width="100%">
</p>

# LearnFlow 🎓 — Any Course. Any Topic. Instantly.

LearnFlow is an AI-first educational platform that empowers anyone to master any subject by generating high-quality, personalized learning content on demand. Unlike static course libraries, LearnFlow creates a custom curriculum, interactive animated videos, and comprehensive study guides tailored to your specific knowledge level and learning goals.

---

## 📽️ The Learning Experience

LearnFlow transforms the learning process into a cinematic, engaging journey:

- **🎙️ Engaging AI Narrative**: Every lesson is delivered by an adaptive AI host that explains complex concepts through analogies and conversational storytelling, making education feel like a one-on-one session.
- **🖼️ Real-time SVG Diagrams**: The system doesn't just show static images. It dynamically "draws" scalable, colorful SVG illustrations (flowcharts, diagrams, and icons) as the narration unfolds to visually anchor abstract ideas.
- **📈 Self-Paced Mastery**: Progress tracking is built directly into the core experience, allowing you to monitor your journey from beginner to expert.

---

## 🏗️ Technical Architecture

LearnFlow is built on a high-performance, "Elite" stack designed for rapid AI generation and smooth, serverless execution:

### 1. Intelligence Layer (Groq — `openai/gpt-oss-120b`)
The brain of the platform. Groq is orchestrated to:
- Generate structured learning paths, interactive quizzes, and study guides from simple prompts.
- Author conversational scripts and "visual context" definitions for the video player.
- Programmatically design **Blueprint-style XML SVG** technical drawings on the fly.

### 2. Video Rendering Engine (Remotion)
We use **Remotion** to render React-based animations directly in the browser:
- **0 Rendering Latency**: Instead of waiting for a cloud server to finish an MP4, the animations are rendered live using the user's browser GPU.
- **Perfect Sync**: Audio narration is matched to video scenes using a custom duration-estimation logic, ensuring the host always matches the visuals.

### 3. State & Infrastructure (Supabase)
- **Database**: PostgreSQL handles your generated lessons and progress history with Row-Level Security (RLS).
- **Authentication**: Seamless Google and Email-based auth for a personalized dashboard.

---

## 📂 Project Structure

```text
learnflow/
├── docs/                      # Technical PRDs and Architecture notes
├── supabase/                  # Database migrations and configuration
├── src/
│   ├── app/                   # Next.js 14 App Router (Dashboard, Login, Lessons)
│   ├── components/            # UI components and Video logic
│   │   └── video/             # Remotion Composition and Scene rendering
│   ├── lib/                   # Shared utilities and DB abstraction
│   └── utils/                 # Supabase client/server helpers
├── assets/                    # Project branding and static media
└── [Root configs]             # Tailwind, TSConfig, NextConfig, etc.
```

---

## ⚡ Setup & Installation

### Prerequisites
Ensure you have an LLM API key in `.env.local` (works with **Groq**, **OpenAI**, or any **OpenAI-compatible** provider like OpenRouter, Together, or Ollama):

- **Option 1 — Groq (default)**:
  - `GROQ_API_KEY=your_groq_key`
- **Option 2 — OpenAI**:
  - `OPENAI_API_KEY=your_openai_key`
- **Option 3 — Any OpenAI-compatible LLM API**:
  - `LLM_API_KEY=your_api_key`
  - `LLM_BASE_URL=https://api.your-provider.com/v1`
  - `LLM_MODEL=your-model-name`
- **Optional (for saving lessons & user accounts)**:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Local Development
1. **Clone & Install**:
   ```bash
   git clone https://github.com/kundansawant/Learnflow.git
   npm install
   ```
2. **Database Setup**: Execute `supabase/migrations/01_init.sql` in your Supabase SQL editor.
3. **Launch**:
   ```bash
   npm run dev
   ```

---

## 🔮 Future Roadmap

- [ ] **Interactive Quizzes**: AI-generated testing after every lesson.
- [ ] **Multi-Voice Casting**: Let users choose their AI host's personality and accent.
- [ ] **Mobile-First App**: Native iOS/Android experience using React Native.
- [ ] **Deep Research Mode**: Integration with deeper search APIs for highly technical subjects.

---

<p align="center">
  Built for the future of decentralized, AI-driven education.
</p>
