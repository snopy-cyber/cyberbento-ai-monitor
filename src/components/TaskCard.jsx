import React from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import { CalendarClock, Edit, Trash2, CheckCircle2, User } from 'lucide-react'
import StatusBadge from './StatusBadge'
import { formatAssigneeLabel, formatPriorityLabel, normalizeText } from '../utils/taskUtils'

/**
 * TaskCard - Thẻ nhiệm vụ kính mờ phát sáng + Spotlight theo chuột + Nghiêng 3D nhẹ
 */
export default function TaskCard({
  task,
  onSelect,
  onDelete,
  onEdit,
  onToggle,
}) {
  const { id, title, description, status, priority, completed, assignee, createdAt } = task
  const prefersReducedMotion = useReducedMotion()

  const mouseX = useMotionValue(-200)
  const mouseY = useMotionValue(-200)
  const normX = useMotionValue(0)
  const normY = useMotionValue(0)

  const spotX = useSpring(mouseX, { stiffness: 360, damping: 32 })
  const spotY = useSpring(mouseY, { stiffness: 360, damping: 32 })
  const rotateX = useSpring(useTransform(normY, [-0.5, 0.5], [4, -4]), {
    stiffness: 280,
    damping: 26,
  })
  const rotateY = useSpring(useTransform(normX, [-0.5, 0.5], [-4, 4]), {
    stiffness: 280,
    damping: 26,
  })

  const spotlightColor = completed
    ? 'rgba(16, 185, 129, 0.14)'
    : 'rgba(56, 189, 248, 0.16)'
  const spotlightBg = useMotionTemplate`radial-gradient(240px circle at ${spotX}px ${spotY}px, ${spotlightColor}, transparent 75%)`

  const handleMouseMove = (e) => {
    if (prefersReducedMotion) return
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    mouseX.set(x)
    mouseY.set(y)
    normX.set(x / rect.width - 0.5)
    normY.set(y / rect.height - 0.5)
  }

  const handleMouseLeave = () => {
    normX.set(0)
    normY.set(0)
  }

  const handleDelete = (e) => {
    e.stopPropagation()
    onDelete?.(id)
  }

  const handleEdit = (e) => {
    e.stopPropagation()
    onEdit?.(task)
  }

  const handleToggle = (e) => {
    e.stopPropagation()
    onToggle?.(id)
  }

  const normalizedPriority = normalizeText(priority)
  const priorityTone =
    normalizedPriority === 'cao' || normalizedPriority === 'high'
      ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
      : normalizedPriority === 'thap' || normalizedPriority === 'low'
        ? 'border-slate-700 bg-slate-800/40 text-slate-400'
        : 'border-amber-500/30 bg-amber-500/10 text-amber-300'

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.96, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: -8 }}
      onClick={() => onSelect?.(task)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      style={
        prefersReducedMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 900,
              transformStyle: 'preserve-3d',
            }
      }
      className={`group relative flex flex-col justify-between gap-3 overflow-hidden rounded-2xl border bg-slate-900/50 p-5 backdrop-blur-xl transition-colors duration-300 cursor-pointer select-none ${
        completed
          ? 'border-emerald-500/25 hover:border-emerald-400/45 hover:shadow-[0_0_25px_-5px_rgba(16,185,129,0.2)]'
          : 'border-white/10 hover:border-cyan-500/40 hover:shadow-[0_0_25px_-5px_rgba(56,189,248,0.22)]'
      }`}
    >
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: spotlightBg }}
        />
      )}

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3
            className={`text-sm font-semibold line-clamp-1 transition-colors ${
              completed
                ? 'text-emerald-200/80 line-through decoration-emerald-400/50'
                : 'text-white group-hover:text-cyan-200'
            }`}
          >
            {title}
          </h3>
          <p className="mt-1 text-xs text-slate-400 line-clamp-2">{description}</p>
        </div>
        <StatusBadge status={completed ? 'completed' : status} size="sm" pulsing={!completed} />
      </div>

      <div className="relative z-10 flex flex-wrap items-center gap-2 text-[11px] text-slate-400 font-mono">
        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-slate-950/60 px-2 py-0.5 text-slate-300">
          <User className="h-3 w-3 text-cyan-400" />
          {formatAssigneeLabel(assignee)}
        </span>
        <span className="inline-flex items-center gap-1 text-slate-500">
          <CalendarClock className="h-3 w-3" />
          {createdAt || 'TASK.md'}
        </span>
        <span className={`ml-auto rounded-full border px-2 py-0.5 uppercase tracking-wider text-[10px] ${priorityTone}`}>
          {formatPriorityLabel(priority)}
        </span>
      </div>

      <div className="relative z-10 flex items-center justify-end gap-1.5 border-t border-white/5 pt-3 opacity-80 transition-opacity group-hover:opacity-100">
        {onToggle && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={handleToggle}
            aria-label={completed ? 'Reopen task' : 'Mark as completed'}
            title={completed ? 'Reopen task' : 'Mark as completed'}
            className={`flex h-7 w-7 items-center justify-center rounded-lg border transition ${
              completed
                ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                : 'border-white/10 bg-slate-800/60 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-400'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
          </motion.button>
        )}
        {onEdit && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={handleEdit}
            aria-label="Edit task"
            title="Edit task"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-slate-800/60 text-slate-300 hover:border-cyan-500/40 hover:text-cyan-400"
          >
            <Edit className="h-3.5 w-3.5" />
          </motion.button>
        )}
        {onDelete && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={handleDelete}
            aria-label="Delete task"
            title="Delete from TASK.md"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-slate-800/60 text-slate-300 hover:border-rose-500/40 hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </motion.button>
        )}
      </div>
    </motion.article>
  )
}
