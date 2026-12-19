import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Cpu, Layers, Sparkles, Plus, Bell, Menu, X, Terminal, Activity } from 'lucide-react'
import NeonButton from './NeonButton'

const LINKS = [
  { id: 'overview', label: 'Overview', icon: Layers },
  { id: 'tasks', label: 'Tasks', icon: Terminal },
  { id: 'metrics', label: 'Metrics', icon: Activity },
  { id: 'team', label: 'AI Agents', icon: Sparkles },
]

export default function GlassNavbar({
  activeTab = 'overview',
  onTabChange,
  onNewTaskClick,
  onOpenNotifications,
  systemStatus = 'online',
  notificationCount = 3,
}) {
  const [open, setOpen] = useState(false)
  const handleNav = (id) => {
    onTabChange?.(id)
    setOpen(false)
  }

  return (
    <header className="sticky top-4 z-40 mx-auto w-full max-w-7xl px-4 sm:px-6">
      <nav className="glass-panel flex items-center justify-between rounded-2xl border border-white/10 px-4 py-3 shadow-2xl backdrop-blur-xl sm:px-6 md:rounded-full">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-950/40 text-cyan-400 shadow-[0_0_15px_rgba(56,189,248,0.3)]">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-white">
                CYBER<span className="text-cyan-400">BENTO</span>
              </span>
              <span className="hidden rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-300 md:inline-block">
                v1.0
              </span>
            </div>
            <p className="hidden text-[11px] text-slate-400 sm:block">Workspace // Team OS</p>
          </div>
        </div>

        <div className="hidden items-center gap-1 lg:flex">
          {LINKS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => handleNav(id)}
              className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition ${
                activeTab === id ? 'text-cyan-300' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
              {activeTab === id && (
                <motion.div
                  layoutId="activeNavIndicator"
                  className="absolute inset-0 rounded-full border border-cyan-500/30 bg-cyan-500/10 shadow-[0_0_12px_rgba(56,189,248,0.25)]"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-slate-900/60 px-3 py-1.5 backdrop-blur-md sm:flex">
            <span className="relative flex h-2 w-2">
              {systemStatus !== 'offline' && (
                <span
                  className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${
                    systemStatus === 'live' ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  systemStatus === 'live'
                    ? 'bg-emerald-400'
                    : systemStatus === 'offline'
                      ? 'bg-rose-400'
                      : 'bg-amber-400'
                }`}
              />
            </span>
            <span className="font-mono text-[11px] text-slate-300">
              {systemStatus === 'live'
                ? 'BRIDGE ONLINE'
                : systemStatus === 'offline'
                  ? 'LOCAL MODE'
                  : 'CONNECTING'}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-slate-900/60 text-slate-300 hover:border-cyan-500/30 hover:text-cyan-300 transition"
          >
            <Bell className="h-4 w-4" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-500 text-[10px] font-bold text-slate-950">
                {notificationCount}
              </span>
            )}
          </button>

          <NeonButton
            variant="cyan"
            size="sm"
            icon={Plus}
            onClick={onNewTaskClick}
            ariaLabel="New Task"
            className="hidden sm:inline-flex"
          >
            New Task
          </NeonButton>

          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-slate-900/60 text-slate-300 hover:bg-slate-800 lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass-panel-glow mt-2 flex flex-col gap-2 rounded-2xl p-4 lg:hidden"
          >
            {LINKS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleNav(id)}
                className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  activeTab === id ? 'border border-cyan-500/30 bg-cyan-500/10 text-cyan-300' : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            ))}
            <div className="mt-2 border-t border-white/10 pt-3">
              <NeonButton variant="cyan" size="md" icon={Plus} fullWidth onClick={() => { setOpen(false); onNewTaskClick?.() }}>
                New Task
              </NeonButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
