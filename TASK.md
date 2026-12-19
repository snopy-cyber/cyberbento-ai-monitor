# TASK.md — Task Allocation & Roadmap (Cyber Tech Bento Edition)

Task breakdown for the web application in `./cyberbento-ai-monitor`, coordinated by **@Antigravity (System Architect)**.  
The project follows a **Cyber Tech / Dark Mode / Bento Grid** aesthetic with **Luminous Glassmorphism** surfaces and physics-based **`framer-motion`** animations, split into **2 decoupled yet tightly integrated tracks**:

- **Part 1 (UI, UX & Motion):** Assigned to **@Cline**
- **Part 2 (Functionality, Logic & Bridge Integration):** Assigned to **@OpenCode**

---

## Design System & Visual Direction

- **Theme & Color Palette (Cyber Tech Dark Mode):**
  - Deep dark canvas (`#030712` / `slate-950`) layered with a subtle technical coordinate grid (`grid pattern`) and ambient radial glows (`ambient radial glow`).
  - Refined high-tech accent colors: Cyan/Sky (`#38bdf8`), Electric Violet (`#a855f7`), and Emerald (`#10b981`) for status indicators, badges, and luminous borders.
- **Layout Architecture (Bento Grid):**
  - Asymmetric **Bento Grid** (`12` columns on desktop, responsive down to tablet and mobile) pairing primary hero tiles (`col-span` / `row-span`) with compact telemetry and utility tiles using consistent corner radii (`rounded-2xl` / `rounded-3xl`).
- **Surface Material (Luminous Glassmorphism):**
  - Translucent dark glass cards (`bg-slate-900/50` / `bg-white/[0.04]`) with background blur (`backdrop-blur-xl`), crisp hairline borders (`border-white/10`), and interactive hover glow & cursor spotlight highlights.
- **Motion System (`framer-motion`):**
  - Smooth spring-physics choreography (`stagger` entrance across Bento tiles, `layoutId` for active tab indicators, `AnimatePresence` for lists/modals/drawers, subtle `whileHover` / `whileTap`), strictly respecting `reducedMotion="user"`.

---

## Part 1: UI, UX & Motion — Owner: **@Cline**

**Primary Working Paths:** `src/components/`, `src/index.css`, `index.html`

### Objective
Build the complete **Cyber Tech / Dark Mode / Bento Grid** interface featuring **Luminous Glassmorphism** and fluid motion powered by **Tailwind CSS**, **Lucide Icons (`lucide-react`)**, and **`framer-motion`**. All components stay decoupled from business logic and communicate cleanly via `props` for **@OpenCode** to wire in Part 2.

### Task Checklist
- [x] **1.1. Establish Cyber Tech Dark Mode Foundation & Glass Tokens (`src/index.css`, `index.html`)** · @Cline · [High]
  - Configure the deep dark canvas, subtle coordinate grid, ambient radial glows, and matching custom dark scrollbars.
  - Define reusable glassmorphism utility classes (glass surface, luminous borders, neon accents) while maintaining crisp text contrast.

- [x] **1.2. Build Responsive 12-Column Bento Grid Layout** · @Cline · [High]
  - Design an adaptive **Bento Grid** (floating glass navbar, hero workspace overview tile, telemetry/status cards, visual stat tiles, and pill-style search & filter bar).
  - Ensure balanced proportions across Desktop, Tablet, and Mobile viewports with zero overflow or card distortion.

- [x] **1.3. Build Glassmorphic Component System & Lucide Icons (`src/components/`)** · @Cline · [Medium]
  - Create reusable components: `BentoCard` (configurable spans, glow tones, spotlight & 3D tilt), `GlassNavbar`, `NeonButton`, `SearchFilterBar`, `StatusBadge`, `GlassModal` / `Drawer`, `TaskCard`, `TaskFormModal`, `ToastNotification`.
  - Pair consistent `lucide-react` strokes with neon accent highlights and clear `props` contracts (`onSubmit`, `onChange`, `onDelete`, `onToggle`, `onSelect`, etc.).

