import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const PROJECT_ROOT = path.resolve(process.env.MONITOR_ROOT || __dirname)
const TASK_FILE_PATH = path.join(PROJECT_ROOT, 'TASK.md')
const CUSTOM_AGENTS_PATH = path.join(PROJECT_ROOT, '.cyberbento-agents.json')
const DIST_DIR = path.join(PROJECT_ROOT, 'dist')
const PORT = Number(process.env.MONITOR_PORT || process.env.PORT || 3001)
const HOST = process.env.MONITOR_HOST || '127.0.0.1'

const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', '.vite', '.next', 'coverage'])
const IGNORED_FILES = new Set(['preview.log', 'package-lock.json', '.cyberbento-agents.json'])
const MAX_FILE_EVENTS = 50
const MAX_NOTIFICATIONS = 25
const MAX_BODY_BYTES = 64 * 1024

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
}

function escapeRegex(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function buildCustomAgentDefinition({ id, name, keyword, role, accent }) {
  const cleanKeyword = String(keyword || '').trim().toLowerCase()
  const escaped = escapeRegex(cleanKeyword)
  return {
    id: id || `custom-${createHash('sha1').update(cleanKeyword).digest('hex').slice(0, 8)}`,
    name: sanitizeInlineText(name || cleanKeyword, 40),
    keyword: cleanKeyword,
    role: sanitizeInlineText(role || `Custom AI CLI Watcher (${cleanKeyword})`, 80),
    ownerPath: `Process / CLI: ${cleanKeyword}`,
    accent: ['cyan', 'violet', 'emerald', 'amber', 'rose'].includes(accent) ? accent : 'cyan',
    custom: true,
    matchTerms: cleanKeyword.split(/\s+/).filter(Boolean),
    nameRegex: new RegExp(`^${escaped}(\\.exe)?$`, 'i'),
    cmdRegex: new RegExp(`(?:^|[\\\\/ "'])${escaped}(?:\\.exe|\\.cmd|\\.js|\\.mjs|\\.py)?(?:$|\\s|["'])`, 'i'),
  }
}

const BUILTIN_AI_AGENTS = [
  {
    id: 'claude',
    name: 'Claude Code',
    keyword: 'claude',
    role: 'Anthropic Terminal Coding Agent',
    ownerPath: 'CLI: claude / @anthropic-ai/claude-code',
    accent: 'amber',
    custom: false,
    matchTerms: ['claude'],
    nameRegex: /^claude(?:-code)?(\.exe)?$/i,
    cmdRegex: /(?:^|[\\/ "'])(?:claude(?:-code)?|@anthropic-ai[\\/]claude-code)(?:\.exe|\.cmd|\.js|\.mjs)?(?:$|\s|["'])/i,
  },
  {
    id: 'codex',
    name: 'OpenAI Codex',
    keyword: 'codex',
    role: 'OpenAI Terminal Coding Agent',
    ownerPath: 'CLI: codex / @openai/codex',
    accent: 'emerald',
    custom: false,
    matchTerms: ['codex'],
    nameRegex: /^codex(\.exe)?$/i,
    cmdRegex: /(?:^|[\\/ "'])(?:codex|@openai[\\/]codex)(?:\.exe|\.cmd|\.js|\.mjs)?(?:$|\s|["'])/i,
  },
  {
    id: 'gemini',
    name: 'Gemini CLI',
    keyword: 'gemini',
    role: 'Google Gemini Terminal Agent',
    ownerPath: 'CLI: gemini / @google/gemini-cli',
    accent: 'cyan',
    custom: false,
    matchTerms: ['gemini'],
    nameRegex: /^gemini(?:-cli)?(\.exe)?$/i,
    cmdRegex: /(?:^|[\\/ "'])(?:gemini(?:-cli)?|@google[\\/]gemini-cli)(?:\.exe|\.cmd|\.js|\.mjs)?(?:$|\s|["'])/i,
  },
  {
    id: 'aider',
    name: 'Aider',
    keyword: 'aider',
    role: 'AI Pair Programming in Terminal',
    ownerPath: 'CLI: aider',
    accent: 'violet',
    custom: false,
    matchTerms: ['aider'],
    nameRegex: /^aider(\.exe)?$/i,
    cmdRegex: /(?:^|[\\/ "'])aider(?:\.exe|\.cmd|\.py)?(?:\s|$|["'])/i,
  },
  {
    id: 'ollama',
    name: 'Ollama',
    keyword: 'ollama',
    role: 'Local LLM Runtime & CLI',
    ownerPath: 'CLI: ollama / local model server',
    accent: 'cyan',
    custom: false,
    matchTerms: ['ollama'],
    nameRegex: /^ollama(?:_app|\s+app)?(\.exe)?$/i,
    cmdRegex: /(?:^|[\\/ "'])ollama(?:\.exe)?(?:\s+(?:run|serve|pull|list|ps|chat)|$)/i,
  },
  {
    id: 'copilot',
    name: 'GitHub Copilot',
    keyword: 'gh copilot',
    role: 'GitHub Copilot CLI Assistant',
    ownerPath: 'CLI: gh copilot / copilot',
    accent: 'violet',
    custom: false,
    matchTerms: ['copilot'],
    nameRegex: /^(?:github-)?copilot(?:-cli)?(\.exe)?$/i,
    cmdRegex: /(?:^|[\\/ "'])(?:gh(?:\.exe)?\s+copilot|github-copilot|copilot(?:-cli)?|@github[\\/]copilot)(?:\.exe|\.cmd|\.js|\.mjs)?(?:\s|$|["'])/i,
  },
  {
    id: 'agy',
    name: 'Antigravity',
    keyword: 'agy',
    role: 'System Architecture & Orchestration',
    ownerPath: 'TEAM.md, TASK.md, server.js',
    accent: 'violet',
    custom: false,
    matchTerms: ['agy', 'antigravity'],
    nameRegex: /^(agy|antigravity)(\.exe)?$/i,
    cmdRegex: /(?:^|[\\/ "'])(agy|antigravity)(?:\.exe|\.cmd|\.js|\.mjs)?(?:$|[ "'\\/@:-])/i,
  },
  {
    id: 'cline',
    name: 'Cline',
    keyword: 'cline',
    role: 'UI Engineering & Motion (Part 1)',
    ownerPath: 'src/components/, src/index.css',
    accent: 'cyan',
    custom: false,
    matchTerms: ['cline'],
    nameRegex: /^cline(\.exe)?$/i,
    cmdRegex: /(?:^|[\\/ "'])cline(?:\.exe|\.cmd|\.js|\.mjs)?(?:$|[ "'\\/@:-])/i,
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    keyword: 'opencode',
    role: 'Logic, State & Bridge Integration (Part 2)',
    ownerPath: 'src/hooks/, src/services/, src/utils/',
    accent: 'emerald',
    custom: false,
    matchTerms: ['opencode'],
    nameRegex: /^opencode(\.exe)?$/i,
    cmdRegex: /(?:^|[\\/ "'])opencode(?:\.exe|\.cmd|\.js|\.mjs)?(?:$|[ "'\\/@:-])/i,
  },
]

let customAiAgents = []

function getAllAgentDefinitions() {
  return [...BUILTIN_AI_AGENTS, ...customAiAgents]
}

const sseClients = new Set()
const knownFiles = new Map()
const fileDebounceTimers = new Map()
const prevProcCpuSamples = new Map()

let writeQueue = Promise.resolve()
let taskReloadTimer = null
let processScanInFlight = null
let lastAgentStatusMap = new Map()

const state = {
  projectName: 'CyberBento AI Monitor',
  projectRoot: PROJECT_ROOT,
  tasks: [],
  taskStats: {
    total: 0,
    completed: 0,
    pending: 0,
    inProgress: 0,
    percent: 0,
    part1: { total: 0, completed: 0, percent: 0 },
    part2: { total: 0, completed: 0, percent: 0 },
    custom: { total: 0, completed: 0, percent: 0 },
  },
  taskLastModified: null,
  processes: getAllAgentDefinitions().map((agent) => ({
    id: agent.id,
    name: agent.name,
    keyword: agent.keyword,
    role: agent.role,
    ownerPath: agent.ownerPath,
    accent: agent.accent,
    custom: agent.custom,
    running: false,
    status: 'standby',
    count: 0,
    ramMb: 0,
    cpuPercent: 0,
    processes: [],
  })),
  processMeta: {
    lastScannedAt: null,
    platform: process.platform,
    scanError: null,
  },
  files: [],
  trackedFileCount: 0,
  system: collectSystemMetrics(),
  notifications: [],
}

function collectSystemMetrics() {
  const totalMem = os.totalmem()
  const freeMem = os.freemem()
  const usedMem = Math.max(0, totalMem - freeMem)
  return {
    platform: process.platform,
    hostname: os.hostname(),
    arch: os.arch(),
    cpuCount: os.cpus().length,
    totalMemMb: Math.round(totalMem / 1024 / 1024),
    freeMemMb: Math.round(freeMem / 1024 / 1024),
    memUsedPercent: totalMem > 0 ? Math.round((usedMem / totalMem) * 100) : 0,
    uptimeSeconds: Math.round(process.uptime()),
    nodeVersion: process.version,
    serverPid: process.pid,
  }
}

function addNotification(type, title, message) {
  const item = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    title,
    message,
    timestamp: new Date().toISOString(),
  }
  state.notifications = [item, ...state.notifications].slice(0, MAX_NOTIFICATIONS)
  return item
}

function normalizeRelativePath(targetPath) {
  return path.relative(PROJECT_ROOT, targetPath).replace(/\\/g, '/')
}

function shouldIgnoreRelativePath(relPath) {
  if (!relPath || relPath.startsWith('..') || path.isAbsolute(relPath)) return true
  const parts = relPath.split('/')
  if (parts.some((part) => IGNORED_DIRS.has(part))) return true
  const baseName = parts[parts.length - 1]
  if (IGNORED_FILES.has(baseName)) return true
  if (baseName.endsWith('.tmp') || baseName.startsWith('~')) return true
  return false
}

function createStableId(sectionKey, cleanTitle, seenIds) {
  const baseHash = createHash('sha1')
    .update(`${sectionKey}:${cleanTitle.toLowerCase()}`)
    .digest('hex')
    .slice(0, 10)
  let id = `task-${baseHash}`
  let counter = 2
  while (seenIds.has(id)) {
    id = `task-${baseHash}-${counter}`
    counter += 1
  }
  seenIds.add(id)
  return id
}

function cleanTaskTitle(rawTitle) {
  return rawTitle
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\s*·\s*@(Cline|OpenCode|Antigravity|Chung|General)\b/gi, '')
    .replace(/\s*·\s*\[(?:Ưu tiên|Priority):\s*[^\]]+\]/gi, '')
    .replace(/\s*·\s*\[(High|Medium|Low)\]/gi, '')
    .replace(/\s*·\s*\[(Đang triển khai|Hoạt động|Chờ xử lý|Hoàn thành|In Progress|Active|Pending|Completed|In Review)\]/gi, '')
    .replace(/\s*\*?\((?:Ưu tiên|Priority):\s*[^)]+\)\*?/gi, '')
    .replace(/\s*\[(High|Medium|Low)\]/gi, '')
    .replace(/\s*@(Cline|OpenCode|Antigravity|Chung|General)\b/gi, '')
    .trim()
}

function extractPriority(rawTitle, lineIndex) {
  const priorityMatch = rawTitle.match(/(?:Ưu tiên|Priority):\s*(cao|trung bình|thấp|high|medium|low)/i)
  if (priorityMatch) {
    const val = priorityMatch[1].toLowerCase()
    if (val === 'high') return 'cao'
    if (val === 'low') return 'thấp'
    if (val === 'medium') return 'trung bình'
    return val
  }
  const bracketMatch = rawTitle.match(/\[(High|Medium|Low)\]/i)
  if (bracketMatch) {
    const val = bracketMatch[1].toLowerCase()
    if (val === 'high') return 'cao'
    if (val === 'low') return 'thấp'
    return 'trung bình'
  }
  if (/1\.1\.|2\.1\.|2\.2\./.test(rawTitle) || lineIndex < 40) return 'cao'
  return 'trung bình'
}

function extractAssignee(rawTitle, defaultAssignee) {
  const mentionMatch = rawTitle.match(/@(Cline|OpenCode|Antigravity|Chung|General)\b/i)
  if (mentionMatch) {
    const val = mentionMatch[1].toLowerCase()
    if (val === 'cline') return 'Cline'
    if (val === 'opencode') return 'OpenCode'
    if (val === 'antigravity') return 'Antigravity'
    return 'Chung'
  }
  return defaultAssignee
}

function extractStatus(isChecked, rawTitle) {
  if (isChecked) return 'completed'
  if (/\[(Đang triển khai|In Progress)\]/i.test(rawTitle)) return 'in_progress'
  if (/\[(Hoạt động|Active)\]/i.test(rawTitle)) return 'active'
  if (/\[(Chờ duyệt|In Review)\]/i.test(rawTitle)) return 'review'
  return 'pending'
}

function computeSectionStats(list) {
  const total = list.length
  const completed = list.filter((t) => t.completed).length
  return {
    total,
    completed,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
  }
}

export function parseTaskMarkdown(markdown) {
  const lines = markdown.split(/\r?\n/)
  const tasks = []
  const seenIds = new Set()

  let currentSectionKey = 'custom'
  let currentSectionTitle = 'General'
  let defaultAssignee = 'Chung'

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]

    const headingMatch = line.match(/^##\s+(.+)$/)
    if (headingMatch) {
      currentSectionTitle = headingMatch[1].replace(/\*\*/g, '').trim()
      if (/Phần\s*1|Part\s*1|Cline/i.test(currentSectionTitle)) {
        currentSectionKey = 'part1'
        defaultAssignee = 'Cline'
      } else if (/Phần\s*2|Part\s*2|OpenCode/i.test(currentSectionTitle)) {
        currentSectionKey = 'part2'
        defaultAssignee = 'OpenCode'
      } else {
        currentSectionKey = 'custom'
        defaultAssignee = 'Chung'
      }
      continue
    }

    const checkboxMatch = line.match(/^-\s+\[([ xX])\]\s+(.+)$/)
    if (!checkboxMatch) continue

    const isChecked = checkboxMatch[1].toLowerCase() === 'x'
    const rawTitle = checkboxMatch[2].trim()
    const title = cleanTaskTitle(rawTitle)
    const priority = extractPriority(rawTitle, i)
    const assignee = extractAssignee(rawTitle, defaultAssignee)
    const status = extractStatus(isChecked, rawTitle)

    const subLines = []
    let endLineIndex = i
    for (let j = i + 1; j < lines.length; j += 1) {
      const nextLine = lines[j]
      if (/^\s{2,}[-*]\s+/.test(nextLine)) {
        subLines.push(nextLine.replace(/^\s{2,}[-*]\s+/, '').trim())
        endLineIndex = j
      } else if (nextLine.trim() === '') {
        break
      } else {
        break
      }
    }

    const description =
      subLines.length > 0
        ? subLines.join(' ')
        : `${currentSectionTitle} • Assignee: ${assignee === 'Chung' ? 'General' : assignee}`

    const id = createStableId(currentSectionKey, title, seenIds)

    tasks.push({
      id,
      title,
      description,
      completed: isChecked,
      status,
      priority,
      assignee,
      section: currentSectionKey,
      sectionTitle: currentSectionTitle,
      lineNumber: i + 1,
      lineIndex: i,
      endLineIndex,
      createdAt: `Line ${i + 1}`,
      source: 'TASK.md',
    })

    i = endLineIndex
  }

  const total = tasks.length
  const completed = tasks.filter((t) => t.completed).length
  const inProgress = tasks.filter((t) => !t.completed && (t.status === 'in_progress' || t.status === 'active')).length
  const pending = total - completed

  const taskStats = {
    total,
    completed,
    pending,
    inProgress,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
    part1: computeSectionStats(tasks.filter((t) => t.section === 'part1')),
    part2: computeSectionStats(tasks.filter((t) => t.section === 'part2')),
    custom: computeSectionStats(tasks.filter((t) => t.section === 'custom')),
  }

  return { tasks, taskStats }
}

function sanitizeInlineText(value, maxLen = 200) {
  return String(value || '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen)
}

function formatTaskBlock({ title, description, assignee, priority, status }) {
  const safeTitle = sanitizeInlineText(title, 180)
  const safeDesc = sanitizeInlineText(description, 400)
  const safeAssignee = ['Cline', 'OpenCode', 'Antigravity', 'Chung', 'General'].includes(assignee)
    ? assignee === 'General'
      ? 'Chung'
      : assignee
    : 'Chung'
  const safePriority = ['cao', 'trung bình', 'thấp', 'high', 'medium', 'low'].includes(
    String(priority || '').toLowerCase(),
  )
    ? String(priority).toLowerCase()
    : 'medium'
  const priorityTag =
    safePriority === 'cao' || safePriority === 'high'
      ? 'High'
      : safePriority === 'thấp' || safePriority === 'low'
        ? 'Low'
        : 'Medium'
  const isCompleted = status === 'completed'
  const checkbox = isCompleted ? '[x]' : '[ ]'

  const tags = [`@${safeAssignee === 'Chung' ? 'General' : safeAssignee}`, `[${priorityTag}]`]
  if (!isCompleted && status === 'in_progress') tags.push('[In Progress]')
  if (!isCompleted && status === 'active') tags.push('[Active]')

  const lines = [`- ${checkbox} **${safeTitle}** · ${tags.join(' · ')}`]
  if (safeDesc) {
    lines.push(`  - ${safeDesc}`)
  }
  return lines
}

function insertLinesBeforeMarker(lines, markerRegex, blockLines) {
  const markerIndex = lines.findIndex((line) => markerRegex.test(line))
  if (markerIndex === -1) return false

  let insertIndex = markerIndex
  while (insertIndex > 0 && lines[insertIndex - 1].trim() === '') {
    insertIndex -= 1
  }

  lines.splice(insertIndex, 0, '', ...blockLines)
  return true
}

function mutateMarkdownAddTask(markdown, payload) {
  const eol = markdown.includes('\r\n') ? '\r\n' : '\n'
  const lines = markdown.split(/\r?\n/)
  const blockLines = formatTaskBlock(payload)

  let inserted = false
  if (payload.assignee === 'Cline') {
    inserted =
      insertLinesBeforeMarker(lines, /^###\s+(?:Tiêu chí hoàn thành Phần 1|Part 1 Completion Criteria)/i, blockLines) ||
      insertLinesBeforeMarker(lines, /^##\s+(?:Phần 2:|Part 2:)/i, blockLines)
  } else if (payload.assignee === 'OpenCode') {
    inserted =
      insertLinesBeforeMarker(lines, /^###\s+(?:Tiêu chí hoàn thành Phần 2|Part 2 Completion Criteria)/i, blockLines) ||
      insertLinesBeforeMarker(lines, /^##\s+(?:Điểm Giao Tiếp|Shared Communication)/i, blockLines)
  }

  if (!inserted) {
    const customHeaderIdx = lines.findIndex((line) => /^##\s+(?:Nhiệm vụ bổ sung|Additional Tasks)/i.test(line))
    if (customHeaderIdx !== -1) {
      const nextSection = lines.findIndex((line, idx) => idx > customHeaderIdx && /^##\s+/.test(line))
      if (nextSection !== -1) {
        let insertIdx = nextSection
        while (insertIdx > 0 && (lines[insertIdx - 1].trim() === '' || lines[insertIdx - 1].trim() === '---')) {
          insertIdx -= 1
        }
        lines.splice(insertIdx, 0, ...blockLines, '')
      } else {
        lines.push(...blockLines)
      }
    } else {
      const commIdx = lines.findIndex((line) => /^##\s+(?:Điểm Giao Tiếp|Shared Communication)/i.test(line))
      const sectionBlock = ['## Additional Tasks (CyberBento AI Monitor)', '', ...blockLines, '']
      if (commIdx !== -1) {
        lines.splice(commIdx, 0, ...sectionBlock, '---', '')
      } else {
        lines.push('', '---', '', ...sectionBlock)
      }
    }
  }

  return lines.join(eol)
}

function mutateMarkdownUpdateTask(markdown, taskId, updates) {
  const { tasks } = parseTaskMarkdown(markdown)
  const target = tasks.find((t) => t.id === taskId)
  if (!target) return null

  const eol = markdown.includes('\r\n') ? '\r\n' : '\n'
  const lines = markdown.split(/\r?\n/)

  const isSimpleToggleOnly =
    updates.title === undefined &&
    updates.description === undefined &&
    updates.priority === undefined &&
    updates.assignee === undefined &&
    updates.status === undefined

  if (isSimpleToggleOnly || (Object.keys(updates).length === 1 && typeof updates.completed === 'boolean')) {
    const nextCompleted = typeof updates.completed === 'boolean' ? updates.completed : !target.completed
    lines[target.lineIndex] = lines[target.lineIndex].replace(
      /^-\s+\[[ xX]\]/,
      nextCompleted ? '- [x]' : '- [ ]',
    )
    return { nextMarkdown: lines.join(eol), target }
  }

  const nextCompleted =
    typeof updates.completed === 'boolean'
      ? updates.completed
      : updates.status !== undefined
        ? updates.status === 'completed'
        : target.completed

  const nextStatus =
    updates.status || (nextCompleted ? 'completed' : target.status === 'completed' ? 'pending' : target.status)

  const blockLines = formatTaskBlock({
    title: updates.title ?? target.title,
    description: updates.description ?? (target.description.includes('• Phụ trách:') ? '' : target.description),
    assignee: updates.assignee ?? target.assignee,
    priority: updates.priority ?? target.priority,
    status: nextStatus,
  })

  const removeCount = target.endLineIndex - target.lineIndex + 1
  lines.splice(target.lineIndex, removeCount, ...blockLines)
  return { nextMarkdown: lines.join(eol), target }
}

function mutateMarkdownDeleteTask(markdown, taskId) {
  const { tasks } = parseTaskMarkdown(markdown)
  const target = tasks.find((t) => t.id === taskId)
  if (!target) return null

  const eol = markdown.includes('\r\n') ? '\r\n' : '\n'
  const lines = markdown.split(/\r?\n/)
  const removeCount = target.endLineIndex - target.lineIndex + 1
  lines.splice(target.lineIndex, removeCount)
  return { nextMarkdown: lines.join(eol), target }
}

async function ensureTaskFileExists() {
  try {
    await fsp.access(TASK_FILE_PATH)
  } catch {
    const starter = `# TASK.md — Phân Công Công Việc\n\n## Nhiệm vụ bổ sung (CyberBento AI Monitor)\n\n`
    await fsp.writeFile(TASK_FILE_PATH, starter, 'utf8')
  }
}

async function loadTasksFromDisk({ broadcast = false } = {}) {
  try {
    await ensureTaskFileExists()
    const [content, stat] = await Promise.all([
      fsp.readFile(TASK_FILE_PATH, 'utf8'),
      fsp.stat(TASK_FILE_PATH),
    ])
    const parsed = parseTaskMarkdown(content)
    state.tasks = parsed.tasks
    state.taskStats = parsed.taskStats
    state.taskLastModified = stat.mtime.toISOString()

    if (broadcast) {
      broadcastSse('state', buildSnapshot())
    }
  } catch (err) {
    console.error('[server.js] Failed to read TASK.md:', err.message)
  }
}

function runSerializedTaskWrite(mutator) {
  const job = writeQueue.then(async () => {
    await ensureTaskFileExists()
    const current = await fsp.readFile(TASK_FILE_PATH, 'utf8')
    const next = await mutator(current)
    if (typeof next === 'string') {
      await fsp.writeFile(TASK_FILE_PATH, next, 'utf8')
      await loadTasksFromDisk({ broadcast: true })
    }
    return next
  })
  writeQueue = job.catch(() => {})
  return job
}

async function walkProjectFiles(dirPath, collected = []) {
  let entries = []
  try {
    entries = await fsp.readdir(dirPath, { withFileTypes: true })
  } catch {
    return collected
  }

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name)
    const relPath = normalizeRelativePath(fullPath)
    if (shouldIgnoreRelativePath(relPath)) continue

    if (entry.isDirectory()) {
      await walkProjectFiles(fullPath, collected)
    } else if (entry.isFile()) {
      try {
        const stat = await fsp.stat(fullPath)
        knownFiles.set(relPath, stat.mtimeMs)
        collected.push({
          id: `file-${relPath}-${Math.round(stat.mtimeMs)}`,
          path: relPath,
          eventType: 'modified',
          timestamp: stat.mtime.toISOString(),
          sizeBytes: stat.size,
          ext: path.extname(relPath).toLowerCase() || 'file',
        })
      } catch {
        // Ignore transient files
      }
    }
  }
  return collected
}

async function initializeFileWatcher() {
  const initialFiles = await walkProjectFiles(PROJECT_ROOT)
  initialFiles.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
  state.files = initialFiles.slice(0, 15)
  state.trackedFileCount = knownFiles.size

  try {
    const watcher = fs.watch(PROJECT_ROOT, { recursive: true }, (_eventType, rawFilename) => {
      if (!rawFilename) return
      const fullPath = path.resolve(PROJECT_ROOT, rawFilename)
      const relPath = normalizeRelativePath(fullPath)
      if (shouldIgnoreRelativePath(relPath)) return

      const existingTimer = fileDebounceTimers.get(relPath)
      if (existingTimer) clearTimeout(existingTimer)

      const timer = setTimeout(async () => {
        fileDebounceTimers.delete(relPath)
        await handleWatchedFileChange(fullPath, relPath)
      }, 150)

      fileDebounceTimers.set(relPath, timer)
    })

    watcher.on('error', (err) => {
      console.error('[server.js] File watcher error:', err.message)
    })
  } catch (err) {
    console.error('[server.js] Could not start recursive fs.watch:', err.message)
  }
}

async function handleWatchedFileChange(fullPath, relPath) {
  let eventEntry = null

  try {
    const stat = await fsp.stat(fullPath)
    if (stat.isDirectory()) return

    const prevMtime = knownFiles.get(relPath)
    const eventType = prevMtime ? 'modified' : 'created'
    knownFiles.set(relPath, stat.mtimeMs)
    state.trackedFileCount = knownFiles.size

    eventEntry = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      path: relPath,
      eventType,
      timestamp: new Date().toISOString(),
      sizeBytes: stat.size,
      ext: path.extname(relPath).toLowerCase() || 'file',
    }
  } catch (err) {
    if (err.code === 'ENOENT' && knownFiles.has(relPath)) {
      knownFiles.delete(relPath)
      state.trackedFileCount = knownFiles.size
      eventEntry = {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        path: relPath,
        eventType: 'deleted',
        timestamp: new Date().toISOString(),
        sizeBytes: 0,
        ext: path.extname(relPath).toLowerCase() || 'file',
      }
    }
  }

  if (!eventEntry) return

  state.files = [eventEntry, ...state.files].slice(0, MAX_FILE_EVENTS)

  if (relPath === 'TASK.md') {
    if (taskReloadTimer) clearTimeout(taskReloadTimer)
    taskReloadTimer = setTimeout(() => {
      loadTasksFromDisk({ broadcast: true })
    }, 100)
  }

  broadcastSse('file_event', eventEntry)
  broadcastSse('state', buildSnapshot())
}

function parseRawProcessList(stdout) {
  const trimmed = stdout.trim()
  if (!trimmed) return []
  try {
    const parsed = JSON.parse(trimmed)
    return Array.isArray(parsed) ? parsed : [parsed]
  } catch {
    return []
  }
}

function isSelfOrScannerCommand(proc) {
  const pid = Number(proc.ProcessId)
  if (pid === process.pid) return true
  const cmd = String(proc.CommandLine || '')
  if (cmd.includes('Win32_Process') && cmd.includes('ConvertTo-Json')) return true
  if (cmd.includes(path.basename(__filename)) && pid === process.pid) return true
  return false
}

function matchAgentFromProcess(proc) {
  const name = String(proc.Name || '').trim()
  const cmd = String(proc.CommandLine || '').trim()
  const matchedIds = []

  for (const agent of getAllAgentDefinitions()) {
    if (agent.nameRegex.test(name)) {
      matchedIds.push(agent.id)
      continue
    }

    // Ignore false positive when a shell command simply mentions CyberBento or TASK.md
    if (cmd && !isSelfOrScannerCommand(proc)) {
      const cleanedCmd = cmd.replace(/CyberBento[^"' ]*/gi, '')
      if (agent.cmdRegex.test(cleanedCmd)) {
        matchedIds.push(agent.id)
      }
    }
  }

  return matchedIds
}

function buildWindowsMatchPattern() {
  const terms = new Set()
  for (const agent of getAllAgentDefinitions()) {
    for (const term of agent.matchTerms || [agent.keyword]) {
      const clean = String(term || '').trim().toLowerCase()
      if (clean) terms.add(escapeRegex(clean))
    }
  }
  return Array.from(terms).join('|') || 'claude|codex|gemini|aider|ollama|copilot|agy|cline|opencode'
}

async function queryWindowsProcesses() {
  const pattern = buildWindowsMatchPattern().replace(/'/g, "''")
  const psScript = [
    "$ErrorActionPreference = 'SilentlyContinue'",
    `$procs = Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and ($_.Name -match '${pattern}' -or $_.CommandLine -match '${pattern}') } | Select-Object ProcessId, Name, CommandLine, WorkingSetSize, KernelModeTime, UserModeTime`,
    'if ($null -eq $procs) { "[]" } else { $procs | ConvertTo-Json -Compress }',
  ].join('; ')

  const { stdout } = await execFileAsync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-Command', psScript],
    { timeout: 4500, windowsHide: true, maxBuffer: 2 * 1024 * 1024 },
  )

  const nowMs = Date.now()
  const cpuCount = Math.max(1, os.cpus().length)
  const rawList = parseRawProcessList(stdout)
  const activePids = new Set()

  const mapped = rawList.map((proc) => {
    const pid = Number(proc.ProcessId)
    activePids.add(pid)
    const ramMb = Math.round(Number(proc.WorkingSetSize || 0) / (1024 * 1024))
    const totalCpuSec = (Number(proc.KernelModeTime || 0) + Number(proc.UserModeTime || 0)) / 1e7

    let cpuPercent = 0
    const prev = prevProcCpuSamples.get(pid)
    if (prev && nowMs > prev.timestampMs) {
      const deltaCpuSec = Math.max(0, totalCpuSec - prev.cpuSec)
      const deltaWallSec = (nowMs - prev.timestampMs) / 1000
      cpuPercent = Math.min(100, Math.round(((deltaCpuSec / deltaWallSec) / cpuCount) * 1000) / 10)
    }
    prevProcCpuSamples.set(pid, { cpuSec: totalCpuSec, timestampMs: nowMs })

    return {
      ProcessId: pid,
      Name: proc.Name,
      CommandLine: proc.CommandLine,
      ramMb,
      cpuPercent,
    }
  })

  for (const pid of prevProcCpuSamples.keys()) {
    if (!activePids.has(pid)) prevProcCpuSamples.delete(pid)
  }

  return mapped
}

async function queryPosixProcesses() {
  const { stdout } = await execFileAsync('ps', ['-eo', 'pid=,pcpu=,rss=,comm=,args='], {
    timeout: 3000,
    maxBuffer: 2 * 1024 * 1024,
  })
  return stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(\d+)\s+([\d.]+)\s+(\d+)\s+(\S+)\s*(.*)$/)
      if (!match) return null
      return {
        ProcessId: Number(match[1]),
        cpuPercent: Math.min(100, Math.round((parseFloat(match[2]) || 0) * 10) / 10),
        ramMb: Math.round((Number(match[3]) || 0) / 1024),
        Name: match[4],
        CommandLine: match[5],
      }
    })
    .filter(Boolean)
}

async function loadCustomAgentsFromDisk() {
  try {
    const raw = await fsp.readFile(CUSTOM_AGENTS_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      customAiAgents = parsed
        .filter((item) => item && item.keyword)
        .map((item) => buildCustomAgentDefinition(item))
    }
  } catch {
    customAiAgents = []
  }
}

async function saveCustomAgentsToDisk() {
  const serializable = customAiAgents.map((agent) => ({
    id: agent.id,
    name: agent.name,
    keyword: agent.keyword,
    role: agent.role,
    accent: agent.accent,
  }))
  await fsp.writeFile(CUSTOM_AGENTS_PATH, JSON.stringify(serializable, null, 2), 'utf8')
}

async function scanAiProcesses({ broadcast = false } = {}) {
  if (processScanInFlight) return processScanInFlight

  processScanInFlight = (async () => {
    let rawProcesses = []
    let scanError = null

    try {
      rawProcesses =
        process.platform === 'win32'
          ? await queryWindowsProcesses()
          : await queryPosixProcesses()
    } catch (err) {
      scanError = err.killed ? 'Process scan timed out' : err.message
    }

    const definitions = getAllAgentDefinitions()
    const buckets = new Map(definitions.map((agent) => [agent.id, []]))

    for (const proc of rawProcesses) {
      if (isSelfOrScannerCommand(proc)) continue
      const matched = matchAgentFromProcess(proc)
      for (const agentId of matched) {
        const list = buckets.get(agentId)
        if (!list) continue
        const pid = Number(proc.ProcessId)
        if (!list.some((item) => item.pid === pid)) {
          list.push({
            pid,
            name: String(proc.Name || 'process'),
            ramMb: Number(proc.ramMb || 0),
            cpuPercent: Number(proc.cpuPercent || 0),
          })
        }
      }
    }

    const nextProcesses = definitions.map((agent) => {
      const found = buckets.get(agent.id) || []
      const running = found.length > 0
      const ramMb = found.reduce((sum, item) => sum + (item.ramMb || 0), 0)
      const cpuPercent = Math.min(
        100,
        Math.round(found.reduce((sum, item) => sum + (item.cpuPercent || 0), 0) * 10) / 10,
      )
      return {
        id: agent.id,
        name: agent.name,
        keyword: agent.keyword,
        role: agent.role,
        ownerPath: agent.ownerPath,
        accent: agent.accent,
        custom: Boolean(agent.custom),
        running,
        status: running ? 'online' : 'standby',
        count: found.length,
        ramMb,
        cpuPercent,
        processes: found.slice(0, 8),
      }
    })

    // Prioritize Online agents first (sorted by RAM, CPU, and process count)
    nextProcesses.sort((a, b) => {
      if (a.running !== b.running) return a.running ? -1 : 1
      if (a.running && b.running) {
        if (b.ramMb !== a.ramMb) return b.ramMb - a.ramMb
        if (b.cpuPercent !== a.cpuPercent) return b.cpuPercent - a.cpuPercent
        return b.count - a.count
      }
      return 0
    })

    for (const agent of nextProcesses) {
      const prev = lastAgentStatusMap.get(agent.id)
      if (prev !== undefined && prev !== agent.running) {
        addNotification(
          agent.running ? 'success' : 'info',
          `${agent.name} ${agent.running ? 'is now Online' : 'entered Standby'}`,
          agent.running
            ? `Detected ${agent.count} active process(es) · ${agent.ramMb} MB RAM · ${agent.cpuPercent}% CPU.`
            : `No active ${agent.keyword} processes detected.`,
        )
      }
      lastAgentStatusMap.set(agent.id, agent.running)
    }

    state.processes = nextProcesses
    state.processMeta = {
      lastScannedAt: new Date().toISOString(),
      platform: process.platform,
      scanError,
    }
    state.system = collectSystemMetrics()

    if (broadcast) {
      broadcastSse('state', buildSnapshot())
    }

    return state.processes
  })()

  try {
    return await processScanInFlight
  } finally {
    processScanInFlight = null
  }
}

function buildSnapshot() {
  return {
    projectName: state.projectName,
    projectRoot: state.projectRoot,
    tasks: state.tasks,
    taskStats: state.taskStats,
    taskLastModified: state.taskLastModified,
    processes: state.processes,
    processMeta: state.processMeta,
    files: state.files,
    trackedFileCount: state.trackedFileCount,
    system: collectSystemMetrics(),
    notifications: state.notifications,
    serverTime: new Date().toISOString(),
  }
}

function broadcastSse(eventName, payload) {
  const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`
  for (const res of sseClients) {
    try {
      res.write(frame)
    } catch {
      sseClients.delete(res)
    }
  }
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  res.end(JSON.stringify(data))
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    let totalBytes = 0

    req.on('data', (chunk) => {
      totalBytes += chunk.length
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('Payload too large'))
        req.destroy()
        return
      }
      raw += chunk.toString('utf8')
    })

    req.on('end', () => {
      if (!raw.trim()) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error('Invalid JSON payload'))
      }
    })

    req.on('error', reject)
  })
}

async function tryServeStaticDist(reqPath, res) {
  if (!fs.existsSync(DIST_DIR)) return false
  const normalized = reqPath === '/' ? '/index.html' : reqPath
  const target = path.resolve(DIST_DIR, `.${normalized}`)
  if (!target.startsWith(DIST_DIR)) return false

  try {
    const stat = await fsp.stat(target)
    if (!stat.isFile()) return false
    const ext = path.extname(target).toLowerCase()
    const content = await fsp.readFile(target)
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' })
    res.end(content)
    return true
  } catch {
    const fallback = path.join(DIST_DIR, 'index.html')
    if (fs.existsSync(fallback)) {
      const content = await fsp.readFile(fallback)
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(content)
      return true
    }
    return false
  }
}

async function handleApiRequest(req, res, urlObj) {
  const pathname = urlObj.pathname

  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {})
    return
  }

  if (req.method === 'GET' && pathname === '/api/health') {
    sendJson(res, 200, {
      ok: true,
      name: state.projectName,
      uptime: Math.round(process.uptime()),
      pid: process.pid,
      projectRoot: PROJECT_ROOT,
    })
    return
  }

  if (req.method === 'GET' && pathname === '/api/state') {
    await loadTasksFromDisk()
    sendJson(res, 200, buildSnapshot())
    return
  }

  if (req.method === 'GET' && pathname === '/api/stream') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    })
    res.write(`event: state\ndata: ${JSON.stringify(buildSnapshot())}\n\n`)
    sseClients.add(res)

    const keepAlive = setInterval(() => {
      try {
        res.write(': ping\n\n')
      } catch {
        clearInterval(keepAlive)
        sseClients.delete(res)
      }
    }, 15000)

    req.on('close', () => {
      clearInterval(keepAlive)
      sseClients.delete(res)
    })
    return
  }

  if (req.method === 'POST' && pathname === '/api/processes/scan') {
    await scanAiProcesses({ broadcast: true })
    sendJson(res, 200, {
      ok: true,
      processes: state.processes,
      processMeta: state.processMeta,
      system: state.system,
    })
    return
  }

  if (req.method === 'GET' && pathname === '/api/agents') {
    sendJson(res, 200, {
      ok: true,
      processes: state.processes,
    })
    return
  }

  if (req.method === 'POST' && pathname === '/api/agents') {
    try {
      const body = await readJsonBody(req)
      const keyword = sanitizeInlineText(body.keyword, 40).toLowerCase()
      const name = sanitizeInlineText(body.name || keyword, 40)
      if (!keyword || !/^[a-z0-9][a-z0-9 _.-]{0,39}$/i.test(keyword)) {
        sendJson(res, 400, {
          ok: false,
          error: 'Please enter a valid process/CLI keyword (letters, numbers, -, _, ., space).',
        })
        return
      }

      const duplicate = getAllAgentDefinitions().some(
        (item) => item.keyword.toLowerCase() === keyword || item.name.toLowerCase() === name.toLowerCase(),
      )
      if (duplicate) {
        sendJson(res, 409, { ok: false, error: `AI watcher "${name}" already exists.` })
        return
      }

      const nextAgent = buildCustomAgentDefinition({
        name,
        keyword,
        role: body.role,
        accent: body.accent,
      })
      customAiAgents = [...customAiAgents, nextAgent]
      await saveCustomAgentsToDisk()
      await scanAiProcesses({ broadcast: true })

      addNotification('success', 'Added Custom AI Watcher', `Now monitoring "${nextAgent.name}" (${nextAgent.keyword}).`)
      broadcastSse('state', buildSnapshot())

      sendJson(res, 201, {
        ok: true,
        agent: nextAgent,
        processes: state.processes,
      })
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message })
    }
    return
  }

  const agentMatch = pathname.match(/^\/api\/agents\/([^/]+)$/)
  if (agentMatch && req.method === 'DELETE') {
    const agentId = decodeURIComponent(agentMatch[1])
    if (BUILTIN_AI_AGENTS.some((item) => item.id === agentId)) {
      sendJson(res, 400, { ok: false, error: 'Built-in AI CLI watchers cannot be removed.' })
      return
    }

    const target = customAiAgents.find((item) => item.id === agentId)
    if (!target) {
      sendJson(res, 404, { ok: false, error: 'Custom AI watcher not found.' })
      return
    }

    customAiAgents = customAiAgents.filter((item) => item.id !== agentId)
    await saveCustomAgentsToDisk()
    await scanAiProcesses({ broadcast: true })

    addNotification('warning', 'Removed Custom AI Watcher', `Stopped watching "${target.name}".`)
    broadcastSse('state', buildSnapshot())

    sendJson(res, 200, {
      ok: true,
      processes: state.processes,
    })
    return
  }

  if (req.method === 'POST' && pathname === '/api/tasks') {
    try {
      const body = await readJsonBody(req)
      const title = sanitizeInlineText(body.title, 180)
      if (!title) {
        sendJson(res, 400, { ok: false, error: 'Please provide a task title.' })
        return
      }

      const payload = {
        title,
        description: sanitizeInlineText(body.description, 400),
        assignee: body.assignee || 'Chung',
        priority: body.priority || 'trung bình',
        status: body.status || 'pending',
      }

      await runSerializedTaskWrite((markdown) => mutateMarkdownAddTask(markdown, payload))
      addNotification('success', 'Synced to TASK.md', `Added task "${title}" (${payload.assignee}).`)
      broadcastSse('state', buildSnapshot())

      sendJson(res, 201, {
        ok: true,
        tasks: state.tasks,
        taskStats: state.taskStats,
        notifications: state.notifications,
      })
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message })
    }
    return
  }

  const taskMatch = pathname.match(/^\/api\/tasks\/([^/]+)$/)
  if (taskMatch) {
    const taskId = decodeURIComponent(taskMatch[1])

    if (req.method === 'PATCH') {
      try {
        const body = await readJsonBody(req)
        let updatedTarget = null
        await runSerializedTaskWrite((markdown) => {
          const result = mutateMarkdownUpdateTask(markdown, taskId, body)
          if (!result) {
            throw new Error('Task not found in TASK.md')
          }
          updatedTarget = result.target
          return result.nextMarkdown
        })

        addNotification(
          'info',
          'Updated TASK.md',
          `Updated task "${updatedTarget?.title || taskId}".`,
        )
        broadcastSse('state', buildSnapshot())
        sendJson(res, 200, {
          ok: true,
          tasks: state.tasks,
          taskStats: state.taskStats,
        })
      } catch (err) {
        const code = err.message.includes('not found') ? 404 : 400
        sendJson(res, code, { ok: false, error: err.message })
      }
      return
    }

    if (req.method === 'DELETE') {
      try {
        let deletedTarget = null
        await runSerializedTaskWrite((markdown) => {
          const result = mutateMarkdownDeleteTask(markdown, taskId)
          if (!result) {
            throw new Error('Task not found in TASK.md')
          }
          deletedTarget = result.target
          return result.nextMarkdown
        })

        addNotification(
          'warning',
          'Removed from TASK.md',
          `Deleted task "${deletedTarget?.title || taskId}".`,
        )
        broadcastSse('state', buildSnapshot())
        sendJson(res, 200, {
          ok: true,
          tasks: state.tasks,
          taskStats: state.taskStats,
        })
      } catch (err) {
        const code = err.message.includes('not found') ? 404 : 400
        sendJson(res, code, { ok: false, error: err.message })
      }
      return
    }
  }

  sendJson(res, 404, { ok: false, error: 'Endpoint not found' })
}

export async function startMonitorServer() {
  await loadCustomAgentsFromDisk()
  await loadTasksFromDisk()
  await initializeFileWatcher()
  await scanAiProcesses()

  addNotification(
    'success',
    'Bridge Monitor Ready',
    `Watching ${state.trackedFileCount} workspace files & ${getAllAgentDefinitions().length} AI CLI tools.`,
  )

  const server = http.createServer(async (req, res) => {
    try {
      const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
      if (urlObj.pathname.startsWith('/api/')) {
        await handleApiRequest(req, res, urlObj)
        return
      }

      const served = await tryServeStaticDist(urlObj.pathname, res)
      if (!served) {
        sendJson(res, 200, {
          name: state.projectName,
          message: 'CyberBento AI Monitor API is running. Query /api/state or open the Vite dev server.',
          endpoints: ['/api/health', '/api/state', '/api/stream', '/api/tasks', '/api/agents', '/api/processes/scan'],
        })
      }
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err.message })
    }
  })

  const scanTimer = setInterval(() => {
    scanAiProcesses({ broadcast: true }).catch(() => {})
  }, 4000)
  scanTimer.unref()

  await new Promise((resolve) => {
    server.listen(PORT, HOST, () => {
      console.log(`[CyberBento Monitor] API & Watcher listening at http://${HOST}:${PORT}`)
      resolve()
    })
  })

  return server
}

const isMainEntry = process.argv[1] && path.resolve(process.argv[1]) === __filename
if (isMainEntry) {
  startMonitorServer().catch((err) => {
    console.error('[CyberBento Monitor] Failed to start:', err)
    process.exit(1)
  })
}
