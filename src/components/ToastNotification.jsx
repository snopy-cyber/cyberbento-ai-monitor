import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, AlertTriangle, Info, XCircle, X } from 'lucide-react'

const TYPE_CONFIG = {
  success: {
    icon: CheckCircle,
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-950/50',
    text: 'text-emerald-300',
    shadow: 'shadow-[0_0_20px_rgba(16,185,129,0.25)]',
  },
  error: {
    icon: XCircle,
    border: 'border-rose-500/40',
    bg: 'bg-rose-950/50',
    text: 'text-rose-300',
    shadow: 'shadow-[0_0_20px_rgba(244,63,94,0.25)]',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-amber-500/40',
    bg: 'bg-amber-950/50',
    text: 'text-amber-300',
    shadow: 'shadow-[0_0_20px_rgba(245,158,11,0.25)]',
  },
  info: {
    icon: Info,
    border: 'border-cyan-500/40',
    bg: 'bg-cyan-950/50',
    text: 'text-cyan-300',
    shadow: 'shadow-[0_0_20px_rgba(56,189,248,0.25)]',
  },
}

/**
 * ToastNotification - Thông báo toast kính mờ với AnimatePresence
 * @param {object} toast - { id, type: 'success'|'error'|'warning'|'info', title, message }
 * @param {Function} onClose - Callback đóng toast (id) => void
 */
export default function ToastNotification({ toast, onClose }) {
  const { type = 'info', title, message } = toast || {}
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.info
  const Icon = config.icon

  return (
    <motion.div
      initial={{ opacity: 0, x: 40, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className={`relative flex w-80 max-w-full gap-3 rounded-xl border ${config.border} ${config.bg} ${config.shadow} p-4 backdrop-blur-xl`}
      role="alert"
      aria-live="polite"
    >
      <div className={`shrink-0 ${config.text}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1 pr-6">
        {title && <h4 className={`text-sm font-semibold ${config.text}`}>{title}</h4>}
        {message && <p className="mt-0.5 text-xs text-slate-300">{message}</p>}
      </div>
      <button
        type="button"
        onClick={() => onClose?.(toast.id)}
        aria-label="Close notification"
        className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:text-white"
      >
        <X className="h-3 w-3" />
      </button>
    </motion.div>
  )
}

/**
 * ToastStack - Container stack toast (OpenCode chỉ cần render list)
 * @param {Array} toasts - Danh sách toast [{id, type, title, message}]
 * @param {Function} onClose - Callback đóng toast (id) => void
 * @param {string} position - 'bottom-right' | 'top-right'
 */
export function ToastStack({ toasts = [], onClose, position = 'bottom-right' }) {
  const positions = {
    'bottom-right': 'bottom-4 right-4',
    'top-right': 'top-4 right-4',
  }

  return (
    <div aria-live="polite" className={`fixed z-50 flex flex-col gap-3 ${positions[position]}`}>
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastNotification key={toast.id} toast={toast} onClose={onClose} />
        ))}
      </AnimatePresence>
    </div>
  )
}
