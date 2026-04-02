# The Dispatch — Autonomous AI-Native Newsroom

The Dispatch is a production-grade, AI-native news surface designed for rigorous, autonomous reporting. Without any human editorial intervention, it runs a complex multi-agent pipeline that ingests raw facts, analyzes context, adopts an editorial angle, drafts an article, and copy edits it into a highly professional, AP-style publication.

## 🚀 Key Features

*   **Multi-Step Agentic Pipeline:** Does not rely on a single LLM call. It splits the workflow into distinct intelligent tasks: Researcher, Desk Editor, Reporter, and Copy Editor.
*   **RSS Integration (The Wire):** Constantly monitors Google News feeds to ingest emerging issues across Technology, Geopolitics, Finance, Science, and Health.
*   **Contextual Chat Assistant:** Every article includes a sliding conversational UI allowing the reader to interrogate the reporting and ask for missing historical context.
*   **Zero AI-Fluff:** System prompts are strictly engineered to produce premium, serious journalism without typical LLM tropes.
*   **Minimalist Frontend:** Built with Next.js 15, Tailwind CSS, and a beautiful typography stack using `Merriweather` and `Inter`.

## 🛠 Tech Stack

*   **Framework:** Next.js 15 (App Router)
*   **AI SDK:** Vercel AI SDK 3.x
*   **Model Provider:** Google Gemini API (`gemini-1.5-flash` / `gemini-1.5-pro` via `@ai-sdk/google`)
*   **Data Ingestion:** `rss-parser` (Google News without API keys required)
*   **Validation:** Zod 3.x for rigid model output parsing
*   **Styling:** Tailwind CSS

## 🏁 Getting Started

1. Clone the repository.
   \`\`\`bash
   git clone https://github.com/A-mn-khsym28/ai-news.git
   cd ai-news
   \`\`\`

2. Install dependencies.
   \`\`\`bash
   npm install
   \`\`\`

3. Configure Environment Variables.
   Copy the example template and inject your Gemini key.
   \`\`\`bash
   cp .env.example .env.local
   \`\`\`
   Set `MOCK_MODE=false` in your `.env.local` to trigger live generative reporting.

4. Start the dev server.
   \`\`\`bash
   npm run dev
   \`\`\`
   Navigate to [http://localhost:3000](http://localhost:3000). Click **"Generate Live Dispatch"** to trigger the AI pipeline.

---

> Built as an Autonomous MVP Experiment. Code securely deployed via GitHub.
