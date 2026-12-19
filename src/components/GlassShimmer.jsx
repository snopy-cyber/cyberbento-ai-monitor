import React from 'react'

/**
 * GlassShimmer - Skeleton kính mờ với hiệu ứng shimmer neon
 * @param {number} rows - Số hàng skeleton
 * @param {string} className - Class tùy biến container
 * @param {string} height - Chiều cao mỗi hàng
 */
export default function GlassShimmer({ rows = 4, className = '', height = 'h-3' }) {
  return (
    <div className={`flex flex-col gap-3 ${className}`} aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="animate-shimmer rounded-lg bg-slate-900/60 backdrop-blur-sm border border-white/5" style={{ height: i === 0 ? '28px' : undefined }}>
          <div className={`w-full animate-pulse rounded-lg bg-slate-800/40 ${height}`} />
        </div>
      ))}
    </div>
  )
}
