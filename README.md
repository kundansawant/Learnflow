<p align="center">
  <img src="assets/banner.png" alt="LearnFlow Banner" width="100%">
</p>

# LearnFlow 🎓 — Any Course. Any Topic. Instantly.

LearnFlow is an AI-powered educational platform that transforms any topic into a professional learning experience. Simply describe what you want to learn, and LearnFlow generates a structured curriculum, dynamic animated videos, and comprehensive study guides tailored exactly to your level.

---

## ✨ Key Features

- 🎙️ **Personalized AI Host**: Every lesson is delivered by an engaging, conversational AI host that explains complex concepts like a one-on-one tutor.
- 📺 **Dynamic Visual Diagrams**: Lessons aren't just slides — the AI generates colorful, scalable SVG diagrams to visually explain abstract concepts.
- 📄 **On-Demand Study Guides**: Download high-quality PDF guides generated instantly for offline reading and revision.
- 🚀 **Zero-Wait Generation**: Powered by Google Gemini 1.5 Flash and Remotion, your personal course is generated and playable in seconds.
- 📊 **Progress Tracking**: Keep track of your learning journey with built-in dashboard analytics.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **AI Core**: [Google Gemini 1.5 Flash API](https://ai.google.dev/)
- **Video Engine**: [Remotion](https://www.remotion.dev/) (React-based video)
- **Backend / Auth**: [Supabase](https://supabase.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)

---

## ⚡ Getting Started

### 1. Prerequisites
Ensure you have the following environment variables in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
```

### 2. Installation
```bash
git clone https://github.com/kundansawant/Learnflow.git
cd Learnflow
npm install
```

### 3. Database Setup
Execute the SQL found in `supabase/migrations/01_init.sql` in your Supabase SQL Editor.

### 4. Run Locally
```bash
npm run dev
```

---

## 📱 User Interface

LearnFlow features a high-end "Elite" interface with:
- **Glassmorphism** navigation and cards.
- **Dynamic Waveform** visualizers for the AI host.
- **Deep Dark Mode** tailored for focused study.
- **Responsive Mobile Layout**.

---

<p align="center">
  Built with ❤️ for the future of education.
</p>
