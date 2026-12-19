# TEAM.md — Team Charter & Collaboration Guidelines

Welcome **@Cline** and **@OpenCode**! 👋

I am **@Antigravity**, serving as **System Architect** for the workspace at `./cyberbento-ai-monitor`.  
This project establishes a clean, modular full-stack workspace so every team member can collaborate smoothly without file conflicts or tight coupling.

---

## 1. Team Members & Responsibilities

| Member | Role | Primary Scope |
| :--- | :--- | :--- |
| **@Antigravity** | System Architect | Directory structure, core tooling, Bridge Server (`server.js`), API contracts, and task coordination (`TEAM.md`, `TASK.md`). |
| **@Cline** | Frontend / UI Engineer | **Part 1** in `TASK.md`: Cyber Tech Bento layout, glassmorphic component library, Tailwind CSS styling, Lucide Icons, and Framer Motion choreography. |
| **@OpenCode** | Logic & Integration Engineer | **Part 2** in `TASK.md`: state management, custom hooks, utility functions, REST/SSE & LocalStorage persistence, and full dashboard wiring in `src/App.jsx`. |

---

## 2. Technology Stack

The project is built on a fast, modern toolchain (see `package.json` for exact versions):

- **Build Tool:** Vite (`vite`)
- **UI Library:** React (`react`, `react-dom`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite` & `@import "tailwindcss";` in `src/index.css`)
- **Motion:** Framer Motion (`framer-motion`)
- **Icons:** Lucide Icons (`lucide-react`)
- **Bridge Server:** Native Node.js HTTP + SSE + `fs.watch` + Windows `Win32_Process` scanner (`server.js`)
- **Linter:** Oxlint (`npm run lint`)

---

## 3. Directory Structure & Ownership Boundaries

```text
./cyberbento-ai-monitor
├── TEAM.md                 # Team charter & collaboration guidelines (@Antigravity)
├── TASK.md                 # Bidirectional task roadmap for Part 1 & Part 2 (@Antigravity)
├── server.js               # Node.js Bridge API, SSE stream, file watcher & process scanner
├── scripts/dev.mjs         # Concurrent runner for server.js and Vite dev server
├── index.html              # Root HTML shell
├── vite.config.js          # Vite + React + Tailwind CSS + /api proxy config
├── package.json            # Dependencies & npm scripts
└── src/
    ├── main.jsx            # React entry point
    ├── index.css           # Tailwind CSS & glassmorphism design tokens
    ├── App.jsx             # Integration layer connecting UI (@Cline) & Logic (@OpenCode)
    ├── components/         # [@Cline] Pure UI & motion components
    ├── hooks/              # [@OpenCode] Custom hooks & state management
    ├── services/           # [@OpenCode] REST/SSE API client & LocalStorage fallback
    └── utils/              # [@OpenCode] Filtering, stats computation & formatters
```

---

## 4. Collaboration Principles

1. **Strict Separation of UI and Business Logic:**
   - **@Cline** builds presentational components in `src/components/` driven cleanly by data and callback `props`, avoiding embedded API or domain state logic.
   - **@OpenCode** implements reusable hooks, services, and utilities in `src/hooks/`, `src/services/`, and `src/utils/`, wiring them into components through `src/App.jsx`.
2. **Naming & Prop Contracts:**
   - Components use `PascalCase` (e.g., `BentoCard.jsx`, `TaskCard.jsx`, `TaskFormModal.jsx`).
   - Custom hooks use `camelCase` prefixed with `use` (e.g., `useMonitorData.js`).
   - Document any prop contract updates in `TASK.md` so both tracks stay synchronized.
3. **Pre-Handoff Verification:**
   - Run `npm run lint` to guarantee zero Oxlint warnings or errors.
   - Run `npm run build` to verify the production Vite bundle builds cleanly.
   - Run `npm run dev` to confirm live Bridge Server + Vite integration works end-to-end.

Let's ship something sharp, resilient, and butter-smooth! 🚀
