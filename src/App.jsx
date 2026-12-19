import { useMemo, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import {
  Activity,
  Bell,
  Bot,
  Box,
  CheckCircle2,
  Cpu,
  Edit,
  FileCode2,
  FolderGit2,
  GitBranch,
  HardDrive,
  Layers,
  Palette,
  Plus,
  Radar,
  RefreshCw,
  RotateCcw,
  Server,
  Sparkles,
  Terminal,
  Trash2,
  Users,
} from 'lucide-react'
import BentoCard from './components/BentoCard'
import Drawer from './components/Drawer'
import EmptyState from './components/EmptyState'
import ErrorState from './components/ErrorState'
import GlassModal from './components/GlassModal'
import GlassNavbar from './components/GlassNavbar'
import GlassShimmer from './components/GlassShimmer'
import NeonButton from './components/NeonButton'
import SearchFilterBar from './components/SearchFilterBar'
import StatTile from './components/StatTile'
import StatusBadge from './components/StatusBadge'
import TaskCard from './components/TaskCard'
import TaskFormModal from './components/TaskFormModal'
import { ToastStack } from './components/ToastNotification'
import { useMonitorData } from './hooks/useMonitorData'
import {
  filterTasks,
  formatAssigneeLabel,
  formatClockTime,
  formatFileSize,
  formatPriorityLabel,
  formatRelativeTime,
  formatUptime,
} from './utils/taskUtils'

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
]

const ASSIGNEE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'Cline', label: 'Cline' },
  { id: 'OpenCode', label: 'OpenCode' },
  { id: 'Antigravity', label: 'Antigravity' },
  { id: 'Chung', label: 'General' },
]

const PRIORITY_FILTERS = [
  { id: 'all', label: 'Any' },
  { id: 'cao', label: 'High' },
  { id: 'trung bình', label: 'Medium' },
  { id: 'thấp', label: 'Low' },
]

const AGENT_VISUALS = {
  claude: {
    icon: Bot,
    border: 'border-amber-500/35',
    iconBox: 'border-amber-500/30 bg-amber-950/40 text-amber-400',
  },
  codex: {
    icon: Terminal,
    border: 'border-emerald-500/35',
    iconBox: 'border-emerald-500/30 bg-emerald-950/40 text-emerald-400',
  },
  gemini: {
    icon: Sparkles,
    border: 'border-cyan-500/35',
    iconBox: 'border-cyan-500/30 bg-cyan-950/40 text-cyan-400',
  },
  aider: {
    icon: GitBranch,
    border: 'border-violet-500/35',
    iconBox: 'border-violet-500/30 bg-violet-950/40 text-violet-400',
  },
  ollama: {
    icon: Box,
    border: 'border-cyan-500/35',
    iconBox: 'border-cyan-500/30 bg-cyan-950/40 text-cyan-400',
  },
  copilot: {
    icon: GitBranch,
    border: 'border-violet-500/35',
    iconBox: 'border-violet-500/30 bg-violet-950/40 text-violet-400',
  },
  agy: {
    icon: Layers,
    border: 'border-violet-500/35',
    iconBox: 'border-violet-500/30 bg-violet-950/40 text-violet-400',
  },
  cline: {
    icon: Palette,
    border: 'border-cyan-500/35',
    iconBox: 'border-cyan-500/30 bg-cyan-950/40 text-cyan-400',
  },
  opencode: {
    icon: Cpu,
    border: 'border-emerald-500/35',
    iconBox: 'border-emerald-500/30 bg-emerald-950/40 text-emerald-400',
  },
}

const ACCENT_STYLE = {
  cyan: {
    border: 'border-cyan-500/35',
    iconBox: 'border-cyan-500/30 bg-cyan-950/40 text-cyan-400',
  },
  violet: {
    border: 'border-violet-500/35',
    iconBox: 'border-violet-500/30 bg-violet-950/40 text-violet-400',
  },
  emerald: {
    border: 'border-emerald-500/35',
    iconBox: 'border-emerald-500/30 bg-emerald-950/40 text-emerald-400',
  },
  amber: {
    border: 'border-amber-500/35',
    iconBox: 'border-amber-500/30 bg-amber-950/40 text-amber-400',
  },
  rose: {
    border: 'border-rose-500/35',
    iconBox: 'border-rose-500/30 bg-rose-950/40 text-rose-400',
  },
}

