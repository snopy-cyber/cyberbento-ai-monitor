<img width="2878" height="1592" alt="preview png" src="https://github.com/user-attachments/assets/18801b16-b7f8-4ded-864d-fe083650283c" />
# CyberBento AI Monitor

A **cross-platform, Cyber Tech Dark Mode Bento Grid dashboard** built with **React**, **Tailwind CSS v4**, **Framer Motion**, and a zero-dependency **Node.js Bridge Server** (`server.js`) for **Universal AI CLI Auto-Detection**, live workspace file-activity streaming, and bidirectional `TASK.md` synchronization.

---

## Highlights

- **Universal AI CLI Auto-Detection**
  - Automatically scans OS processes across **Windows, macOS, and Linux** to detect popular AI coding CLIs & local LLM runtimes out of the box:
    - **Claude Code** (`claude`)
    - **OpenAI Codex** (`codex`)
    - **Gemini CLI** (`gemini`)
    - **Aider** (`aider`)
    - **Ollama** (`ollama`)
    - **GitHub Copilot** (`gh copilot`)
    - **Antigravity** (`agy`)
    - **Cline** (`cline`)
    - **OpenCode** (`opencode`)
  - **Online-First Prioritization & Resource Telemetry:** Active (`ONLINE`) AI agents automatically float to the top with live **RAM (MB)**, **CPU (%)**, process count, and PID tracking.
  - **Custom AI Process Watchers:** Add or remove any custom AI CLI/process keyword (e.g. `cursor`, `windsurf`, `goose`, `qwen`) directly from the dashboard (`+ Add AI`), persisted via `/api/agents` (`.cyberbento-agents.json`) or LocalStorage offline fallback.
- **Cross-Platform Process Scanner**
  - **Windows:** Uses `Get-CimInstance Win32_Process` for process names, command lines, `WorkingSetSize` (RAM), and delta CPU utilization.
  - **macOS & Linux:** Uses native `ps -eo pid=,pcpu=,rss=,comm=,args=` with zero extra binaries required.
- **Live File Activity Stream**
  - Recursive `fs.watch` monitor emitting debounced `NEW`, `MOD`, and `DEL` events to the UI in real time over Server-Sent Events (`/api/stream`).
- **Bidirectional `TASK.md` Synchronization**
  - Parses markdown checklists from `TASK.md` into structured cards with section progress (`Part 1`, `Part 2`, `Custom Tasks`), `@Assignee` mentions, and `[High]` / `[Medium]` / `[Low]` priorities.
  - Create, edit, toggle, or delete tasks in the UI and persist changes atomically back to `TASK.md` (with automatic `localStorage` fallback in standalone frontend mode).
- **Luminous Glassmorphism & Framer Motion**
  - Asymmetric 12-column Bento Grid with cursor-tracking spotlight cards, subtle 3D tilt, spring-physics choreography, and `<MotionConfig reducedMotion="user">` accessibility support.

---

## Architecture

```text
+-----------------------------------------------------------------------+
|  React Dashboard (Vite · Port 5173)                                   |
|  src/App.jsx · src/components/* · src/hooks/useMonitorData.js         |
+-----------------------------------+-----------------------------------+
                                    |  /api/* (Vite Dev Proxy)
                                    v
+-----------------------------------------------------------------------+
|  Cross-Platform Bridge Server (server.js · Port 3001)                 |
|                                                                       |
|  +-- GET  /api/stream            -> SSE real-time state & file feed   |
|  +-- GET  /api/state             -> Full workspace telemetry snapshot |
|  +-- POST /api/processes/scan    -> On-demand AI CLI process scan     |
|  +-- GET/POST/DELETE /api/agents -> Custom AI CLI watcher registry    |
|  +-- POST/PATCH/DELETE /api/tasks -> Serialized TASK.md mutations     |
|                                                                       |
|  Background Workers:                                                  |
|  - Recursive fs.watch() -> Live File Activity + TASK.md auto-reload   |
|  - 4s Interval Scanner  -> Win32_Process (Win) / ps (macOS & Linux)   |
|  - Static Asset Server  -> Serves dist/ in production                 |
+-----------------------------------------------------------------------+
```

### Project Structure

```text
├── server.js                  # Cross-platform Node.js Bridge, SSE & AI CLI scanner
├── scripts/dev.mjs            # Launches server.js and Vite dev server concurrently
├── index.html                 # App shell & typography (Plus Jakarta Sans, JetBrains Mono)
├── vite.config.js             # Vite + Tailwind CSS v4 + /api proxy config
├── TASK.md                    # Markdown task roadmap synced bidirectionally with the UI
├── TEAM.md                    # Architecture & contributor role conventions
└── src/
    ├── App.jsx                # Bento dashboard (Overview, Tasks, Metrics, AI Agents)
    ├── index.css              # Cyber Tech dark theme, grid & glassmorphism tokens
    ├── components/            # Reusable glassmorphic UI & Framer Motion components
    ├── hooks/                 # useMonitorData.js (SSE stream, CRUD, custom AI watchers)
    ├── services/              # monitorService.js (REST/SSE client & LocalStorage fallback)
    └── utils/                 # taskUtils.js (filtering, stats, sorting & formatters)
```

---

## Tech Stack

- **Frontend:** React 19, Vite 7, Tailwind CSS 4 (`@tailwindcss/vite`), Framer Motion 15, Lucide React
- **Backend Bridge:** Native Node.js (`http`, `fs`, `child_process`, `os`, `crypto`) — zero external runtime dependencies
- **Linting:** Oxlint (`npm run lint`)

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20`
- **npm** `>= 10`
- **OS:** Windows 10/11, macOS, or Linux

### Installation

```bash
git clone <your-repo-url>
cd cyberbento-ai-monitor
npm install
```

### Development Mode (Bridge + Frontend)

Starts both `server.js` (port `3001`) and Vite (port `5173`) with `/api` proxying:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start both the cross-platform Bridge server and Vite dev server |
| `npm run dev:client` | Start Vite frontend only (uses LocalStorage offline fallback) |
| `npm run server` | Start only the Bridge API & static production server (`dist/`) |
| `npm run build` | Build production bundle into `dist/` |
| `npm run lint` | Run Oxlint static analysis across `src/` |
| `npm run preview` | Preview production Vite build |

### Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `MONITOR_PORT` | `3001` | Port for `server.js` and Vite `/api` proxy |
| `MONITOR_HOST` | `127.0.0.1` | Host interface bound by `server.js` |
| `MONITOR_ROOT` | Project root | Directory watched for `TASK.md` and live file events |

---

## API Reference

| Method & Endpoint | Description |
| :--- | :--- |
| `GET /api/health` | Server health, uptime, PID, and watched root path |
| `GET /api/state` | Current snapshot (`tasks`, `taskStats`, `processes`, `files`, `system`, `notifications`) |
| `GET /api/stream` | Server-Sent Events stream emitting `state` and `file_event` updates |
| `POST /api/processes/scan` | Trigger an immediate cross-platform AI CLI process scan |
| `GET /api/agents` | List all built-in and custom AI CLI watchers with live metrics |
| `POST /api/agents` | Register a new custom AI CLI/process watcher (`{ name, keyword, role, accent }`) |
| `DELETE /api/agents/:id` | Remove a custom AI watcher |
| `POST /api/tasks` | Append a new task to `TASK.md` |
| `PATCH /api/tasks/:id` | Toggle completion or edit an existing task in `TASK.md` |
| `DELETE /api/tasks/:id` | Remove a task from `TASK.md` |

---

## License

MIT
