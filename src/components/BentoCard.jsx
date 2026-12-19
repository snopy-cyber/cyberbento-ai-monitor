import React from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'

const GLOW_CONFIG = {
  cyan: {
    borderHover: 'hover:border-cyan-500/40',
    radialBg: 'from-cyan-500/10 via-transparent to-transparent',
    accentGlow: 'group-hover:shadow-[0_0_30px_-5px_rgba(56,189,248,0.25)]',
    iconBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    spotlight: 'rgba(56, 189, 248, 0.16)',
    borderSpotlight: 'rgba(56, 189, 248, 0.35)',
  },
  violet: {
    borderHover: 'hover:border-violet-500/40',
    radialBg: 'from-violet-500/10 via-transparent to-transparent',
    accentGlow: 'group-hover:shadow-[0_0_30px_-5px_rgba(168,85,247,0.25)]',
    iconBg: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
    spotlight: 'rgba(168, 85, 247, 0.16)',
    borderSpotlight: 'rgba(168, 85, 247, 0.35)',
  },
  emerald: {
    borderHover: 'hover:border-emerald-500/40',
    radialBg: 'from-emerald-500/10 via-transparent to-transparent',
    accentGlow: 'group-hover:shadow-[0_0_30px_-5px_rgba(16,185,129,0.25)]',
    iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    spotlight: 'rgba(16, 185, 129, 0.16)',
    borderSpotlight: 'rgba(16, 185, 129, 0.35)',
  },
  amber: {
    borderHover: 'hover:border-amber-500/40',
    radialBg: 'from-amber-500/10 via-transparent to-transparent',
    accentGlow: 'group-hover:shadow-[0_0_30px_-5px_rgba(245,158,11,0.25)]',
    iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    spotlight: 'rgba(245, 158, 11, 0.16)',
    borderSpotlight: 'rgba(245, 158, 11, 0.35)',
  },
  rose: {
    borderHover: 'hover:border-rose-500/40',
    radialBg: 'from-rose-500/10 via-transparent to-transparent',
    accentGlow: 'group-hover:shadow-[0_0_30px_-5px_rgba(244,63,94,0.25)]',
    iconBg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    spotlight: 'rgba(244, 63, 94, 0.16)',
    borderSpotlight: 'rgba(244, 63, 94, 0.35)',
  },
  none: {
    borderHover: 'hover:border-slate-700',
    radialBg: 'from-white/[0.03] via-transparent to-transparent',
    accentGlow: '',
    iconBg: 'bg-slate-800 text-slate-300 border-slate-700',
    spotlight: 'rgba(255, 255, 255, 0.08)',
    borderSpotlight: 'rgba(255, 255, 255, 0.18)',
  },
}

/**
 * BentoCard - Khối giao diện Bento Grid kính mờ phát sáng + Spotlight theo chuột + Nghiêng 3D nhẹ
 */
export default function BentoCard({
  children,
  colSpan = 'col-span-12 md:col-span-6 lg:col-span-4',
  rowSpan = '',
  glowColor = 'cyan',
  title,
  subtitle,
  icon: Icon,
  badge,
  headerAction,
  footer,
  interactive = true,
  tilt3D = true,
  onClick,
  className = '',
  ...props
}) {
  const glow = GLOW_CONFIG[glowColor] || GLOW_CONFIG.cyan
  const prefersReducedMotion = useReducedMotion()

  const mouseX = useMotionValue(-300)
  const mouseY = useMotionValue(-300)
  const normX = useMotionValue(0)
  const normY = useMotionValue(0)

  const spotX = useSpring(mouseX, { stiffness: 360, damping: 32 })
  const spotY = useSpring(mouseY, { stiffness: 360, damping: 32 })

  const rotateX = useSpring(useTransform(normY, [-0.5, 0.5], [3.5, -3.5]), {
    stiffness: 260,
    damping: 24,
  })
  const rotateY = useSpring(useTransform(normX, [-0.5, 0.5], [-3.5, 3.5]), {
    stiffness: 260,
    damping: 24,
  })

  const spotlightBackground = useMotionTemplate`radial-gradient(360px circle at ${spotX}px ${spotY}px, ${glow.spotlight}, transparent 75%)`
  const borderGlowBackground = useMotionTemplate`radial-gradient(240px circle at ${spotX}px ${spotY}px, ${glow.borderSpotlight}, transparent 70%)`

  const handleMouseMove = (event) => {
    if (!interactive || prefersReducedMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    mouseX.set(x)
    mouseY.set(y)
    normX.set(x / rect.width - 0.5)
    normY.set(y / rect.height - 0.5)
  }

  const handleMouseLeave = () => {
    normX.set(0)
    normY.set(0)
  }

  const enableTilt = interactive && tilt3D && !prefersReducedMotion

  return (
    <motion.article
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
      }}
      whileHover={interactive && !prefersReducedMotion ? { y: -3, transition: { duration: 0.25 } } : undefined}
      style={
        enableTilt
          ? {
              rotateX,
              rotateY,
              transformPerspective: 1000,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl md:rounded-3xl border border-white/10 bg-slate-900/45 p-5 md:p-6 backdrop-blur-xl shadow-xl transition-colors duration-300 ${glow.borderHover} ${glow.accentGlow} ${colSpan} ${rowSpan} ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
      {...props}
    >
      {/* Dynamic cursor spotlight following mouse */}
      {interactive && !prefersReducedMotion && (
        <>
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: spotlightBackground }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl md:rounded-3xl p-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: borderGlowBackground,
              WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
            }}
          />
        </>
      )}

      {/* Background subtle radial ambient light on hover */}
      <div
        className={`pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-br ${glow.radialBg} opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100`}
      />

      {/* Card Header */}
      {(title || Icon || badge || headerAction) && (
        <header className="relative z-10 mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {Icon && (
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border backdrop-blur-md transition-transform duration-300 group-hover:scale-105 ${glow.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            )}
            <div>
              {title && (
                <h3 className="text-base font-semibold tracking-tight text-white transition-colors duration-200 group-hover:text-slate-100 md:text-lg">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-slate-400 md:text-sm line-clamp-1">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {badge && <div>{badge}</div>}
            {headerAction && <div>{headerAction}</div>}
          </div>
        </header>
      )}

      {/* Card Content Body */}
      <div className="relative z-10 flex-1">{children}</div>

      {/* Card Footer */}
      {footer && (
        <footer className="relative z-10 mt-5 border-t border-white/5 pt-4">
          {footer}
        </footer>
      )}
    </motion.article>
  )
}
