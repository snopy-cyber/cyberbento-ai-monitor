import React from 'react'
import { motion } from 'framer-motion'

const VARIANTS = {
  cyan: {
    base: 'bg-gradient-to-r from-cyan-500 to-sky-500 text-slate-950 font-semibold border-transparent shadow-[0_0_20px_-3px_rgba(56,189,248,0.5)] hover:shadow-[0_0_25px_0_rgba(56,189,248,0.7)] hover:from-cyan-400 hover:to-sky-400',
  },
  violet: {
    base: 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-semibold border-transparent shadow-[0_0_20px_-3px_rgba(168,85,247,0.5)] hover:shadow-[0_0_25px_0_rgba(168,85,247,0.7)] hover:from-violet-500 hover:to-fuchsia-500',
  },
  emerald: {
    base: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-semibold border-transparent shadow-[0_0_20px_-3px_rgba(16,185,129,0.5)] hover:shadow-[0_0_25px_0_rgba(16,185,129,0.7)] hover:from-emerald-400 hover:to-teal-400',
  },
  amber: {
    base: 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-semibold border-transparent shadow-[0_0_20px_-3px_rgba(245,158,11,0.5)] hover:shadow-[0_0_25px_0_rgba(245,158,11,0.7)] hover:from-amber-400 hover:to-orange-400',
  },
  rose: {
    base: 'bg-gradient-to-r from-rose-500 to-red-500 text-white font-semibold border-transparent shadow-[0_0_20px_-3px_rgba(244,63,94,0.5)] hover:shadow-[0_0_25px_0_rgba(244,63,94,0.7)] hover:from-rose-400 hover:to-red-400',
  },
  glass: {
    base: 'bg-slate-900/60 backdrop-blur-xl text-slate-100 border border-white/10 hover:border-cyan-500/40 hover:bg-slate-800/80 hover:text-cyan-300 shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(56,189,248,0.2)]',
  },
  ghost: {
    base: 'bg-transparent text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent hover:border-white/10',
  },
}

const SIZES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-lg',
  md: 'px-4 py-2 text-sm gap-2 rounded-xl',
  lg: 'px-6 py-3 text-base gap-2.5 rounded-2xl',
}

/**
 * NeonButton - Nút bấm tương tác phong cách Cyber Tech với phản hồi phát sáng
 * @param {string} variant - 'cyan' | 'violet' | 'emerald' | 'amber' | 'rose' | 'glass' | 'ghost'
 * @param {string} size - 'sm' | 'md' | 'lg'
 * @param {React.ComponentType} icon - Biểu tượng từ Lucide Icons
 * @param {'left' | 'right'} iconPosition - Vị trí của biểu tượng
 * @param {boolean} disabled - Trạng thái vô hiệu hóa
 * @param {Function} onClick - Hàm xử lý sự kiện click
 * @param {string} className - Class CSS tùy biến bổ sung
 * @param {string} ariaLabel - Hỗ trợ trợ năng màn hình
 * @param {'button' | 'submit' | 'reset'} type - Loại nút HTML
 * @param {boolean} fullWidth - Độ rộng toàn phần 100%
 */
export default function NeonButton({
  children,
  variant = 'cyan',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  disabled = false,
  onClick,
  className = '',
  ariaLabel,
  type = 'button',
  fullWidth = false,
  ...props
}) {
  const variantStyles = VARIANTS[variant]?.base || VARIANTS.cyan.base
  const sizeStyles = SIZES[size] || SIZES.md

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel || (typeof children === 'string' ? children : undefined)}
      whileHover={disabled ? undefined : { scale: 1.02, y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={`relative inline-flex items-center justify-center font-medium tracking-wide transition-colors duration-200 select-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none ${variantStyles} ${sizeStyles} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {Icon && iconPosition === 'left' && (
        <Icon className={size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'} />
      )}
      {children && <span>{children}</span>}
      {Icon && iconPosition === 'right' && (
        <Icon className={size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'} />
      )}
    </motion.button>
  )
}
