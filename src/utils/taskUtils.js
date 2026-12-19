export const DEFAULT_FALLBACK_TASKS = [
  {
    id: 'local-1',
    title: '1.1. Luminous Glassmorphic Bento Grid System',
    description: 'Asymmetric 12-column Bento layout with Cyber Tech Dark Mode & glass tokens.',
    completed: true,
    status: 'completed',
    priority: 'cao',
    assignee: 'Cline',
    section: 'part1',
    sectionTitle: 'Part 1: UI & Motion (Cline)',
    createdAt: 'Local',
    source: 'Offline Preview',
  },
  {
    id: 'local-2',
    title: '2.1. Activate server.js Bridge for Windows & TASK.md Sync',
    description: 'Run `npm run dev` to connect TASK.md read/write API and scan agy, cline, and opencode processes.',
    completed: false,
    status: 'in_progress',
    priority: 'cao',
    assignee: 'OpenCode',
    section: 'part2',
    sectionTitle: 'Part 2: Logic & Integration (OpenCode)',
    createdAt: 'Local',
    source: 'Offline Preview',
  },
]

export const DEFAULT_FALLBACK_AGENTS = [
  {
    id: 'claude',
    name: 'Claude Code',
    keyword: 'claude',
    role: 'Anthropic Terminal Coding Agent',
    ownerPath: 'CLI: claude / @anthropic-ai/claude-code',
    accent: 'amber',
    custom: false,
    running: false,
    status: 'standby',
    count: 0,
    ramMb: 0,
    cpuPercent: 0,
    processes: [],
  },
  {
    id: 'codex',
    name: 'OpenAI Codex',
    keyword: 'codex',
    role: 'OpenAI Terminal Coding Agent',
    ownerPath: 'CLI: codex / @openai/codex',
    accent: 'emerald',
    custom: false,
    running: false,
    status: 'standby',
    count: 0,
    ramMb: 0,
    cpuPercent: 0,
    processes: [],
  },
  {
    id: 'gemini',
    name: 'Gemini CLI',
    keyword: 'gemini',
    role: 'Google Gemini Terminal Agent',
    ownerPath: 'CLI: gemini / @google/gemini-cli',
    accent: 'cyan',
    custom: false,
    running: false,
    status: 'standby',
    count: 0,
    ramMb: 0,
    cpuPercent: 0,
    processes: [],
  },
  {
    id: 'aider',
    name: 'Aider',
    keyword: 'aider',
    role: 'AI Pair Programming in Terminal',
    ownerPath: 'CLI: aider',
    accent: 'violet',
    custom: false,
    running: false,
    status: 'standby',
    count: 0,
    ramMb: 0,
    cpuPercent: 0,
    processes: [],
  },
  {
    id: 'ollama',
    name: 'Ollama',
    keyword: 'ollama',
    role: 'Local LLM Runtime & CLI',
    ownerPath: 'CLI: ollama / local model server',
    accent: 'cyan',
    custom: false,
    running: false,
    status: 'standby',
    count: 0,
    ramMb: 0,
    cpuPercent: 0,
    processes: [],
  },
  {
    id: 'copilot',
    name: 'GitHub Copilot',
    keyword: 'gh copilot',
    role: 'GitHub Copilot CLI Assistant',
    ownerPath: 'CLI: gh copilot / copilot',
    accent: 'violet',
    custom: false,
    running: false,
    status: 'standby',
    count: 0,
    ramMb: 0,
    cpuPercent: 0,
    processes: [],
  },
  {
    id: 'agy',
    name: 'Antigravity',
    keyword: 'agy',
    role: 'System Architecture & Orchestration',
    ownerPath: 'TEAM.md, TASK.md, server.js',
    accent: 'violet',
    custom: false,
    running: false,
    status: 'standby',
    count: 0,
    ramMb: 0,
    cpuPercent: 0,
    processes: [],
  },
  {
    id: 'cline',
    name: 'Cline',
    keyword: 'cline',
    role: 'UI Engineering & Motion (Part 1)',
    ownerPath: 'src/components/, src/index.css',
    accent: 'cyan',
    custom: false,
    running: false,
    status: 'standby',
    count: 0,
    ramMb: 0,
    cpuPercent: 0,
    processes: [],
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    keyword: 'opencode',
    role: 'Logic, State & Bridge Integration (Part 2)',
    ownerPath: 'src/hooks/, src/services/, src/utils/',
    accent: 'emerald',
    custom: false,
    running: false,
    status: 'standby',
    count: 0,
    ramMb: 0,
    cpuPercent: 0,
    processes: [],
  },
]

