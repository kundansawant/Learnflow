# LearnFlow - Product Requirements Document (MVP)

## 1. Product Overview
LearnFlow is a Netflix-style educational platform that generates fully personalized learning content on demand. When a user tells the platform what they want to learn, the system uses AI to create a structured curriculum, animated explainer videos powered by Remotion, and downloadable PDF guides — all tailored to their level and goals.

### 1.1 Product Vision
"A world where anyone can learn anything, at any depth, in any style — instantly."

### 1.2 Core Value Proposition
- Zero content browsing — users describe what they want to learn and content is created for them
- Animated video lessons with diagrams and visuals generated via Remotion
- Structured PDF guides for offline reading and revision
- Adapts to the user's current knowledge level (beginner, intermediate, advanced)

### 1.3 Target Users
- Students preparing for exams who need concept clarity fast
- Self-learners and hobbyists exploring new topics
- Professionals upskilling in technical or non-technical domains
- Hackathon judges who want to see the future of education

## 2. Technical Architecture (100% Free Tier Setup)

To keep this project **completely free** while maintaining high quality, we will use the following stack:

### 2.1 Frontend & Hosting
- **Next.js 14 (App Router)** — React-based framework
- **Tailwind CSS** — Styling
- **Vercel** — Free hosting for the frontend and serverless API functions

### 2.2 Backend & AI (The "Free" Shift)
- **AI Model**: **Google Gemini 1.5 Flash API** or **Groq (LLaMA 3)**. Both offer extremely generous free tiers, completely replacing the expensive OpenAI GPT-4o. Gemini is especially good for large context and structured JSON generation.
- **Video Playback**: **@remotion/player**. Instead of rendering MP4s on AWS via Lambda (which costs money), we will render the React-based animations *live in the user's browser*. It costs $0 in server compute and feels instant!
- **Voice Generation**: **`google-tts-api` (Node.js)**. Unlike the robotic OS-level `window.speechSynthesis`, this package leverages Google Translate's higher-quality neural voices. It allows us to generate audio file URLs server-side for free, without any API keys or character limits.
- **PDF Generation**: **jsPDF / html2pdf.js** running client-side, or a Vercel serverless function using a lightweight PDF library, avoiding paid generation APIs.

### 2.3 Database, Auth & Storage
- **Supabase** — Free tier includes PostgreSQL database, Authentication (Google OAuth + Email), and enough File Storage for user generated metadata and PDF saves.

### 2.4 UI & Design System
- **shadcn/ui** — A 100% free, highly customizable, open-source component library built on Tailwind CSS. Gives us the premium "Netflix-style" look (dark mode out of the box, glassmorphism) without paying for themes.
- **Aceternity UI** — Free, copy-paste React components that provide high-end animations (hero sections, animated borders) for a "wow" factor.
- **Lucide React** — Free, clean, modern SVGs for icons.
- **Framer Motion** — Free library for smooth page transitions and micro-interactions.

## 3. Core MVP Features
- **Landing Page**: Search input to define topic.
- **Onboarding**: Short quiz to gauge level (Beginner/Intermediate/Advanced).
- **Dashboard**: Netflix-like UI with history and saved topics.
- **AI Generation**: Prompt is sent to Gemini API -> Returns structured JSON with script, chapters, and diagram definitions.
- **Lesson Player**: A Remotion player component reading the JSON and animating components live in the browser. Next to it, the generated text/PDF view.

## 4. Hackathon Demo Strategy
Instead of live server rendering (which might timeout on free serverless functions), we generate the JSON script structure via the AI API, and the Remotion Player handles the video presentation instantly on the client side. This ensures 0 rendering wait times and 0 infrastructure costs!
