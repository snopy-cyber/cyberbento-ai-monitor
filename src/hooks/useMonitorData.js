import { useCallback, useEffect, useRef, useState } from 'react'
import {
  createAgentApi,
  createTaskApi,
  deleteAgentApi,
  deleteTaskApi,
  fetchMonitorSnapshot,
  loadLocalCustomAgents,
  loadLocalFallbackTasks,
  saveLocalCustomAgents,
  saveLocalFallbackTasks,
  scanProcessesApi,
  subscribeMonitorStream,
  updateTaskApi,
} from '../services/monitorService'
import {
  computeTaskStats,
  DEFAULT_FALLBACK_AGENTS,
  DEFAULT_FALLBACK_TASKS,
  sortAgentsOnlineFirst,
} from '../utils/taskUtils'

const MAX_TOASTS = 4

export function useMonitorData() {
  const [tasks, setTasks] = useState([])
  const [taskStats, setTaskStats] = useState(() => computeTaskStats([]))
  const [taskLastModified, setTaskLastModified] = useState(null)
  const [processes, setProcesses] = useState(DEFAULT_FALLBACK_AGENTS)
  const [processMeta, setProcessMeta] = useState({ lastScannedAt: null, platform: 'win32', scanError: null })
  const [files, setFiles] = useState([])
  const [trackedFileCount, setTrackedFileCount] = useState(0)
  const [system, setSystem] = useState({
    platform: 'win32',
    hostname: 'localhost',
    arch: 'x64',
    cpuCount: 0,
    totalMemMb: 0,
    freeMemMb: 0,
    memUsedPercent: 0,
    uptimeSeconds: 0,
    nodeVersion: '—',
  })
  const [notifications, setNotifications] = useState([])
  const [toasts, setToasts] = useState([])
  const [bridgeStatus, setBridgeStatus] = useState('connecting')
  const [isLoading, setIsLoading] = useState(true)
  const [isMutating, setIsMutating] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState(null)
  const [projectRoot, setProjectRoot] = useState('./cyberbento-ai-monitor')

  const seenServerNotificationIds = useRef(new Set())
  const toastTimers = useRef(new Map())

  const dismissToast = useCallback((id) => {
    const timer = toastTimers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      toastTimers.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const pushToast = useCallback(
    ({ type = 'info', title, message, duration = 4200 }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      setToasts((prev) => [{ id, type, title, message }, ...prev].slice(0, MAX_TOASTS))
      const timer = setTimeout(() => {
        dismissToast(id)
      }, duration)
      toastTimers.current.set(id, timer)
      return id
    },
    [dismissToast],
  )

  const applySnapshot = useCallback((snapshot) => {
    if (!snapshot) return
    if (snapshot.projectRoot) setProjectRoot(snapshot.projectRoot)
    if (Array.isArray(snapshot.tasks)) setTasks(snapshot.tasks)
    if (snapshot.taskStats) setTaskStats(snapshot.taskStats)
    if (snapshot.taskLastModified) setTaskLastModified(snapshot.taskLastModified)
    if (Array.isArray(snapshot.processes)) setProcesses(sortAgentsOnlineFirst(snapshot.processes))
    if (snapshot.processMeta) setProcessMeta(snapshot.processMeta)
    if (Array.isArray(snapshot.files)) setFiles(snapshot.files)
    if (typeof snapshot.trackedFileCount === 'number') setTrackedFileCount(snapshot.trackedFileCount)
    if (snapshot.system) setSystem(snapshot.system)
    if (Array.isArray(snapshot.notifications)) {
      setNotifications(snapshot.notifications)
      for (const item of snapshot.notifications.slice(0, 3).reverse()) {
        if (!seenServerNotificationIds.current.has(item.id)) {
          seenServerNotificationIds.current.add(item.id)
        }
      }
    }
    setBridgeStatus('live')
    setError(null)
    setIsLoading(false)
  }, [])

  const activateOfflineFallback = useCallback(() => {
    const localTasks = loadLocalFallbackTasks(DEFAULT_FALLBACK_TASKS)
    const customAgents = loadLocalCustomAgents()
    setTasks(localTasks)
    setTaskStats(computeTaskStats(localTasks))
    setProcesses(sortAgentsOnlineFirst([...DEFAULT_FALLBACK_AGENTS, ...customAgents]))
    setBridgeStatus('offline')
    setIsLoading(false)
  }, [])

  const fetchAndApplySnapshot = useCallback(async () => {
    try {
      const snapshot = await fetchMonitorSnapshot()
      if (Array.isArray(snapshot.notifications)) {
        for (const item of snapshot.notifications) {
          seenServerNotificationIds.current.add(item.id)
        }
      }
      applySnapshot(snapshot)
    } catch {
      activateOfflineFallback()
    }
  }, [activateOfflineFallback, applySnapshot])

  const retryConnection = useCallback(async () => {
    setIsLoading(true)
    await fetchAndApplySnapshot()
  }, [fetchAndApplySnapshot])

  useEffect(() => {
    let active = true
    fetchMonitorSnapshot()
      .then((snapshot) => {
        if (!active) return
        if (Array.isArray(snapshot.notifications)) {
          for (const item of snapshot.notifications) {
            seenServerNotificationIds.current.add(item.id)
          }
        }
        applySnapshot(snapshot)
      })
      .catch(() => {
        if (!active) return
        activateOfflineFallback()
      })

    const unsubscribe = subscribeMonitorStream({
      onOpen: () => {
        if (!active) return
        setBridgeStatus('live')
      },
      onState: (snapshot) => {
        if (!active) return
        applySnapshot(snapshot)
      },
      onError: () => {
        if (!active) return
        setBridgeStatus((prev) => (prev === 'live' ? 'connecting' : 'offline'))
      },
    })

    const activeTimers = toastTimers.current
    return () => {
      active = false
      unsubscribe()
      for (const timer of activeTimers.values()) {
        clearTimeout(timer)
      }
      activeTimers.clear()
    }
  }, [activateOfflineFallback, applySnapshot])

  const createTask = useCallback(
    async (payload) => {
      setIsMutating(true)
      try {
        if (bridgeStatus === 'live') {
          const res = await createTaskApi(payload)
          if (Array.isArray(res.tasks)) setTasks(res.tasks)
          if (res.taskStats) setTaskStats(res.taskStats)
          pushToast({
            type: 'success',
            title: 'Synced to TASK.md',
            message: `Added task "${payload.title}".`,
          })
          return true
        }

        const nextTask = {
          id: `local-${Date.now()}`,
          title: payload.title,
          description: payload.description || `Assignee: ${payload.assignee}`,
          completed: payload.status === 'completed',
          status: payload.status || 'pending',
          priority: payload.priority || 'trung bình',
          assignee: payload.assignee || 'Chung',
          section: payload.assignee === 'Cline' ? 'part1' : payload.assignee === 'OpenCode' ? 'part2' : 'custom',
          sectionTitle: 'Offline Tasks',
          createdAt: 'Local',
          source: 'Offline Preview',
        }
        setTasks((prev) => {
          const next = [nextTask, ...prev]
          saveLocalFallbackTasks(next)
          setTaskStats(computeTaskStats(next))
          return next
        })
        pushToast({
          type: 'warning',
          title: 'Saved Locally (Bridge Offline)',
          message: 'Run `npm run dev` to sync directly with TASK.md.',
        })
        return true
      } catch (err) {
        pushToast({
          type: 'error',
          title: 'Failed to create task',
          message: err.message,
        })
        return false
      } finally {
        setIsMutating(false)
      }
    },
    [bridgeStatus, pushToast],
  )

  const toggleTask = useCallback(
    async (taskId) => {
      const target = tasks.find((item) => item.id === taskId)
      if (!target) return

      const nextCompleted = !target.completed
      try {
        if (bridgeStatus === 'live') {
          const res = await updateTaskApi(taskId, { completed: nextCompleted })
          if (Array.isArray(res.tasks)) setTasks(res.tasks)
          if (res.taskStats) setTaskStats(res.taskStats)
          pushToast({
            type: nextCompleted ? 'success' : 'info',
            title: nextCompleted ? 'Task Completed' : 'Task Reopened',
            message: `${target.title} → ${nextCompleted ? '[x]' : '[ ]'} in TASK.md`,
          })
          return
        }

        setTasks((prev) => {
          const next = prev.map((item) =>
            item.id === taskId
              ? {
                  ...item,
                  completed: nextCompleted,
                  status: nextCompleted ? 'completed' : 'pending',
                }
              : item,
          )
          saveLocalFallbackTasks(next)
          setTaskStats(computeTaskStats(next))
          return next
        })
      } catch (err) {
        pushToast({
          type: 'error',
          title: 'Failed to update status',
          message: err.message,
        })
      }
    },
    [bridgeStatus, pushToast, tasks],
  )

  const updateTask = useCallback(
    async (taskId, updates) => {
      setIsMutating(true)
      try {
        if (bridgeStatus === 'live') {
          const res = await updateTaskApi(taskId, updates)
          if (Array.isArray(res.tasks)) setTasks(res.tasks)
          if (res.taskStats) setTaskStats(res.taskStats)
          pushToast({
            type: 'success',
            title: 'Updated TASK.md',
            message: `Saved changes for "${updates.title}".`,
          })
          return true
        }

        setTasks((prev) => {
          const next = prev.map((item) =>
            item.id === taskId
              ? {
                  ...item,
                  ...updates,
                  completed: updates.status === 'completed',
                }
              : item,
          )
          saveLocalFallbackTasks(next)
          setTaskStats(computeTaskStats(next))
          return next
        })
        return true
      } catch (err) {
        pushToast({
          type: 'error',
          title: 'Failed to edit task',
          message: err.message,
        })
        return false
      } finally {
        setIsMutating(false)
      }
    },
    [bridgeStatus, pushToast],
  )

  const deleteTask = useCallback(
    async (taskId) => {
      const target = tasks.find((item) => item.id === taskId)
      try {
        if (bridgeStatus === 'live') {
          const res = await deleteTaskApi(taskId)
          if (Array.isArray(res.tasks)) setTasks(res.tasks)
          if (res.taskStats) setTaskStats(res.taskStats)
          pushToast({
            type: 'warning',
            title: 'Removed from TASK.md',
            message: `Deleted "${target?.title || taskId}".`,
          })
          return
        }

        setTasks((prev) => {
          const next = prev.filter((item) => item.id !== taskId)
          saveLocalFallbackTasks(next)
          setTaskStats(computeTaskStats(next))
          return next
        })
      } catch (err) {
        pushToast({
          type: 'error',
          title: 'Failed to delete task',
          message: err.message,
        })
      }
    },
    [bridgeStatus, pushToast, tasks],
  )

  const scanProcesses = useCallback(async () => {
    setIsScanning(true)
    try {
      const res = await scanProcessesApi()
      if (Array.isArray(res.processes)) setProcesses(sortAgentsOnlineFirst(res.processes))
      if (res.processMeta) setProcessMeta(res.processMeta)
      if (res.system) setSystem(res.system)
      const list = res.processes || []
      const activeCount = list.filter((p) => p.running).length
      pushToast({
        type: 'info',
        title: 'AI Process Scan Complete',
        message: `Detected ${activeCount}/${list.length} active AI CLI tool(s).`,
      })
    } catch (err) {
      pushToast({
        type: 'error',
        title: 'Bridge Disconnected',
        message: err.message || 'Run `npm run dev` to start server.js.',
      })
    } finally {
      setIsScanning(false)
    }
  }, [pushToast])

  const addCustomAgent = useCallback(
    async ({ name, keyword, role, accent }) => {
      const cleanKeyword = String(keyword || '').trim().toLowerCase()
      const cleanName = String(name || cleanKeyword).trim()
      if (!cleanKeyword) return false

      setIsMutating(true)
      try {
        if (bridgeStatus === 'live') {
          const res = await createAgentApi({
            name: cleanName,
            keyword: cleanKeyword,
            role,
            accent,
          })
          if (Array.isArray(res.processes)) setProcesses(sortAgentsOnlineFirst(res.processes))
          pushToast({
            type: 'success',
            title: 'AI Watcher Added',
            message: `Now scanning "${cleanName}" (${cleanKeyword}).`,
          })
          return true
        }

        const nextAgent = {
          id: `custom-${Date.now()}`,
          name: cleanName,
          keyword: cleanKeyword,
          role: role?.trim() || `Custom AI CLI Watcher (${cleanKeyword})`,
          ownerPath: `Process / CLI: ${cleanKeyword}`,
          accent: accent || 'cyan',
          custom: true,
          running: false,
          status: 'standby',
          count: 0,
          ramMb: 0,
          cpuPercent: 0,
          processes: [],
        }
        const nextCustom = [...loadLocalCustomAgents(), nextAgent]
        saveLocalCustomAgents(nextCustom)
        setProcesses((prev) => sortAgentsOnlineFirst([...prev, nextAgent]))
        pushToast({
          type: 'warning',
          title: 'Saved Watcher Locally',
          message: 'Run `npm run dev` to scan live processes with this custom watcher.',
        })
        return true
      } catch (err) {
        pushToast({
          type: 'error',
          title: 'Failed to Add AI Watcher',
          message: err.message,
        })
        return false
      } finally {
        setIsMutating(false)
      }
    },
    [bridgeStatus, pushToast],
  )

  const removeCustomAgent = useCallback(
    async (agentId) => {
      const target = processes.find((item) => item.id === agentId)
      try {
        if (bridgeStatus === 'live') {
          const res = await deleteAgentApi(agentId)
          if (Array.isArray(res.processes)) setProcesses(sortAgentsOnlineFirst(res.processes))
          pushToast({
            type: 'warning',
            title: 'AI Watcher Removed',
            message: `Stopped watching "${target?.name || agentId}".`,
          })
          return
        }

        const nextCustom = loadLocalCustomAgents().filter((item) => item.id !== agentId)
        saveLocalCustomAgents(nextCustom)
        setProcesses((prev) => prev.filter((item) => item.id !== agentId))
      } catch (err) {
        pushToast({
          type: 'error',
          title: 'Failed to Remove AI Watcher',
          message: err.message,
        })
      }
    },
    [bridgeStatus, processes, pushToast],
  )

  return {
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
    pushToast,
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
  }
}
