import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

/**
 * GlassModal - Modal kính mờ với hiệu ứng đóng/mở AnimatePresence
 * @param {boolean} isOpen - Trạng thái hiển thị
 * @param {Function} onClose - Callback đóng modal
 * @param {string} title - Tiêu đề modal
 * @param {string} size - Kích thước ('sm' | 'md' | 'lg' | 'full')
 * @param {React.ReactNode} children - Nội dung chính
 * @param {React.ReactNode} footer - Chân modal (nút hành động)
 */
export default function GlassModal({
  isOpen = false,
  onClose,
  title,
  size = 'md',
  children,
  footer,
}) {
  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-2xl',
    full: 'max-w-4xl w-full',
  }[size] || 'max-w-md'

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={title || 'Modal'}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
              className={`glass-panel-glow relative w-full ${sizeClasses} rounded-2xl border border-white/10 p-6 shadow-2xl`}
              onClick={(e) => e.stopPropagation()}
            >
              <header className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                <h2 className="text-lg font-semibold text-white">{title}</h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-slate-900/60 text-slate-300 transition hover:border-rose-500/40 hover:text-rose-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </header>

              <div className="max-h-[70vh] overflow-y-auto py-5">{children}</div>

              {footer && <footer className="flex justify-end gap-3 border-t border-white/10 pt-4">{footer}</footer>}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
