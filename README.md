# Item CRM - DOM Latency Proof of Work 

When building an AI-native CRM, the UI inevitably competes with background processes. When AI agents mutate thousands of leads concurrently, the main thread chokes, scroll events freeze, and the UX breaks. 

This Proof of Concept demonstrates an asymmetric architecture to solve this bottleneck.

### The Benchmark
* **Dataset:** 10,000 active rows rendered in real-time.
* **Stress Engine:** An "AI Copilot" running on a `setInterval`, aggressively mutating the state of 50 random records every 2,000ms.
* **The Constraint:** Zero main-thread blocking. Strict 60 FPS during violent scrolling.

### 🎥 Live Demonstration
[Watch the 60 FPS DOM Performance on Loom]()

### Architecture Highlights
1. **Aggressive Virtualization:** Powered by `@tanstack/react-virtual` to recycle DOM nodes dynamically, keeping the memory footprint minimal regardless of the dataset size.
2. **Memoized Rendering:** Granular `React.memo` implementation coupled with immutable state updates. When the AI mutates 50 rows, React's reconciler instantly skips the 9,950 untouched rows.
3. **Frictionless Layout:** Pure CSS flexbox architecture avoiding heavy `<table>` reflows, keeping layout calculations strictly under 0.1ms.

### Tech Stack
* React 19 (Vite)
* Tailwind CSS (v3)
* TanStack Virtual

---
*Built as a Proof of Work for the team at item.*
