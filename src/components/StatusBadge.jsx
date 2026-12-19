import React from 'react'

const STATUS_CONFIG = {
  active: {
    label: 'Active',
    dotClass: 'bg-cyan-400',
    pingClass: 'bg-cyan-400',
    containerClass: 'text-cyan-300 bg-cyan-950/40 border-cyan-500/30 shadow-[0_0_12px_rgba(56,189,248,0.2)]',
  },
  in_progress: {
    label: 'In Progress',
    dotClass: 'bg-sky-400',
    pingClass: 'bg-sky-400',
    containerClass: 'text-sky-300 bg-sky-950/40 border-sky-500/30 shadow-[0_0_12px_rgba(56,189,248,0.2)]',
  },
  completed: {
    label: 'Completed',
    dotClass: 'bg-emerald-400',
    pingClass: 'bg-emerald-400',
    containerClass: 'text-emerald-300 bg-emerald-950/40 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
  },
  online: {
    label: 'Online',
    dotClass: 'bg-emerald-400',
    pingClass: 'bg-emerald-400',
    containerClass: 'text-emerald-300 bg-emerald-950/40 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
  },
  pending: {
    label: 'Pending',
    dotClass: 'bg-amber-400',
    pingClass: 'bg-amber-400',
    containerClass: 'text-amber-300 bg-amber-950/40 border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
  },
  review: {
    label: 'In Review',
    dotClass: 'bg-violet-400',
    pingClass: 'bg-violet-400',
    containerClass: 'text-violet-300 bg-violet-950/40 border-violet-500/30 shadow-[0_0_12px_rgba(168,85,247,0.2)]',
  },
  blocked: {
    label: 'Blocked',
    dotClass: 'bg-rose-400',
    pingClass: 'bg-rose-400',
    containerClass: 'text-rose-300 bg-rose-950/40 border-rose-500/30 shadow-[0_0_12px_rgba(244,63,94,0.2)]',
  },
  error: {
    label: 'System Error',
    dotClass: 'bg-rose-400',
    pingClass: 'bg-rose-400',
    containerClass: 'text-rose-300 bg-rose-950/40 border-rose-500/30 shadow-[0_0_12px_rgba(244,63,94,0.2)]',
  },
}

/**
 * StatusBadge - Component hiển thị nhãn trạng thái phong cách Cyber Neon
 * @param {string} status - Loại trạng thái ('active' | 'in_progress' | 'completed' | 'pending' | 'review' | 'blocked' | 'error')
 * @param {string} label - Ghi đè chữ hiển thị (nếu có)
 * @param {string} size - Kích thước ('sm' | 'md')
 * @param {boolean} pulsing - Bật/tắt hiệu ứng radar ping
 * @param {string} className - Class CSS tùy biến bổ sung
 */
export default function StatusBadge({
  status = 'active',
  label,
  size = 'md',
  pulsing = true,
  className = '',
}) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.active
  const text = label || config.label

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[11px] gap-1.5',
    md: 'px-2.5 py-1 text-xs gap-2',
  }[size] || 'px-2.5 py-1 text-xs gap-2'

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium font-mono backdrop-blur-md transition-all duration-300 ${config.containerClass} ${sizeClasses} ${className}`}
    >
      <span className="relative flex h-2 w-2">
        {pulsing && (
          <span
            className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${config.pingClass}`}
          />
        )}
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${config.dotClass}`}
        />
      </span>
      <span className="tracking-wide select-none">{text}</span>
    </span>
  )
}
