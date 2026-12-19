import React, { useState } from 'react'
import { Plus, Save } from 'lucide-react'
import GlassModal from './GlassModal'
import NeonButton from './NeonButton'

function buildInitialForm(initialTask) {
  if (!initialTask) {
    return {
      title: '',
      description: '',
      assignee: 'OpenCode',
      priority: 'cao',
      status: 'pending',
    }
  }

  return {
    title: initialTask.title || '',
    description:
      initialTask.description?.includes('• Phụ trách:') ||
      initialTask.description?.includes('• Assignee:')
        ? ''
        : initialTask.description || '',
    assignee: initialTask.assignee || 'Chung',
    priority: initialTask.priority || 'trung bình',
    status: initialTask.completed ? 'completed' : initialTask.status || 'pending',
  }
}

function TaskFormBody({
  initialTask,
  onClose,
  onSubmit,
  isSubmitting,
  bridgeStatus,
}) {
  const [form, setForm] = useState(() => buildInitialForm(initialTask))
  const [validationError, setValidationError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const cleanTitle = form.title.trim()
    if (!cleanTitle) {
      setValidationError('Please enter a task title.')
      return
    }

    const ok = await onSubmit?.({
      ...form,
      title: cleanTitle,
      description: form.description.trim(),
    })
    if (ok) {
      onClose?.()
    }
  }

  const isEditing = Boolean(initialTask)

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="rounded-xl border border-cyan-500/20 bg-cyan-950/20 px-3.5 py-2.5 text-xs text-cyan-200">
          {bridgeStatus === 'live'
            ? 'Bridge Connected: changes will be written directly to TASK.md in your workspace.'
            : 'Bridge Offline: task will be saved locally in LocalStorage (run `npm run dev` to sync with TASK.md).'}
        </div>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-300">
          <span>Task Title *</span>
          <input
            type="text"
            value={form.title}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, title: e.target.value }))
              if (validationError) setValidationError('')
            }}
            placeholder="e.g. Optimize Spotlight shader for BentoCard"
            className="glass-input rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
            autoFocus
          />
          {validationError && <span className="text-xs text-rose-400">{validationError}</span>}
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-300">
          <span>Description</span>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Technical notes, target files, or acceptance criteria..."
            className="glass-input rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 resize-none"
          />
        </label>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-300">
            <span>Assignee</span>
            <select
              value={form.assignee}
              onChange={(e) => setForm((prev) => ({ ...prev, assignee: e.target.value }))}
              className="glass-input rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="Cline" className="bg-slate-900">Cline (UI)</option>
              <option value="OpenCode" className="bg-slate-900">OpenCode (Logic)</option>
              <option value="Antigravity" className="bg-slate-900">Antigravity</option>
              <option value="Chung" className="bg-slate-900">General</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-300">
            <span>Priority</span>
            <select
              value={form.priority}
              onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
              className="glass-input rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="cao" className="bg-slate-900">High</option>
              <option value="trung bình" className="bg-slate-900">Medium</option>
              <option value="thấp" className="bg-slate-900">Low</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-300">
            <span>Status</span>
            <select
              value={form.status}
              onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
              className="glass-input rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="pending" className="bg-slate-900">Pending</option>
              <option value="in_progress" className="bg-slate-900">In Progress</option>
              <option value="active" className="bg-slate-900">Active</option>
              <option value="completed" className="bg-slate-900">Completed</option>
            </select>
          </label>
        </div>

        <div className="mt-2 flex items-center justify-end gap-3 border-t border-white/10 pt-4">
          <NeonButton variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </NeonButton>
          <NeonButton
            type="submit"
            variant="cyan"
            size="sm"
            icon={isEditing ? Save : Plus}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Write to TASK.md'}
          </NeonButton>
        </div>
      </form>
  )
}

export default function TaskFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialTask = null,
  isSubmitting = false,
  bridgeStatus = 'live',
}) {
  const isEditing = Boolean(initialTask)

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Task in TASK.md' : 'Create New Task (Sync to TASK.md)'}
      size="md"
    >
      <TaskFormBody
        key={`${isOpen}-${initialTask?.id || 'create'}`}
        initialTask={initialTask}
        onClose={onClose}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        bridgeStatus={bridgeStatus}
      />
    </GlassModal>
  )
}
