import React from 'react'
import { motion } from 'framer-motion'
import { Inbox } from 'lucide-react'
import NeonButton from './NeonButton'

/**
 * EmptyState - Trạng thái danh sách trống
 * @param {string} title - Tiêu đề
 * @param {string} message - Mô tả
 * @param {React.ComponentType} icon - Biểu tượng Lucide
 * @param {string} actionText - Chữ nút hành động
 * @param {Function} onAction - Callback nút hành động
 * @param {boolean} centered - Canh giữa
 */
export default function EmptyState({
  title = 'No Data Available',
  message = 'This list is currently empty.',
  icon: Icon = Inbox,
  actionText,
  onAction,
  centered = true,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-slate-900/40 px-6 py-10 backdrop-blur-md text-center ${
        centered ? 'justify-center' : ''
      }`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/60 text-slate-400">
        <Icon className="h-7 w-7" />
      </div>
      <div>
        <h3 className="text-base font-semibold text-white">{title}</h3>
        <p className="mt-1 text-sm text-slate-400">{message}</p>
      </div>
      {actionText && onAction && (
        <NeonButton variant="cyan" size="sm" onClick={onAction}>
          {actionText}
        </NeonButton>
      )}
    </motion.div>
  )
}
