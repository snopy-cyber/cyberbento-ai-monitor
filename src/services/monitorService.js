const STORAGE_KEY = 'cyberbento_ai_monitor_fallback_tasks_v1'
const AGENTS_STORAGE_KEY = 'cyberbento_ai_monitor_custom_agents_v1'

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok || data.ok === false) {
    throw new Error(data.error || `Request failed (${response.status})`)
  }
  return data
}

export function fetchMonitorSnapshot() {
  return requestJson('/api/state', { method: 'GET' })
}

export function createTaskApi(payload) {
  return requestJson('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateTaskApi(taskId, updates) {
  return requestJson(`/api/tasks/${encodeURIComponent(taskId)}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
}

export function deleteTaskApi(taskId) {
  return requestJson(`/api/tasks/${encodeURIComponent(taskId)}`, {
    method: 'DELETE',
  })
}

export function scanProcessesApi() {
  return requestJson('/api/processes/scan', {
    method: 'POST',
    body: JSON.stringify({}),
  })
}

export function createAgentApi(payload) {
  return requestJson('/api/agents', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function deleteAgentApi(agentId) {
  return requestJson(`/api/agents/${encodeURIComponent(agentId)}`, {
    method: 'DELETE',
  })
}

export function subscribeMonitorStream({ onState, onFileEvent, onOpen, onError }) {
  if (typeof EventSource === 'undefined') {
    return () => {}
  }

  const eventSource = new EventSource('/api/stream')

  eventSource.onopen = () => {
    onOpen?.()
  }

  eventSource.addEventListener('state', (event) => {
    try {
      const payload = JSON.parse(event.data)
      onState?.(payload)
    } catch {
      // Ignore malformed SSE frames
    }
  })

  eventSource.addEventListener('file_event', (event) => {
    try {
      const payload = JSON.parse(event.data)
      onFileEvent?.(payload)
    } catch {
      // Ignore malformed SSE frames
    }
  })

  eventSource.onerror = () => {
    onError?.()
  }

  return () => {
    eventSource.close()
  }
}

export function loadLocalFallbackTasks(defaultTasks) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultTasks
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultTasks
  } catch {
    return defaultTasks
  }
}

export function saveLocalFallbackTasks(tasks) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalCustomAgents() {
  try {
    const raw = window.localStorage.getItem(AGENTS_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveLocalCustomAgents(agents) {
  try {
    window.localStorage.setItem(AGENTS_STORAGE_KEY, JSON.stringify(agents))
  } catch {
    // Ignore storage quota errors
  }
}
