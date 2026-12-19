import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

/**
 * StatTile - Ô chỉ số thống kê trực quan (Bento Grid)
 * @param {string} title - Tên chỉ số
 * @param {string|number} value - Giá trị chính
 * @param {string} unit - Đơn vị kèm theo
 * @param {string} trend - 'up' | 'down' | 'flat'
 * @param {string} trendLabel - Chữ xu hướng
 * @param {string} glowColor - Màu glow chủ đạo
 * @param {React.ComponentType} icon - Biểu tượng Lucide
 */
export default function StatTile({
  title,
  value,
  unit,
  trend = 'flat',
  trendLabel,
  glowColor = 'cyan',
  icon: Icon,
}) {
  const glowMap = {
    cyan: 'text-cyan-400 border-cyan-500/30 bg-cyan-950/40 shadow-[0_0_15px_rgba(56,189,248,0.25)]',
    violet: 'text-violet-400 border-violet-500/30 bg-violet-950/40 shadow-[0_0_15px_rgba(168,85,247,0.25)]',
    emerald: 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40 shadow-[0_0_15px_rgba(16,185,129,0.25)]',
    amber: 'text-amber-400 border-amber-500/30 bg-amber-950/40 shadow-[0_0_15px_rgba(245,158,11,0.25)]',
    rose: 'text-rose-400 border-rose-500/30 bg-rose-950/40 shadow-[0_0_15px_rgba(244,63,94,0.25)]',
  }

  const trendIcon = {
    up: TrendingUp,
    down: TrendingDown,
    flat: Minus,
  }[trend]

  const trendColor = {
    up: 'text-emerald-400',
    down: 'text-rose-400',
    flat: 'text-slate-400',
  }[trend]

  const TrendIcon = trendIcon

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-slate-900/40 p-4 backdrop-blur-md">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-slate-400 font-mono uppercase">
          {title}
        </span>
        {Icon && (
          <div className={`flex h-8 w-8 items-center justify-center rounded-lg border ${glowMap[glowColor] || glowMap.cyan}`}>
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      <div className="flex items-baseline gap-2">
        <motion.span
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-2xl font-bold tracking-tight text-white"
        >
          {value}
        </motion.span>
        {unit && <span className="text-xs text-slate-400">{unit}</span>}
      </div>
      <div className={`flex items-center gap-1.5 text-xs font-medium ${trendColor}`}>
        {TrendIcon && <TrendIcon className="h-3.5 w-3.5" />}
        <span>{trendLabel || 'Steady'}</span>
      </div>
    </div>
  )
}
