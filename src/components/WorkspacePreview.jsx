import React from 'react'
import { motion } from 'framer-motion'
import GlassNavbar from './GlassNavbar'
import BentoCard from './BentoCard'
import SearchFilterBar from './SearchFilterBar'
import StatTile from './StatTile'
import TaskCard from './TaskCard'
import StatusBadge from './StatusBadge'
import NeonButton from './NeonButton'
import GlassModal from './GlassModal'
import Drawer from './Drawer'
import { ToastStack } from './ToastNotification'
import GlassShimmer from './GlassShimmer'
import EmptyState from './EmptyState'
import { Rocket, Users, Server, Zap, Bell, Cpu, Activity, Layers, Palette, Sparkles } from 'lucide-react'

const MOCK_TASKS = [
  {
    id: 't-001',
    title: 'Thiết kế hệ thống Bento Grid',
    description: 'Xây dựng bố cục lưới bất đối xứng 12 cột với hiệu ứng kính mờ phát sáng.',
    status: 'completed',
    priority: 'cao',
    createdAt: '19/12',
  },
  {
    id: 't-002',
    title: 'Triển khai Glassmorphism Tokens',
    description: 'Định nghĩa lớp kính mờ, viền phát sáng và đổ bóng neon đồng bộ.',
    status: 'active',
    priority: 'trung bình',
    createdAt: '19/12',
  },
  {
    id: 't-003',
    title: 'Kết nối Framer Motion stagger',
    description: 'Hoàn thiện chuỗi animation xuất hiện cho các ô Bento với stagger con.',
    status: 'in_progress',
    priority: 'thấp',
    createdAt: '20/12',
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.25 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
}

export default function WorkspacePreview() {
  const [activeTab, setActiveTab] = React.useState('overview')
  const [searchValue, setSearchValue] = React.useState('')
  const [filterOpen, setFilterOpen] = React.useState(false)
  const [modalOpen, setModalOpen] = React.useState(false)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [toasts, setToasts] = React.useState([
    { id: 'toast-1', type: 'success', title: 'Hệ thống sẵn sàng', message: 'Bento Workspace đã khởi tạo thành công — 60 FPS.' },
  ])
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    const t = setTimeout(() => setIsLoading(false), 1800)
    return () => clearTimeout(t)
  }, [])

  const removeToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id))

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <div className="cyber-grid-bg fixed inset-0 pointer-events-none" />
      <div className="ambient-glow-cyan fixed -left-48 -top-48 h-96 w-96 rounded-full blur-3xl pointer-events-none" />
      <div className="ambient-glow-violet fixed -bottom-64 -right-32 h-96 w-96 rounded-full blur-3xl pointer-events-none" />
      <div className="ambient-glow-emerald fixed left-1/2 top-1/3 -translate-x-1/2 h-72 w-72 rounded-full blur-3xl opacity-60 pointer-events-none" />

      <GlassNavbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onNewTaskClick={() => setModalOpen(true)}
        onOpenNotifications={() => setDrawerOpen(true)}
        notificationCount={3}
      />

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12">
        <motion.section
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="grid grid-cols-12 gap-5"
        >
          <motion.div variants={itemVariants} className="col-span-12 lg:col-span-8">
            <BentoCard
              colSpan="col-span-12 lg:col-span-8"
              glowColor="cyan"
              title="Cyber Bento Workspace"
              subtitle="Hệ thống quản lý nhiệm vụ phong cách Cyber Tech / Dark Mode"
              icon={Rocket}
              badge={<StatusBadge status="active" size="sm" pulsing />}
              headerAction={
                <NeonButton variant="glass" size="sm" onClick={() => setDrawerOpen(true)}>
                  Chi tiết hệ thống
                </NeonButton>
              }
            >
              <div className="flex flex-col gap-4">
                <p className="text-sm leading-relaxed text-slate-300">
                  Bento Grid bất đối xứng 12 cột với chất liệu{' '}
                  <span className="text-cyan-400 font-medium">kính mờ phát sáng</span> — viền
                  neon cyan, đổ bóng dịu và stagger entrance từ framer-motion.
                </p>
                <div className="flex flex-wrap gap-3">
                  <StatTile title="Độ trễ" value="0" unit="ms" trend="flat" glowColor="cyan" icon={Zap} />
                  <StatTile title="Không gian" value="87%" trend="up" trendLabel="+4% hôm nay" glowColor="emerald" icon={Server} />
                </div>
              </div>
            </BentoCard>
          </motion.div>

          <motion.div variants={itemVariants} className="col-span-12 lg:col-span-4 flex flex-col gap-5">
            <BentoCard colSpan="col-span-12 lg:col-span-4" glowColor="violet" title="Đội ngũ" subtitle="3 thành viên đang online" icon={Users}>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/50 px-3 py-2 backdrop-blur-md">
                  <div className="h-8 w-8 rounded-lg border border-violet-500/30 bg-violet-950/40 flex items-center justify-center text-violet-400">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-white">Antigravity</div>
                    <div className="text-[10px] text-slate-400">Kiến trúc hệ thống</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-cyan-500/20 bg-slate-900/50 px-3 py-2 backdrop-blur-md">
                  <div className="h-8 w-8 rounded-lg border border-cyan-500/30 bg-cyan-950/40 flex items-center justify-center text-cyan-400">
                    <Palette className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-white">Cline</div>
                    <div className="text-[10px] text-slate-400">Giao diện & Motion UI</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-slate-900/50 px-3 py-2 backdrop-blur-md">
                  <div className="h-8 w-8 rounded-lg border border-emerald-500/30 bg-emerald-950/40 flex items-center justify-center text-emerald-400">
                    <Cpu className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-white">OpenCode</div>
                    <div className="text-[10px] text-slate-400">Chức năng & Logic</div>
                  </div>
                </div>
              </div>
            </BentoCard>

            <BentoCard colSpan="col-span-12 lg:col-span-4" glowColor="emerald" title="Hiệu suất" subtitle="Theo dõi chỉ số hệ thống" icon={Activity}>
              <div className="flex flex-col gap-3">
                <StatTile title="FPS" value="60" unit="fps" trend="up" trendLabel="Ổn định" glowColor="cyan" icon={Zap} />
                <StatTile title="Lỗi" value="0" unit="lỗi" trend="flat" glowColor="emerald" icon={Bell} />
              </div>
            </BentoCard>
          </motion.div>

          <motion.div variants={itemVariants} className="col-span-12">
            <SearchFilterBar
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onClear={() => setSearchValue('')}
              onSubmit={(e) => e.preventDefault()}
              onFilterToggle={() => setFilterOpen(!filterOpen)}
              filterOpen={filterOpen}
              filterPanel={
                <div className="flex flex-wrap gap-2">
                  {['Tất cả', 'Đang hoạt động', 'Hoàn thành', 'Đang triển khai'].map((f) => (
                    <button key={f} type="button" className="rounded-full border border-white/10 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-500/40 hover:text-cyan-300 transition">
                      {f}
                    </button>
                  ))}
                </div>
              }
            />
          </motion.div>

          <motion.div variants={itemVariants} className="col-span-12">
            <BentoCard colSpan="col-span-12" glowColor="cyan" title="Nhiệm vụ gần đây" subtitle="Danh sách 3 nhiệm vụ mới nhất" icon={Sparkles} headerAction={<StatusBadge status="in_progress" size="sm" />}>
              {isLoading ? (
                <GlassShimmer rows={4} />
              ) : MOCK_TASKS.length === 0 ? (
                <EmptyState title="Chưa có nhiệm vụ" message="Bento Grid đang trống — hãy tạo nhiệm vụ đầu tiên." actionText="Tạo nhiệm vụ" onAction={() => setModalOpen(true)} />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {MOCK_TASKS.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onSelect={(t) => console.log('select', t.id)}
                      onDelete={(id) => console.log('delete', id)}
                      onEdit={(t) => console.log('edit', t.id)}
                      onToggle={(id) => console.log('toggle', id)}
                    />
                  ))}
                </div>
              )}
            </BentoCard>
          </motion.div>

          <motion.div variants={itemVariants} className="col-span-12">
            <footer className="rounded-2xl border border-white/10 bg-slate-900/40 px-6 py-5 backdrop-blur-md text-center text-xs text-slate-500">
              CYBER BENTO WORKSPACE // TEAM OS v1.0 — Giao diện & Motion UI bởi Cline
            </footer>
          </motion.div>
        </motion.section>
      </main>

      <GlassModal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Tạo nhiệm vụ mới" size="md">
        <div className="flex flex-col gap-4 text-sm text-slate-300">
          <p>Form tạo nhiệm vụ sẽ được OpenCode kết nối logic ở Phần 2.</p>
          <NeonButton variant="cyan" fullWidth onClick={() => setModalOpen(false)}>
            Đóng
          </NeonButton>
        </div>
      </GlassModal>

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Thông báo hệ thống" side="right">
        <div className="flex flex-col gap-3 text-sm text-slate-300">
          <div className="rounded-xl border border-white/10 bg-slate-900/50 p-3">
            <div className="text-xs font-medium text-white">Hệ thống sẵn sàng</div>
            <div className="text-[11px] text-slate-400">Bento Workspace đã khởi tạo thành công.</div>
          </div>
        </div>
      </Drawer>

      <ToastStack toasts={toasts} onClose={removeToast} position="bottom-right" />
    </div>
  )
}
