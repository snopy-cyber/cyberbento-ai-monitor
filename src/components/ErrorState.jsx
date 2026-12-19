import React from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import NeonButton from './NeonButton'

/**
 * ErrorState - Trạng thái lỗi hệ thống
 * @param {string} title - Tiêu đề lỗi
 * @param {string} message - Chi tiết lỗi
 * @param {Function} onRetry - Callback thử lại
 * @param {string} retryText - Chữ nút thử lại
 */
export default function ErrorState({
  title = 'System Error',
  message = 'Unable to load workspace data. Please try again.',
  onRetry,
  retryText = 'Retry',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-4 rounded-2xl border border-rose-500/30 bg-rose-950/20 px-6 py-10 backdrop-blur-md text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-950/40 text-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.25)]">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <div>
        <h3 className="text-base font-semibold text-rose-300">{title}</h3>
        <p className="mt-1 text-sm text-slate-300">{message}</p>
      </div>
      {onRetry && (
        <NeonButton variant="rose" size="sm" icon={RefreshCw} onClick={onRetry}>
          {retryText}
        </NeonButton>
      )}
    </motion.div>
  )
}