- [x] **1.4. Implement `framer-motion` Choreography & UI States** · @Cline · [Medium]
  - Add staggered Bento entrance animations, tactile `whileHover` / `whileTap` feedback, `layoutId` tab transitions, and `AnimatePresence` mount/unmount transitions.
  - Style dark-glass states for **Loading (`GlassShimmer` Skeleton)**, **Empty (`EmptyState`)**, and **Error (`ErrorState`)**, with semantic HTML and `aria-label` accessibility attributes.

### Part 1 Completion Criteria
- UI clearly embodies **Cyber Tech / Dark Mode / Bento Grid / Luminous Glassmorphism** with smooth 60 FPS motion.
- Components accept clean data & callback `props` without hardcoded business coupling.
- `npm run lint` and `npm run build` pass with zero errors.

---

## Part 2: Functionality, Logic & Bridge Integration — Owner: **@OpenCode**

**Primary Working Paths:** `src/hooks/`, `src/services/`, `src/utils/`, and integration in `src/App.jsx`

### Objective
Implement the entire application logic layer, Bento telemetry aggregation, real-time Windows AI process & file stream integration, and state management connected cleanly to **@Cline**'s glassmorphic UI components.

### Task Checklist
- [x] **2.1. Design Data Schemas, Metrics & Utilities (`src/utils/`)** · @OpenCode · [High]
  - Define normalized task/agent fallback schemas and helper utilities (`normalizeText`, `filterTasks`, `computeTaskStats`, formatting helpers).
  - Compute real-time summary metrics and section progress counters for Bento Grid tiles.

- [x] **2.2. Build State Management & Custom Hooks (`src/hooks/`)** · @OpenCode · [High]
  - Create `useMonitorData` to manage task CRUD, real-time search/filtering, SSE live updates, Windows process scanning, notifications, and toast queues.
  - Maintain stable task `id` hashes so `framer-motion` (`AnimatePresence`, `layout`) animates additions, removals, and filters smoothly without flicker.
  - Handle edge cases cleanly: empty input validation, rapid consecutive mutations, filter resets, and offline fallback.

- [x] **2.3. Build Data Persistence & Bridge Service Layer (`src/services/`)** · @OpenCode · [Medium]
  - Implement REST + SSE client helpers (`monitorService.js`) backed by `server.js` for bidirectional `TASK.md` persistence, plus safe `localStorage` fallback with `try/catch`.
  - Expose explicit `isLoading`, `isMutating`, `isScanning`, `bridgeStatus`, and `error` states to drive Skeleton / Empty / Error / Toast components accurately.

- [x] **2.4. Wire Application Logic & MotionConfig Root (`src/App.jsx`)** · @OpenCode · [Medium]
  - Connect state, computed metrics, and handlers from `useMonitorData` into `src/components/` via clean unidirectional `props`.
  - Wrap the application root with `<MotionConfig reducedMotion="user">` while preserving the Bento Grid layout and luminous glassmorphism aesthetics.

### Part 2 Completion Criteria
- All interactions (search, multi-criteria filtering, task CRUD, live Bento metrics, modal/drawer/toast flows) respond immediately and persist across reloads.
- Loading, Empty, Error, and Offline Fallback states trigger accurately.
- `npm run lint` and `npm run build` pass 100%.

---

## Shared Communication & Verification (@Antigravity — @Cline — @OpenCode)

1. **Ownership Boundaries:** `@Cline` owns `src/components/` and `src/index.css`; `@OpenCode` owns `src/hooks/`, `src/services/`, `src/utils/`, and wiring in `src/App.jsx`; `@Antigravity` oversees architecture, `TEAM.md`, `TASK.md`, and `server.js`.
2. **Technical Note (`framer-motion` + Glassmorphism):**
   - Avoid unnecessary nested `transform`/`opacity` layers that break `backdrop-blur`, and keep stable `key` props on elements inside `AnimatePresence`.
3. **Standard Verification Commands:**
   - Development (Bridge + Vite): `npm run dev`
   - Static Analysis: `npm run lint`
   - Production Bundle: `npm run build`
