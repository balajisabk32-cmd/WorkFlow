# WorkFlow — Autonomous Productivity Shield

**WorkFlow** is a minimalist, enterprise-grade deep work dashboard and scheduling optimizer. Designed with a clean, high-contrast Slate visual language, it helps developers, managers, and designers protect their highest-priority deep work blocks by preempting calendar overlap conflicts, streamlining task orchestration, and utilizing real-time artificial intelligence.

---

## 🚀 Key Features

### 📅 Full Interactive Calendar
- **Dynamic Month Grid**: Navigate seamlessly through dates, manage scheduled blocks, and map upcoming deadlines.
- **Event Orchestration**: Add custom time blocks, prioritize entries (High, Medium, Low), and assign clear tags (Deep Work, Meeting, Personal).
- **Automated Conflict Interception**: Flags overlapping syncs and provides a single-click resolution mechanism to reschedule low-priority events to clear continuous hours of focus.

### 🧠 Gemini-Powered Intelligence
- **Workspace Optimizer**: Submits your active task list directly to Gemini's structured JSON engine. Analyzes backlog bottlenecks, rates planning efficiency with a dynamic **WorkFlow Score**, and yields three highly actionable optimization steps.
- **Active Intelligence Agent Drawer**: Slide out a persistent side console to access structured auto-breakdowns, damage control outreach, and real-time support.
- **Dual-Mode AI Chatbot**: Switch seamlessly between **Standard Mode** (using `gemini-3.5-flash`) for instant scheduling assistance and **High Thinking Engine** (powered by `gemini-3.1-pro-preview` with native thinking parameters) for multi-layered strategic calendar planning.
- **Gemini Live Voice**: Engage in real-time, low-latency audio conversations with the assistant over WebSockets (`gemini-3.1-flash-live-preview` via PCM 16kHz audio stream). Features a native pulsing audio visualizer, AI speaking indicators, and instant interruptions.

### 📊 Performance Analytics
- **Continuous Metrics**: Keep track of focus retention, daily task completion ratios, and cumulative AI-saved hours.
- **Interactive Data Charts**: Visualize focus-to-meeting distributions using elegant, responsive `recharts` graphs.

---

## 🛠️ Technical Stack

- **Client Framework**: React 18 with Vite
- **Server Framework**: Node.js, Express (custom HTTP and WebSocket server)
- **Styling**: Tailwind CSS
- **Icons & Animation**: `lucide-react` icons & `motion` transitions
- **Data Visualization**: `recharts` for polished dashboard graphs
- **AI Core**: `@google/genai` TypeScript SDK (utilizing `gemini-3.5-flash`, `gemini-3.1-pro-preview` with high-thinking, and `gemini-3.1-flash-live-preview` for real-time bidirectional audio streams)

---

## ⚙️ Environment Configuration

To experience the full extent of AI automation and real-time audio conversations, define your secret environment variable:

1. Copy the template:
   ```bash
   cp .env.example .env
   ```
2. Set your Google Gemini API Key inside `.env`:
   ```env
   GEMINI_API_KEY=your_real_gemini_api_key_here
   ```

*Note: If no API key is specified, WorkFlow will automatically boot in a graceful simulated mode, allowing full UI exploration with mock feedback loop fallbacks.*

---

## 💻 Installation & Local Development

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run in Development Mode**:
   ```bash
   npm run dev
   ```
   *The Express backend server and the Vite asset pipeline will hot-reload on http://localhost:3000.*

3. **Verify Code Quality (Linting)**:
   ```bash
   npm run lint
   ```

4. **Compile Production Bundle**:
   ```bash
   npm run build
   ```
   *Compiles client assets via Vite and bundles the TypeScript backend into a self-contained CommonJS target (`dist/server.cjs`) using esbuild for lightning-fast container startups.*

5. **Start Production Server**:
   ```bash
   npm run start
   ```
