# AlgoVision

AlgoVision is an interactive Data Structures and Algorithms (DSA) learning platform built with React, Vite, and TanStack Router. It is designed to help students and developers visualize algorithms step-by-step, read plain-English theory, and practice coding concepts.

## 🚀 Features

### 1. Interactive Algorithm Visualizer
Run algorithms step-by-step with real-time variable tracking and code line highlighting. 
- **Supported Algorithms**: Bubble Sort, Binary Search, Dijkstra's, BFS, DFS, and many more.
- **Visuals**: See arrays swap, graphs traverse, and trees search in real-time.

### 2. Comprehensive Theory Notes (`/theory`)
Each algorithm comes with a dedicated theory page featuring:
- **Plain-English Explanations**: What it is and how it works.
- **Complexity Analysis**: Best, Average, and Worst-case time & space complexity tables.
- **Pros & Cons**: Side-by-side advantages and disadvantages.
- **Interactive Dry Runs**: Step-by-step execution traces with variable snapshots.
- **Multi-language Implementations**: Reference code in Python, C++, Java, and JavaScript.
- **Interview Prep**: Common edge cases and interview questions.

### 3. AlgoBot AI Solver (`/solve`)
An integrated AI chatbot powered by GPT-OSS 20B that acts as your personal DSA tutor.
- Ask any LeetCode question or DSA concept.
- Get a structured breakdown: Problem Analysis, Algorithm Choice, Step-by-Step Logic, and Dry Run.
- Get solutions in **Python, C++, Java, and JavaScript**.
- See detailed complexity analysis and related problems.

## 🛠️ Tech Stack

- **Framework**: React 18, Vite
- **Routing**: TanStack Router (File-based Routing & SSR support)
- **Styling**: Tailwind CSS (v4), Framer Motion for animations
- **Icons**: Lucide React
- **AI Integration**: Groq API (GPT-OSS 20B)

## 📦 Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/SudhanshuYadav174/algo-thought-flow.git
   cd algo-thought-flow
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   bun install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   # or
   bun run dev
   ```

4. Open `http://localhost:8080` (or whichever port Vite uses) in your browser.

## 🤖 Configuring AlgoBot (AI Solver)
The solver sends recent turns to the TanStack Start route `POST /api/chat`. Only the server calls Groq. Optionally set `GROQ_MODEL` to override `openai/gpt-oss-20b`. Set `GROQ_API_KEY` in the server environment and restart. On Render use Environment and select Save and deploy. For local development export the variable in the shell running Vite. Keep keys out of source control and client-facing Vite variables. Rotate any key previously included in a client build.

The server accepts a maximum of 8,000 characters per question, five prior exchanges and 24,000 characters total. Single-process limits reset on restart and allow six requests per client and 30 total per rolling minute. The client bucket uses the rightmost forwarded address on Render and a shared bucket elsewhere. Use a shared limiter and authenticated quotas before scaling. Run the handler tests with Node 24 using `node --test tests/chat.test.mjs`.