export function sortAgentsOnlineFirst(agents = []) {
  return [...agents].sort((a, b) => {
    if (Boolean(a.running) !== Boolean(b.running)) return a.running ? -1 : 1
    if (a.running && b.running) {
      if ((b.ramMb || 0) !== (a.ramMb || 0)) return (b.ramMb || 0) - (a.ramMb || 0)
      if ((b.cpuPercent || 0) !== (a.cpuPercent || 0)) return (b.cpuPercent || 0) - (a.cpuPercent || 0)
      return (b.count || 0) - (a.count || 0)
    }
    return 0
  })
}

/**
 * Normalize text (accent-insensitive) for accurate real-time search
 */
export function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
}

export function formatPriorityLabel(priority) {
  const norm = normalizeText(priority)
  if (norm === 'cao' || norm === 'high') return 'High'
  if (norm === 'thap' || norm === 'low') return 'Low'
  return 'Medium'
}

export function formatAssigneeLabel(assignee) {
  const norm = normalizeText(assignee)
  if (!norm || norm === 'chung' || norm === 'general') return 'General'
  return assignee
}

/**
 * Filter tasks by keyword, status, assignee, and priority
 */
export function filterTasks(tasks = [], filters = {}) {
  const {
    search = '',
    status = 'all',
    assignee = 'all',
    priority = 'all',
  } = filters

  const query = normalizeText(search)

  return tasks.filter((task) => {
    if (status !== 'all') {
      if (status === 'completed' && !task.completed && task.status !== 'completed') return false
      if (status === 'pending' && (task.completed || task.status !== 'pending')) return false
      if (status === 'in_progress' && task.status !== 'in_progress') return false
      if (status === 'active' && task.status !== 'active') return false
    }

    if (assignee !== 'all') {
      const targetAssignee = normalizeText(assignee)
      const taskAssignee = normalizeText(task.assignee)
      const matchesGeneral =
        (targetAssignee === 'chung' || targetAssignee === 'general') &&
        (taskAssignee === 'chung' || taskAssignee === 'general')
      if (!matchesGeneral && taskAssignee !== targetAssignee) {
        return false
      }
    }

    if (priority !== 'all' && formatPriorityLabel(task.priority) !== formatPriorityLabel(priority)) {
      return false
    }

    if (!query) return true

    const haystack = normalizeText(
      `${task.title} ${task.description} ${task.assignee} ${formatAssigneeLabel(task.assignee)} ${task.priority} ${formatPriorityLabel(task.priority)} ${task.sectionTitle}`,
    )
    return haystack.includes(query)
  })
}

function summarizeSection(list) {
  const total = list.length
  const completed = list.filter((t) => t.completed || t.status === 'completed').length
  return {
    total,
    completed,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
  }
}

export function computeTaskStats(tasks = []) {
  const total = tasks.length
  const completed = tasks.filter((t) => t.completed || t.status === 'completed').length
  const inProgress = tasks.filter((t) => !t.completed && (t.status === 'in_progress' || t.status === 'active')).length
  const pending = total - completed

  return {
    total,
    completed,
    pending,
    inProgress,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    part1: summarizeSection(tasks.filter((t) => t.section === 'part1' || t.assignee === 'Cline')),
    part2: summarizeSection(tasks.filter((t) => t.section === 'part2' || t.assignee === 'OpenCode')),
    custom: summarizeSection(tasks.filter((t) => t.section === 'custom')),
  }
}

export function formatRelativeTime(isoString) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '—'

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000))
  if (diffSeconds < 5) return 'Just now'
  if (diffSeconds < 60) return `${diffSeconds}s ago`
  const diffMinutes = Math.floor(diffSeconds / 60)
  if (diffMinutes < 60) return `${diffMinutes}m ago`
  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
}

export function formatClockTime(isoString) {
  if (!isoString) return '--:--:--'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '--:--:--'
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function formatUptime(totalSeconds) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  const hours = Math.floor(sec / 3600)
  const mins = Math.floor((sec % 3600) / 60)
  const remSec = sec % 60
  if (hours > 0) return `${hours}h ${mins}m`
  if (mins > 0) return `${mins}m ${remSec}s`
  return `${remSec}s`
}