function formatPlatformLabel(platform) {
  if (platform === 'win32') return 'Windows'
  if (platform === 'darwin') return 'macOS'
  return 'Linux'
}

const FILE_EVENT_STYLE = {
  created: { label: 'NEW', cls: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' },
  modified: { label: 'MOD', cls: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300' },
  deleted: { label: 'DEL', cls: 'border-rose-500/30 bg-rose-500/10 text-rose-300' },
}

const gridVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
}

function SectionProgressList({ taskStats }) {
  const sections = [
    { label: 'Part 1 · Cline (UI & Motion)', stats: taskStats.part1, barClass: 'from-cyan-500 to-sky-400' },
    { label: 'Part 2 · OpenCode (Logic & Bridge)', stats: taskStats.part2, barClass: 'from-emerald-500 to-teal-400' },
    { label: 'Custom Tasks', stats: taskStats.custom, barClass: 'from-violet-500 to-fuchsia-400' },
  ].filter((item) => item.stats && item.stats.total > 0)

  if (sections.length === 0) return null

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {sections.map(({ label, stats, barClass }) => (
        <div
          key={label}
          className="rounded-xl border border-white/10 bg-slate-950/50 px-3.5 py-2.5 backdrop-blur-md"
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-medium text-slate-300">{label}</span>
            <span className="font-mono text-cyan-300">
              {stats.completed}/{stats.total} ({stats.percent}%)
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${stats.percent}%` }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className={`h-full rounded-full bg-gradient-to-r ${barClass}`}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function AgentMonitorList({
  processes,
  selectedAssignee,
  onSelectAssignee,
  onRemoveAgent,
  compact = false,
}) {
  return (
    <div className={`flex flex-col gap-2.5 ${compact ? 'max-h-[380px] overflow-y-auto pr-1' : ''}`}>
      {processes.map((agent) => {
        const fallbackVisual = ACCENT_STYLE[agent.accent] || ACCENT_STYLE.cyan
        const visual = AGENT_VISUALS[agent.id] || { icon: Terminal, ...fallbackVisual }
        const Icon = visual.icon
        const isSelected = selectedAssignee === agent.name
        return (
          <div
            key={agent.id}
            role="button"
            tabIndex={0}
            onClick={() => onSelectAssignee?.(isSelected ? 'all' : agent.name)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectAssignee?.(isSelected ? 'all' : agent.name)
              }
            }}
            className={`w-full cursor-pointer rounded-xl border p-3 text-left backdrop-blur-md transition ${
              isSelected
                ? 'border-cyan-400/60 bg-cyan-950/30 shadow-[0_0_16px_rgba(56,189,248,0.18)]'
                : `${agent.running ? visual.border : 'border-white/10'} bg-slate-950/50 hover:border-white/25`
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${visual.iconBox}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold text-white">{agent.name}</span>
                    {agent.custom && (
                      <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[9px] uppercase text-cyan-300">
                        Custom
                      </span>
                    )}
                    {agent.count > 0 && (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                        {agent.count} proc
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[11px] text-slate-400">{agent.role}</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <StatusBadge
                  status={agent.running ? 'online' : 'pending'}
                  label={agent.running ? 'ONLINE' : 'STANDBY'}
                  size="sm"
                  pulsing={agent.running}
                />
                {agent.custom && onRemoveAgent && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onRemoveAgent(agent.id)
                    }}
                    aria-label={`Remove ${agent.name}`}
                    title={`Remove ${agent.name}`}
                    className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/10 bg-slate-900/60 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-2 font-mono text-[10px] text-slate-400">
              {agent.running ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded border border-cyan-500/25 bg-cyan-500/10 px-1.5 py-0.5 text-cyan-300">
                    RAM: {agent.ramMb || 0} MB
                  </span>
                  <span className="rounded border border-violet-500/25 bg-violet-500/10 px-1.5 py-0.5 text-violet-300">
                    CPU: {agent.cpuPercent ?? 0}%
                  </span>
                </div>
              ) : (
                <span className="truncate">{agent.ownerPath}</span>
              )}

              {agent.processes?.length > 0 && (
                <span className="text-emerald-300">
                  PID: {agent.processes.map((p) => p.pid).slice(0, 3).join(', ')}
                </span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function AgentWatcherFormBody({ onClose, onSubmit, isSubmitting, bridgeStatus }) {
  const [name, setName] = useState('')
  const [keyword, setKeyword] = useState('')
  const [role, setRole] = useState('')
  const [accent, setAccent] = useState('cyan')
  const [validationError, setValidationError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const cleanKeyword = keyword.trim().toLowerCase()
    if (!cleanKeyword || !/^[a-z0-9][a-z0-9 _.-]{0,39}$/i.test(cleanKeyword)) {
      setValidationError('Enter a valid process or CLI keyword (e.g. cursor, windsurf, goose).')
      return
    }

    const ok = await onSubmit?.({
      name: name.trim() || cleanKeyword,
      keyword: cleanKeyword,
      role: role.trim(),
      accent,
    })
    if (ok) {
      onClose?.()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="rounded-xl border border-cyan-500/20 bg-cyan-950/20 px-3.5 py-2.5 text-xs text-cyan-200">
        {bridgeStatus === 'live'
          ? 'The Bridge Server will watch matching OS processes in real time across Windows, macOS, and Linux.'
          : 'Offline Mode: watcher will be saved locally. Run `npm run dev` to enable live OS scanning.'}
      </div>

      <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-300">
        <span>Process / CLI Keyword *</span>
        <input
          type="text"
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value)
            if (validationError) setValidationError('')
          }}
          placeholder="e.g. cursor, windsurf, goose, qwen"
          className="glass-input rounded-xl px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500"
          autoFocus
        />
        {validationError && <span className="text-xs text-rose-400">{validationError}</span>}
      </label>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-300">
          <span>Display Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Cursor CLI"
            className="glass-input rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-300">
          <span>Accent Color</span>
          <select
            value={accent}
            onChange={(e) => setAccent(e.target.value)}
            className="glass-input rounded-xl px-3 py-2 text-xs text-white"
          >
            <option value="cyan" className="bg-slate-900">Cyber Cyan</option>
            <option value="emerald" className="bg-slate-900">Matrix Emerald</option>
            <option value="violet" className="bg-slate-900">Electric Violet</option>
            <option value="amber" className="bg-slate-900">Neon Amber</option>
            <option value="rose" className="bg-slate-900">Laser Rose</option>
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-300">
        <span>Role / Description (Optional)</span>
        <input
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="e.g. Local AI Coding Assistant"
          className="glass-input rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500"
        />
      </label>

      <div className="mt-2 flex items-center justify-end gap-3 border-t border-white/10 pt-4">
        <NeonButton variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </NeonButton>
        <NeonButton type="submit" variant="cyan" size="sm" icon={Plus} disabled={isSubmitting}>
          {isSubmitting ? 'Adding...' : 'Add AI Watcher'}
        </NeonButton>
      </div>
    </form>
  )
}

function FileActivityStream({ files, emptyLabel = 'No recent file activity recorded.' }) {
  if (!files || files.length === 0) {
    return (
      <div className="rounded-xl border border-white/10 bg-slate-950/40 px-4 py-6 text-center text-xs text-slate-400">
        {emptyLabel}
      </div>
    )
  }

  return (
    <div className="flex max-h-72 flex-col gap-2 overflow-y-auto pr-1">
      <AnimatePresence initial={false}>
        {files.slice(0, 12).map((item) => {
          const badge = FILE_EVENT_STYLE[item.eventType] || FILE_EVENT_STYLE.modified
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/50 px-3 py-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className={`shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[10px] ${badge.cls}`}>
                  {badge.label}
                </span>
                <span className="truncate font-mono text-slate-200" title={item.path}>
                  {item.path}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2 font-mono text-[10px] text-slate-400">
                <span>{formatFileSize(item.sizeBytes)}</span>
                <span className="text-slate-500">{formatClockTime(item.timestamp)}</span>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

export default function App() {
  const {
    projectRoot,
    tasks,
    taskStats,
    taskLastModified,
    processes,
    processMeta,
    files,
    trackedFileCount,
    system,
    notifications,
    toasts,
    dismissToast,
    bridgeStatus,
    isLoading,
    isMutating,
    isScanning,
    error,
    createTask,
    toggleTask,
    updateTask,
    deleteTask,
    scanProcesses,
    addCustomAgent,
    removeCustomAgent,
    retryConnection,
  } = useMonitorData()

  const [activeTab, setActiveTab] = useState('overview')
  const [searchValue, setSearchValue] = useState('')
  const [filterOpen, setFilterOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')
  const [assigneeFilter, setAssigneeFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')

  const [formModalOpen, setFormModalOpen] = useState(false)
  const [agentModalOpen, setAgentModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [selectedTask, setSelectedTask] = useState(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const filteredTasks = useMemo(
    () =>
      filterTasks(tasks, {
        search: searchValue,
        status: statusFilter,
        assignee: assigneeFilter,
        priority: priorityFilter,
      }),
    [assigneeFilter, priorityFilter, searchValue, statusFilter, tasks],
  )

  const activeAgentCount = useMemo(
    () => processes.filter((item) => item.running).length,
    [processes],
  )

  const hasActiveFilters =
    Boolean(searchValue.trim()) ||
    statusFilter !== 'all' ||
    assigneeFilter !== 'all' ||
    priorityFilter !== 'all'

  const resetFilters = () => {
    setSearchValue('')
    setStatusFilter('all')
    setAssigneeFilter('all')
    setPriorityFilter('all')
  }

  const handleOpenCreateModal = () => {
    setEditingTask(null)
    setFormModalOpen(true)
  }

  const handleOpenEditModal = (task) => {
    setSelectedTask(null)
    setEditingTask(task)
    setFormModalOpen(true)
  }

  const handleFormSubmit = async (payload) => {
    if (editingTask) {
      return updateTask(editingTask.id, payload)
    }
    return createTask(payload)
  }

  const bridgeBadgeProps =
    bridgeStatus === 'live'
      ? { status: 'online', label: 'Bridge Online', pulsing: true }
      : bridgeStatus === 'offline'
        ? { status: 'error', label: 'Offline Mode', pulsing: false }
        : { status: 'pending', label: 'Connecting...', pulsing: true }

  const showOverviewOrMetrics = activeTab === 'overview' || activeTab === 'metrics'
  const showOverviewOrTeam = activeTab === 'overview' || activeTab === 'team'
  const showOverviewOrTasks = activeTab === 'overview' || activeTab === 'tasks'

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-hidden bg-slate-950">
        <div className="cyber-grid-bg pointer-events-none fixed inset-0" />
        <div className="ambient-glow-cyan pointer-events-none fixed -top-48 -left-48 h-96 w-96 rounded-full blur-3xl" />
        <div className="ambient-glow-violet pointer-events-none fixed -right-32 -bottom-64 h-96 w-96 rounded-full blur-3xl" />
        <div className="ambient-glow-emerald pointer-events-none fixed top-1/3 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full opacity-60 blur-3xl" />

        <GlassNavbar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onNewTaskClick={handleOpenCreateModal}
          onOpenNotifications={() => setDrawerOpen(true)}
          systemStatus={bridgeStatus}
          notificationCount={notifications.length}
        />

        <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-10">
          <motion.section
            key={activeTab}
            initial="hidden"
            animate="visible"
            variants={gridVariants}
            className="grid grid-cols-12 gap-5"
          >
            {activeTab === 'overview' && (
              <BentoCard
                colSpan="col-span-12 lg:col-span-8"
                glowColor="cyan"
                title="CyberBento AI Monitor"
                subtitle={`Universal AI CLI Telemetry (${formatPlatformLabel(processMeta.platform)}), File Stream & TASK.md Sync`}
                icon={Terminal}
                badge={<StatusBadge {...bridgeBadgeProps} size="sm" />}
                headerAction={
                  <div className="flex items-center gap-2">
                    <NeonButton
                      variant="glass"
                      size="sm"
                      icon={Radar}
                      onClick={scanProcesses}
                      disabled={isScanning}
                    >
                      {isScanning ? 'Scanning...' : 'Scan AI'}
                    </NeonButton>
                    <NeonButton
                      variant="cyan"
                      size="sm"
                      icon={Plus}
                      onClick={handleOpenCreateModal}
                      className="sm:hidden"
                    >
                      New
                    </NeonButton>
                  </div>
                }
              >
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                    <StatTile
                      title="TASK.md Progress"
                      value={`${taskStats.percent}%`}
                      trend={taskStats.completed > 0 ? 'up' : 'flat'}
                      trendLabel={`${taskStats.completed}/${taskStats.total} completed`}
                      glowColor="cyan"
                      icon={CheckCircle2}
                    />
                    <StatTile
                      title="AI Agents"
                      value={`${activeAgentCount}/${processes.length}`}
                      trend={activeAgentCount > 0 ? 'up' : 'flat'}
                      trendLabel={activeAgentCount > 0 ? 'Active now' : 'Standby mode'}
                      glowColor="violet"
                      icon={Users}
                    />
                    <StatTile
                      title="Tracked Files"
                      value={trackedFileCount}
                      unit="files"
                      trend="flat"
                      trendLabel={`${files.length} recent events`}
                      glowColor="emerald"
                      icon={FileCode2}
                    />
                    <StatTile
                      title="System RAM"
                      value={`${system.memUsedPercent}%`}
                      trend={system.memUsedPercent > 85 ? 'down' : 'flat'}
                      trendLabel={`${system.freeMemMb} MB free`}
                      glowColor="amber"
                      icon={HardDrive}
                    />
                  </div>

                  <SectionProgressList taskStats={taskStats} />
                </div>
              </BentoCard>
            )}

            {showOverviewOrTeam && (
              <BentoCard
                colSpan={activeTab === 'team' ? 'col-span-12 lg:col-span-7' : 'col-span-12 lg:col-span-4'}
                glowColor="violet"
                title="AI CLI Agents"
                subtitle={
                  processMeta.lastScannedAt
                    ? `${activeAgentCount} Online · Scanned ${formatRelativeTime(processMeta.lastScannedAt)} (${formatPlatformLabel(processMeta.platform)})`
                    : `${processes.length} AI CLI tools watched · Online prioritized`
                }
                icon={Users}
                headerAction={
                  <div className="flex items-center gap-1.5">
                    <NeonButton
                      variant="glass"
                      size="sm"
                      icon={Plus}
                      onClick={() => setAgentModalOpen(true)}
                      ariaLabel="Add custom AI watcher"
                    >
                      Add AI
                    </NeonButton>
                    <NeonButton
                      variant="glass"
                      size="sm"
                      icon={RefreshCw}
                      onClick={scanProcesses}
                      disabled={isScanning}
                      ariaLabel="Rescan processes"
                    />
                  </div>
                }
              >
                <AgentMonitorList
                  processes={processes}
                  selectedAssignee={assigneeFilter}
                  compact={activeTab === 'overview'}
                  onRemoveAgent={removeCustomAgent}
                  onSelectAssignee={(next) => {
                    setAssigneeFilter(next)
                    if (activeTab === 'team' && next !== 'all') {
                      setActiveTab('tasks')
                    }
                  }}
                />
                {processMeta.scanError && (
                  <p className="mt-3 text-xs text-amber-300">Process scan warning: {processMeta.scanError}</p>
                )}
              </BentoCard>
            )}

            {showOverviewOrMetrics && (
              <>
                <BentoCard
                  colSpan="col-span-12 lg:col-span-7"
                  glowColor="emerald"
                  title="Live File Activity"
                  subtitle="Real-time workspace file changes & TASK.md watcher"
                  icon={FolderGit2}
                  badge={
                    <StatusBadge
                      status={bridgeStatus === 'live' ? 'active' : 'pending'}
                      label={`${trackedFileCount} files`}
                      size="sm"
                      pulsing={bridgeStatus === 'live'}
                    />
                  }
                >
                  <FileActivityStream files={files} />
                </BentoCard>

                <BentoCard
                  colSpan="col-span-12 lg:col-span-5"
                  glowColor="amber"
                  title="System Telemetry"
                  subtitle={`${system.hostname} · ${system.platform} (${system.arch})`}
                  icon={Server}
                  headerAction={
                    <NeonButton variant="glass" size="sm" icon={Bell} onClick={() => setDrawerOpen(true)}>
                      Logs ({notifications.length})
                    </NeonButton>
                  }
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3">
                      <div className="font-mono text-[10px] uppercase text-slate-400">CPU / Node</div>
                      <div className="mt-1 text-sm font-semibold text-white">
                        {system.cpuCount || '—'} cores · {system.nodeVersion}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3">
                      <div className="font-mono text-[10px] uppercase text-slate-400">Bridge Uptime</div>
                      <div className="mt-1 text-sm font-semibold text-cyan-300">
                        {formatUptime(system.uptimeSeconds)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3">
                      <div className="font-mono text-[10px] uppercase text-slate-400">Memory Usage</div>
                      <div className="mt-1 text-sm font-semibold text-white">
                        {system.totalMemMb > 0
                          ? `${system.totalMemMb - system.freeMemMb} / ${system.totalMemMb} MB`
                          : '—'}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3">
                      <div className="font-mono text-[10px] uppercase text-slate-400">TASK.md Synced</div>
                      <div className="mt-1 text-sm font-semibold text-emerald-300">
                        {formatRelativeTime(taskLastModified)}
                      </div>
                    </div>
                  </div>
                </BentoCard>
              </>
            )}

            {activeTab === 'team' && (
              <BentoCard
                colSpan="col-span-12 lg:col-span-5"
                glowColor="cyan"
                title="Universal AI CLI Detection"
                subtitle="Auto-detects 9+ AI CLIs + custom process watchers"
                icon={Activity}
                headerAction={
                  <NeonButton variant="cyan" size="sm" icon={Plus} onClick={() => setAgentModalOpen(true)}>
                    Add Custom AI
                  </NeonButton>
                }
              >
                <div className="flex flex-col gap-4">
                  <SectionProgressList taskStats={taskStats} />
                  <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4 text-xs leading-relaxed text-slate-300">
                    Built-in auto-detection covers <span className="font-mono text-amber-300">claude</span>,{' '}
                    <span className="font-mono text-emerald-300">codex</span>,{' '}
                    <span className="font-mono text-cyan-300">gemini</span>,{' '}
                    <span className="font-mono text-violet-300">aider</span>,{' '}
                    <span className="font-mono text-cyan-300">ollama</span>,{' '}
                    <span className="font-mono text-violet-300">gh copilot</span>,{' '}
                    <span className="font-mono text-violet-300">agy</span>,{' '}
                    <span className="font-mono text-cyan-300">cline</span>, and{' '}
                    <span className="font-mono text-emerald-300">opencode</span> across Windows, macOS, and Linux.
                    Online agents automatically float to the top with live RAM &amp; CPU telemetry.
                  </div>
                </div>
              </BentoCard>
            )}

            {showOverviewOrTasks && (
              <>
                <div className="col-span-12">
                  <SearchFilterBar
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    onClear={() => setSearchValue('')}
                    onSubmit={(e) => e.preventDefault()}
                    onFilterToggle={() => setFilterOpen((prev) => !prev)}
                    filterOpen={filterOpen}
                    placeholder="Search tasks by title, description, @Cline, @OpenCode..."
                    filterPanel={
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="w-20 font-mono text-[11px] uppercase text-slate-400">Status:</span>
                          {STATUS_FILTERS.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setStatusFilter(item.id)}
                              className={`rounded-full border px-3 py-1 text-xs transition ${
                                statusFilter === item.id
                                  ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-300'
                                  : 'border-white/10 bg-slate-900/60 text-slate-300 hover:border-cyan-500/30'
                              }`}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="w-20 font-mono text-[11px] uppercase text-slate-400">Assignee:</span>
                          {ASSIGNEE_FILTERS.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setAssigneeFilter(item.id)}
                              className={`rounded-full border px-3 py-1 text-xs transition ${
                                assigneeFilter === item.id
                                  ? 'border-violet-400/60 bg-violet-500/15 text-violet-300'
                                  : 'border-white/10 bg-slate-900/60 text-slate-300 hover:border-violet-500/30'
                              }`}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="w-20 font-mono text-[11px] uppercase text-slate-400">Priority:</span>
                            {PRIORITY_FILTERS.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setPriorityFilter(item.id)}
                                className={`rounded-full border px-3 py-1 text-xs transition ${
                                  priorityFilter === item.id
                                    ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300'
                                    : 'border-white/10 bg-slate-900/60 text-slate-300 hover:border-emerald-500/30'
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>

                          {hasActiveFilters && (
                            <NeonButton variant="ghost" size="sm" icon={RotateCcw} onClick={resetFilters}>
                              Reset Filters
                            </NeonButton>
                          )}
                        </div>
                      </div>
                    }
                  />
                </div>

                <BentoCard
                  colSpan="col-span-12"
                  glowColor="cyan"
                  interactive={false}
                  title="Task Board (TASK.md Sync)"
                  subtitle={`Showing ${filteredTasks.length}/${tasks.length} tasks · Toggle checkboxes to sync bidirectionally with TASK.md`}
                  icon={Sparkles}
                  headerAction={
                    <div className="flex items-center gap-2">
                      {hasActiveFilters && (
                        <NeonButton variant="ghost" size="sm" icon={RotateCcw} onClick={resetFilters}>
                          Clear Filters
                        </NeonButton>
                      )}
                      <NeonButton variant="cyan" size="sm" icon={Plus} onClick={handleOpenCreateModal}>
                        New Task
                      </NeonButton>
                    </div>
                  }
                >
                  {isLoading ? (
                    <GlassShimmer rows={5} />
                  ) : error ? (
                    <ErrorState
                      title="Unable to Load Monitor Data"
                      message={error}
                      onRetry={retryConnection}
                    />
                  ) : filteredTasks.length === 0 ? (
                    <EmptyState
                      title={hasActiveFilters ? 'No Matching Tasks Found' : 'No Tasks Yet'}
                      message={
                        hasActiveFilters
                          ? 'Try adjusting your search query or resetting active filters.'
                          : 'Click "New Task" to write your first item to TASK.md.'
                      }
                      actionText={hasActiveFilters ? 'Reset Filters' : 'Create Task'}
                      onAction={hasActiveFilters ? resetFilters : handleOpenCreateModal}
                    />
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <AnimatePresence mode="popLayout">
                        {filteredTasks.map((task) => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            onSelect={setSelectedTask}
                            onToggle={toggleTask}
                            onEdit={handleOpenEditModal}
                            onDelete={deleteTask}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </BentoCard>
              </>
            )}

            <div className="col-span-12">
              <footer className="rounded-2xl border border-white/10 bg-slate-900/40 px-6 py-4 text-center text-xs text-slate-500 backdrop-blur-md">
                CYBERBENTO AI MONITOR // TEAM OS — Antigravity (Architecture) · Cline (UI & Motion) · OpenCode (Logic & Bridge)
              </footer>
            </div>
          </motion.section>
        </main>

        <TaskFormModal
          isOpen={formModalOpen}
          onClose={() => {
            setFormModalOpen(false)
            setEditingTask(null)
          }}
          onSubmit={handleFormSubmit}
          initialTask={editingTask}
          isSubmitting={isMutating}
          bridgeStatus={bridgeStatus}
        />

        <GlassModal
          isOpen={agentModalOpen}
          onClose={() => setAgentModalOpen(false)}
          title="Add Custom AI CLI Watcher"
          size="md"
        >
          <AgentWatcherFormBody
            key={`agent-modal-${agentModalOpen}`}
            onClose={() => setAgentModalOpen(false)}
            onSubmit={addCustomAgent}
            isSubmitting={isMutating}
            bridgeStatus={bridgeStatus}
          />
        </GlassModal>

        <GlassModal
          isOpen={Boolean(selectedTask)}
          onClose={() => setSelectedTask(null)}
          title={selectedTask?.title || 'Task Details'}
          size="md"
          footer={
            selectedTask && (
              <>
                <NeonButton
                  variant="ghost"
                  size="sm"
                  icon={Trash2}
                  onClick={() => {
                    const id = selectedTask.id
                    setSelectedTask(null)
                    deleteTask(id)
                  }}
                >
                  Delete
                </NeonButton>
                <NeonButton
                  variant="glass"
                  size="sm"
                  icon={Edit}
                  onClick={() => handleOpenEditModal(selectedTask)}
                >
                  Edit
                </NeonButton>
                <NeonButton
                  variant={selectedTask.completed ? 'amber' : 'emerald'}
                  size="sm"
                  icon={CheckCircle2}
                  onClick={() => {
                    const id = selectedTask.id
                    setSelectedTask(null)
                    toggleTask(id)
                  }}
                >
                  {selectedTask.completed ? 'Reopen' : 'Complete'}
                </NeonButton>
              </>
            )
          }
        >
          {selectedTask && (
            <div className="flex flex-col gap-4 text-sm text-slate-300">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  status={selectedTask.completed ? 'completed' : selectedTask.status}
                  size="sm"
                  pulsing={!selectedTask.completed}
                />
                <span className="rounded-full border border-white/10 bg-slate-900/70 px-2.5 py-0.5 font-mono text-xs text-cyan-300">
                  @{formatAssigneeLabel(selectedTask.assignee)}
                </span>
                <span className="rounded-full border border-white/10 bg-slate-900/70 px-2.5 py-0.5 font-mono text-xs text-slate-300">
                  Priority: {formatPriorityLabel(selectedTask.priority)}
                </span>
              </div>

              <p className="leading-relaxed text-slate-200">{selectedTask.description}</p>

              <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3 font-mono text-xs text-slate-400">
                <div>Section: {selectedTask.sectionTitle || 'TASK.md'}</div>
                <div className="mt-1">Source: {selectedTask.source || 'TASK.md'} ({selectedTask.createdAt})</div>
              </div>
            </div>
          )}
        </GlassModal>

        <Drawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title="Bridge Logs & Diagnostics"
          side="right"
          footer={
            <div className="flex items-center justify-between gap-2">
              <NeonButton variant="glass" size="sm" icon={RefreshCw} onClick={retryConnection}>
                Resync
              </NeonButton>
              <NeonButton variant="cyan" size="sm" onClick={() => setDrawerOpen(false)}>
                Close
              </NeonButton>
            </div>
          }
        >
          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-medium text-white">Bridge Server</span>
                <StatusBadge {...bridgeBadgeProps} size="sm" />
              </div>
              <p className="mt-2 font-mono text-[11px] text-slate-400">Root: {projectRoot}</p>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Recent Events ({notifications.length})
              </h3>
              {notifications.length === 0 ? (
                <p className="text-xs text-slate-400">No events logged from Bridge server yet.</p>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-white/10 bg-slate-950/50 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{item.title}</span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {formatClockTime(item.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-400">{item.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </Drawer>

        <ToastStack toasts={toasts} onClose={dismissToast} position="bottom-right" />
      </div>
    </MotionConfig>
  )
}
