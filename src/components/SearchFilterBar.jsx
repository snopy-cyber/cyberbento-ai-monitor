import React from 'react'
import { motion } from 'framer-motion'
import { Search, X, Filter } from 'lucide-react'

/**
 * SearchFilterBar - Thanh tìm kiếm & bộ lọc dạng glass pill
 * @param {string} value - Giá trị input tìm kiếm
 * @param {Function} onChange - Callback khi thay đổi text (e) => void
 * @param {Function} onSubmit - Callback submit form
 * @param {Function} onClear - Callback xóa text
 * @param {Function} onFilterToggle - Callback toggle panel bộ lọc
 * @param {boolean} filterOpen - Trạng thái panel bộ lọc
 * @param {React.ReactNode} filterPanel - Nội dung panel bộ lọc (danh mục/status)
 * @param {string} placeholder - Placeholder input
 * @param {string} className - Class CSS tùy biến
 */
export default function SearchFilterBar({
  value = '',
  onChange,
  onSubmit,
  onClear,
  onFilterToggle,
  filterOpen = false,
  filterPanel,
  placeholder = 'Search tasks...',
  className = '',
}) {
  const handleChange = (e) => {
    onChange?.(e)
  }

  const handleClear = () => {
    onClear?.()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit?.(e)
  }

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        <div className="relative flex flex-1 items-center rounded-full border border-white/10 bg-slate-900/60 px-4 py-2.5 backdrop-blur-xl transition-all focus-within:border-cyan-500/40 focus-within:shadow-[0_0_16px_rgba(56,189,248,0.18)]">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="text"
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            aria-label={placeholder}
            className="ml-3 w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 outline-none font-mono"
          />
          {value && (
            <motion.button
              type="button"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              onClick={handleClear}
              aria-label="Clear search"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
            >
              <X className="h-3 w-3" />
            </motion.button>
          )}
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={onFilterToggle}
          aria-label={filterOpen ? 'Close filters' : 'Open filters'}
          className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition backdrop-blur-xl ${
            filterOpen
              ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
              : 'border-white/10 bg-slate-900/60 text-slate-300 hover:border-slate-600'
          }`}
        >
          <Filter className="h-4 w-4" />
          <span className="hidden sm:inline">Filters</span>
        </motion.button>
      </form>

      {filterPanel && filterOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 backdrop-blur-xl"
        >
          {filterPanel}
        </motion.div>
      )}
    </div>
  )
}
