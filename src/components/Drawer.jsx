import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

/**
 * Drawer - Drawer kính mờ trượt từ cạnh với AnimatePresence
 */
export default function Drawer({
  isOpen = false,
  onClose,
  title,
  children,
  side = 'right',
  footer,
}) {
  const insetFrom = side === 'left' ? 'left-0 rounded-r-2xl' : 'right-0 rounded-l-2xl'

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title || 'Drawer'}
            initial={{ x: side === 'left' ? '-100%' : '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: side === 'left' ? '-100%' : '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className={`absolute top-0 ${insetFrom} flex h-full w-96 max-w-full flex-col border border-white/10 bg-slate-900/80 p-6 backdrop-blur-xl shadow-2xl`}
          >
            <header className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-lg font-semibold text-white">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-slate-900/60 text-slate-300 transition hover:border-rose-500/40 hover:text-rose-300"
              >
                <X className="h-4 w-4" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto py-5">{children}</div>
            {footer && <footer className="border-t border-white/10 pt-4">{footer}</footer>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
