"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Folder, Star, Clock, Rocket, Zap, Globe, Code, Sparkles,
  ChevronRight, LogOut, User, Activity, Shield, Flame,
} from "lucide-react"

// ========== HOOKS ==========

function useCountUp(target: number, duration: number = 2000, start: boolean = true) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!start) return
    let startTime: number | null = null
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(eased * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target, duration, start])
  return count
}

function useMouseParallax() {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2
      const y = (e.clientY / window.innerHeight - 0.5) * 2
      setOffset({ x, y })
    }
    window.addEventListener("mousemove", handler)
    return () => window.removeEventListener("mousemove", handler)
  }, [])
  return offset
}

// ========== SUB-COMPONENTS ==========

function ProgressRing({ progress, size = 64, color = "#4facfe" }: { progress: number; size?: number; color?: string }) {
  const radius = (size - 8) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (progress / 100) * circumference
  const id = `ring-${size}-${color.replace("#", "")}`

  return (
    <svg width={size} height={size} className="rotate-[-90deg]" aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#1a1a3a" strokeWidth="4" />
      <motion.circle
        cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={`url(#${id})`}
        strokeWidth="4" strokeLinecap="round" strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 2, ease: "easeOut", delay: 0.5 }}
      />
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={color} />
          <stop offset="100%" stopColor="#00f2fe" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function TimelineItem({ title, time, icon: Icon, delay }: {
  title: string; time: string; icon: React.ComponentType<{ className?: string }>; delay: number
}) {
  const [hovered, setHovered] = useState(false)
  return (
    <motion.div
      className="flex items-start gap-4 group cursor-pointer"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.5 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex flex-col items-center">
        <motion.div className="w-3 h-3 rounded-full bg-[#4facfe] relative" whileHover={{ scale: 1.5 }}>
          <div className="absolute inset-0 rounded-full bg-[#4facfe] animate-ping opacity-30" />
        </motion.div>
        <div className="w-[1px] h-12 bg-gradient-to-b from-[#4facfe]/40 to-[#4facfe]/0" />
      </div>
      <motion.div
        className="glass-card rounded-lg px-4 py-3 flex-1 transition-colors duration-300"
        animate={{
          borderColor: hovered ? "rgba(79,172,254,0.3)" : "rgba(79,172,254,0.15)",
          x: hovered ? 5 : 0,
        }}
      >
        <div className="flex items-center gap-2 mb-1">
          <Icon className="w-4 h-4 text-[#4facfe]" />
          <span className="text-sm font-medium text-[#e8e8f0]">{title}</span>
        </div>
        <span className="text-xs text-[#8888aa]">{time}</span>
        {/* Ripple in time hover effect */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              className="absolute inset-0 rounded-lg pointer-events-none"
              style={{ backgroundImage: "radial-gradient(circle at 50% 50%, rgba(79,172,254,0.06) 0%, rgba(0,0,0,0) 70%)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}

function Planet({ size, color, x, y, delay }: {
  size: number; color: string; x: string; y: string; delay: number
}) {
  const mouse = useMouseParallax()
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        width: size, height: size, left: x, top: y,
        backgroundImage: `radial-gradient(circle at 35% 35%, ${color}, rgba(0,0,0,0) 70%)`,
        boxShadow: `0 0 ${size / 2}px ${color}40`,
        x: mouse.x * (size / 6),
        y: mouse.y * (size / 6),
      }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 0.7, scale: 1, rotate: 360 }}
      transition={{
        opacity: { delay, duration: 1 },
        scale: { delay, duration: 1, ease: "backOut" },
        rotate: { duration: 60 + delay * 10, repeat: Infinity, ease: "linear" },
      }}
      aria-hidden="true"
    />
  )
}

// Cosmic Map component
function CosmicMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [selectedDot, setSelectedDot] = useState<number | null>(null)

  const dots = useRef(
    Array.from({ length: 40 }, () => ({
      x: Math.random() * 0.9 + 0.05,
      y: Math.random() * 0.9 + 0.05,
      size: Math.random() * 3 + 1.5,
      pulseSpeed: Math.random() * 0.03 + 0.01,
      pulseOffset: Math.random() * Math.PI * 2,
      hue: Math.floor(Math.random() * 60 + 180),
    }))
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = canvas.offsetWidth * 2
    canvas.height = canvas.offsetHeight * 2
    ctx.scale(2, 2)

    let time = 0
    let frame: number

    const draw = () => {
      time++
      const w = canvas.offsetWidth
      const h = canvas.offsetHeight
      ctx.clearRect(0, 0, w, h)

      // Draw connection lines between nearby dots
      for (let i = 0; i < dots.current.length; i++) {
        for (let j = i + 1; j < dots.current.length; j++) {
          const a = dots.current[i]
          const b = dots.current[j]
          const dist = Math.hypot(a.x - b.x, a.y - b.y)
          if (dist < 0.25) {
            ctx.beginPath()
            ctx.moveTo(a.x * w, a.y * h)
            ctx.lineTo(b.x * w, b.y * h)
            ctx.strokeStyle = `rgba(79,172,254,${0.08 * (1 - dist / 0.25)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }

      // Draw dots
      for (const dot of dots.current) {
        const pulse = Math.sin(time * dot.pulseSpeed + dot.pulseOffset) * 0.5 + 0.5
        const r = dot.size * (0.8 + pulse * 0.4)
        ctx.beginPath()
        ctx.arc(dot.x * w, dot.y * h, r, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${dot.hue}, 80%, 65%, ${0.5 + pulse * 0.5})`
        ctx.fill()
        // Glow
        ctx.beginPath()
        ctx.arc(dot.x * w, dot.y * h, r * 3, 0, Math.PI * 2)
        ctx.fillStyle = `hsla(${dot.hue}, 80%, 65%, ${0.05 + pulse * 0.05})`
        ctx.fill()
      }

      frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [])

  const handleClick = (e: React.MouseEvent) => {
    const rect = (e.target as HTMLElement).getBoundingClientRect()
    const cx = (e.clientX - rect.left) / rect.width
    const cy = (e.clientY - rect.top) / rect.height
    let closest = -1
    let minDist = Infinity
    dots.current.forEach((d, i) => {
      const dist = Math.hypot(d.x - cx, d.y - cy)
      if (dist < minDist) { minDist = dist; closest = i }
    })
    if (minDist < 0.1) setSelectedDot(closest === selectedDot ? null : closest)
  }

  return (
    <motion.div
      className="glass-card glass-card-hover rounded-xl p-4 relative overflow-hidden cursor-crosshair"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.6, duration: 0.5 }}
      whileHover={{ boxShadow: "0 0 30px rgba(79,172,254,0.1)" }}
    >
      <h3 className="text-sm font-semibold text-[#e8e8f0] mb-3 flex items-center gap-2">
        <Globe className="w-4 h-4 text-[#4facfe]" />
        Cosmic Map
      </h3>
      <div className="relative aspect-[4/3]" onClick={handleClick}>
        <canvas ref={canvasRef} className="w-full h-full rounded-lg" style={{ imageRendering: "auto" }} />
        <AnimatePresence>
          {selectedDot !== null && (
            <motion.div
              className="absolute glass-card rounded-lg px-3 py-2 text-xs pointer-events-none"
              style={{
                left: `${dots.current[selectedDot].x * 100}%`,
                top: `${dots.current[selectedDot].y * 100}%`,
              }}
              initial={{ opacity: 0, scale: 0.8, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: -30 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <span className="text-[#4facfe]">Sector {selectedDot + 1}</span>
              <br />
              <span className="text-[#8888aa]">{Math.floor(Math.random() * 999)} ly away</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

// Energy Meter component
function EnergyMeter() {
  const [energy, setEnergy] = useState(72)
  const [boosting, setBoosting] = useState(false)

  // Natural fluctuation
  useEffect(() => {
    const interval = setInterval(() => {
      setEnergy((prev) => {
        const delta = (Math.random() - 0.5) * 4
        return Math.max(10, Math.min(95, prev + delta))
      })
    }, 800)
    return () => clearInterval(interval)
  }, [])

  const handleBoost = () => {
    setBoosting(true)
    setEnergy(100)
    setTimeout(() => {
      setBoosting(false)
      setEnergy(72)
    }, 1500)
  }

  return (
    <motion.div
      className="glass-card glass-card-hover rounded-xl p-4 cursor-pointer relative overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.8, duration: 0.5 }}
      onClick={handleBoost}
      whileTap={{ scale: 0.97 }}
    >
      {/* Boost flash */}
      <AnimatePresence>
        {boosting && (
          <motion.div
            className="absolute inset-0 pointer-events-none z-20"
            style={{ backgroundImage: "radial-gradient(circle, rgba(79,172,254,0.2) 0%, rgba(0,0,0,0) 70%)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.6 }}
          />
        )}
      </AnimatePresence>
      <h3 className="text-sm font-semibold text-[#e8e8f0] mb-3 flex items-center gap-2">
        <Zap className="w-4 h-4 text-[#FFD700]" />
        Energy Level
      </h3>
      {/* Meter bar */}
      <div className="relative h-6 rounded-full bg-[#0a0a1a] border border-[#2a2a4a] overflow-hidden mb-2">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            backgroundImage: boosting
              ? "linear-gradient(90deg, #4facfe, #00f2fe, #FFD700, #00f2fe, #4facfe)"
              : "linear-gradient(90deg, #4facfe, #00f2fe, #4facfe)",
            backgroundSize: "200% 100%",
          }}
          animate={{
            width: `${energy}%`,
            backgroundPosition: boosting ? ["0% 0%", "200% 0%"] : undefined,
          }}
          transition={{
            width: { duration: 0.4, ease: "easeOut" },
            backgroundPosition: boosting ? { duration: 0.8, repeat: Infinity, ease: "linear" } : undefined,
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold text-[#e8e8f0] tabular-nums drop-shadow-lg">
            {Math.round(energy)}%
          </span>
        </div>
      </div>
      <p className="text-xs text-[#8888aa]">
        {boosting ? "POWER SURGE!" : "Click to boost"}
      </p>
    </motion.div>
  )
}

// Profile Sidebar Card
function ProfileSidebar() {
  return (
    <motion.aside
      className="glass-card rounded-xl p-5 flex flex-col items-center gap-4"
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.8, duration: 0.6 }}
    >
      {/* Avatar */}
      <motion.div
        className="w-16 h-16 rounded-full relative flex items-center justify-center"
        style={{
          backgroundImage: "linear-gradient(135deg, #4facfe, #00f2fe, #7B2CBF)",
          padding: "2px",
        }}
        whileHover={{ scale: 1.08, rotate: 5 }}
      >
        <div className="w-full h-full rounded-full bg-[#0a0a1a] flex items-center justify-center">
          <User className="w-7 h-7 text-[#4facfe]" />
        </div>
      </motion.div>
      <div className="text-center">
        <p className="text-sm font-semibold text-[#e8e8f0]">Wizard</p>
        <motion.div
          className="flex items-center gap-1.5 mt-1"
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-2 h-2 rounded-full bg-[#00f2fe]" />
          <span className="text-xs text-[#00f2fe] font-medium">ONLINE</span>
        </motion.div>
      </div>
      {/* Quick actions */}
      <div className="w-full flex flex-col gap-2 mt-2">
        {[
          { icon: Activity, label: "Dashboard" },
          { icon: Shield, label: "Security" },
          { icon: Flame, label: "Performance" },
        ].map((item, i) => (
          <motion.button
            key={item.label}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[#8888aa] hover:text-[#e8e8f0] transition-colors cursor-pointer text-left text-sm"
            style={{ backgroundColor: "rgba(26,26,47,0.5)" }}
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1 + i * 0.1 }}
            whileHover={{
              backgroundColor: "rgba(79,172,254,0.08)",
              x: 3,
            }}
          >
            <item.icon className="w-4 h-4" />
            {item.label}
          </motion.button>
        ))}
      </div>
    </motion.aside>
  )
}

// Stat Card with 3D tilt on hover
function StatCard({ label, value, icon: Icon, extra, delay, accentColor = "#4facfe" }: {
  label: string; value: string | number; icon: React.ComponentType<{ className?: string }>;
  extra: React.ReactNode; delay: number; accentColor?: string
}) {
  const [hovered, setHovered] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const cardRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10
    setTilt({ x: y, y: x })
  }

  const handleMouseLeave = () => {
    setHovered(false)
    setTilt({ x: 0, y: 0 })
  }

  return (
    <motion.div
      ref={cardRef}
      className="glass-card rounded-xl p-6 flex flex-col items-center gap-4 relative overflow-hidden group cursor-pointer"
      style={{ perspective: 600, transformStyle: "preserve-3d" }}
      initial={{ opacity: 0, y: 40 }}
      animate={{
        opacity: 1, y: 0,
        rotateX: tilt.x,
        rotateY: tilt.y,
      }}
      transition={{
        opacity: { delay, duration: 0.6 },
        y: { delay, duration: 0.6 },
        rotateX: { duration: 0.2 },
        rotateY: { duration: 0.2 },
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={{ boxShadow: `0 0 40px ${accentColor}20` }}
    >
      {/* Light flare on hover */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(circle at 50% 30%, ${accentColor}12 0%, rgba(0,0,0,0) 60%)`,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>
      <Icon className="w-6 h-6" style={{ color: accentColor }} />
      <div className="text-3xl font-bold text-[#e8e8f0] tabular-nums">{value}</div>
      <div className="text-sm text-[#8888aa] uppercase tracking-widest">{label}</div>
      <div className="mt-2">{extra}</div>
    </motion.div>
  )
}

// Recent Journeys with horizontal scroll + 3D flip
function RecentJourneys() {
  const journeys = [
    { label: "Nebula Core", color: "#4facfe", desc: "Deep space exploration" },
    { label: "Star Forge", color: "#00f2fe", desc: "Stellar manufacturing" },
    { label: "Dark Matter", color: "#ffbe76", desc: "Unknown territories" },
    { label: "Quantum Leap", color: "#7B2CBF", desc: "Dimensional shift" },
    { label: "Nova Pulse", color: "#FFD700", desc: "Energy harvesting" },
    { label: "Cosmos Hub", color: "#4facfe", desc: "Central command" },
  ]

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 2, duration: 0.5 }}
    >
      <h2 className="text-xl font-semibold text-[#e8e8f0] mb-4 text-glow">Recent Journeys</h2>
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide" style={{ scrollSnapType: "x mandatory" }}>
        {journeys.map((item, i) => (
          <motion.div
            key={item.label}
            className="glass-card rounded-xl min-w-[180px] aspect-square flex flex-col items-center justify-center gap-3 cursor-pointer group relative overflow-hidden flex-shrink-0"
            style={{ scrollSnapAlign: "start", perspective: 600 }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 2.1 + i * 0.08 }}
            whileHover={{ rotateY: 10, scale: 1.05 }}
          >
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{ backgroundImage: `radial-gradient(circle, ${item.color}15 0%, rgba(0,0,0,0) 70%)` }}
              aria-hidden="true"
            />
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${item.color}20` }}>
              <Code className="w-5 h-5" style={{ color: item.color }} />
            </div>
            <span className="text-sm font-medium text-[#e8e8f0]">{item.label}</span>
            <span className="text-xs text-[#8888aa]">{item.desc}</span>
          </motion.div>
        ))}
      </div>
    </motion.section>
  )
}

// ========== MAIN DASHBOARD ==========

interface DashboardProps {
  onLogout: () => void
}

export function Dashboard({ onLogout }: DashboardProps) {
  const mouse = useMouseParallax()
  const projectCount = useCountUp(24, 2000)
  const starCount = useCountUp(1337, 2500)
  const momentCount = useCountUp(89, 1800)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [logoutHovered, setLogoutHovered] = useState(false)

  const stats = [
    {
      label: "Cosmic Projects", value: projectCount, icon: Folder, accentColor: "#4facfe",
      extra: (
        <div className="relative">
          <ProgressRing progress={75} />
          {/* Orbit rings that spin on appear */}
          <motion.div
            className="absolute inset-0 border border-[#4facfe]/20 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          />
        </div>
      ),
    },
    {
      label: "Galactic Stars", value: starCount.toLocaleString(), icon: Star, accentColor: "#FFD700",
      extra: (
        <div className="flex gap-1" aria-hidden="true">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1 + i * 0.15 }}
            >
              <Star className="w-4 h-4 fill-[#FFD700] text-[#FFD700]" />
            </motion.div>
          ))}
        </div>
      ),
    },
    {
      label: "Voyage Hours", value: momentCount, icon: Clock, accentColor: "#00f2fe",
      extra: <ProgressRing progress={89} size={56} color="#00f2fe" />,
    },
  ]

  const timeline = [
    { title: "Deployed new constellation", time: "2 minutes ago", icon: Rocket },
    { title: "Pushed stellar update", time: "1 hour ago", icon: Code },
    { title: "Reached 1k light-years", time: "3 hours ago", icon: Globe },
    { title: "Created nebula project", time: "Yesterday", icon: Sparkles },
  ]

  const handleLogoutClick = () => setShowLogoutConfirm(true)
  const handleLogoutCancel = () => setShowLogoutConfirm(false)
  const handleLogoutConfirm = () => {
    setShowLogoutConfirm(false)
    onLogout()
  }

  return (
    <motion.div
      className="min-h-screen relative z-10 overflow-x-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      {/* ================= PLANETS ================= */}
      <div className="hidden sm:block">
        <Planet size={90} color="#4facfe" x="3%" y="12%" delay={0.5} />
        <Planet size={55} color="#ffbe76" x="88%" y="22%" delay={0.8} />
      </div>
      <div className="hidden lg:block">
        <Planet size={40} color="#00f2fe" x="78%" y="65%" delay={1.1} />
        <Planet size={30} color="#7B2CBF" x="10%" y="70%" delay={1.3} />
      </div>

      {/* ================= MASTER CONTAINER ================= */}
      <div className="
    w-full
    max-w-[1680px]
    2xl:max-w-[1760px]
    mx-auto
    px-6 sm:px-10 lg:px-16
    py-12
  ">

        {/* ================= HEADER ================= */}
        <motion.header
          className="flex items-center justify-between mb-14"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="text-sm tracking-[0.25em] uppercase text-[#8888aa]">
            Mission Control
          </span>

          <motion.button
            className="px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2"
            style={{ background: "linear-gradient(135deg,#DC143C,#8B0000)" }}
            onClick={handleLogoutClick}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <LogOut className="w-4 h-4 text-[#ff8888]" />
            <span className="text-[#ffcccc]">Logout</span>
          </motion.button>
        </motion.header>

        {/* ================= HERO ================= */}
        <section className="text-center mb-16">
          <h1 className="text-4xl sm:text-6xl 2xl:text-7xl font-bold text-[#e8e8f0] leading-tight">
            Welcome Back, Wizard!
          </h1>
          <p className="mt-4 text-[#8888aa] text-lg max-w-xl mx-auto">
            Your cosmic journey awaits
          </p>
        </section>

        {/* ================= PRIMARY GRID ================= */}
        <div className="
      grid
      grid-cols-1
      lg:grid-cols-[260px_minmax(0,1fr)]
      xl:grid-cols-[280px_minmax(0,1fr)]
      gap-14
    ">

          {/* Sidebar */}
          <div className="hidden lg:block">
            <div className="sticky top-10">
              <ProfileSidebar />
            </div>
          </div>

          {/* Main Content */}
          <div className="flex flex-col gap-16">

            {/* ================= STATS ================= */}
            <section className="
          grid
          grid-cols-1
          sm:grid-cols-2
          xl:grid-cols-3
          2xl:grid-cols-4
          gap-10
        ">
              {stats.map((stat, i) => (
                <StatCard key={stat.label} {...stat} delay={0.6 + i * 0.1} />
              ))}
            </section>

            {/* ================= TIMELINE + MAP ================= */}
            <div className="
          grid
          grid-cols-1
          lg:grid-cols-[minmax(0,38%)_minmax(0,62%)]
          gap-14
        ">

              {/* Timeline */}
              <section>
                <h2 className="text-xl font-semibold text-[#e8e8f0] mb-8">
                  Activity Timeline
                </h2>

                <div className="space-y-6 max-h-[480px] overflow-y-auto pr-4">
                  {timeline.map((item, i) => (
                    <TimelineItem
                      key={item.title}
                      {...item}
                      delay={1.2 + i * 0.1}
                    />
                  ))}
                </div>
              </section>

              {/* Cosmic Map */}
              <div className="min-h-[480px]">
                <CosmicMap />
              </div>

            </div>

            {/* ================= ENERGY + JOURNEYS ================= */}
            <div className="
                grid
                grid-cols-1
                lg:grid-cols-[minmax(340px,32%)_minmax(0,68%)]
                gap-14
                items-start
              ">

              <EnergyMeter />
              <div>
                <RecentJourneys />
              </div>
            </div>

            {/* ================= CTA ================= */}
            <div className="flex justify-end">
              <motion.button
                className="
              px-10 py-4
              rounded-full
              font-semibold
              bg-gradient-to-r
              from-[#4facfe]
              to-[#00f2fe]
              text-[#0a0a1a]
              flex items-center gap-2
            "
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
              >
                Continue Journey
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>

          </div>
        </div>
      </div>

      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Backdrop with red tint */}
            <motion.div
              className="absolute inset-0"
              style={{ backgroundImage: "radial-gradient(circle, rgba(220,20,60,0.15) 0%, rgba(10,10,26,0.9) 70%)" }}
              onClick={handleLogoutCancel}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* Modal card */}
            <motion.div
              className="relative glass-card rounded-2xl p-8 max-w-sm w-full mx-4 text-center"
              style={{ border: "1px solid rgba(220,20,60,0.3)" }}
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              {/* Warning icon */}
              <motion.div
                className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundImage: "linear-gradient(135deg, rgba(220,20,60,0.2), rgba(139,0,0,0.2))" }}
                animate={{ boxShadow: ["0 0 15px rgba(220,20,60,0.2)", "0 0 30px rgba(220,20,60,0.4)", "0 0 15px rgba(220,20,60,0.2)"] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <LogOut className="w-7 h-7 text-[#DC143C]" />
              </motion.div>

              <h3 className="text-xl font-bold text-[#e8e8f0] text-glow-crimson mb-2">
                End Your Voyage?
              </h3>
              <p className="text-sm text-[#8888aa] mb-6">
                Your progress will be saved. You can return anytime.
              </p>

              <div className="flex gap-3">
                <motion.button
                  className="flex-1 py-3 rounded-lg border border-[#2a2a4a] text-[#8888aa] text-sm font-semibold cursor-pointer bg-[#12122a]"
                  onClick={handleLogoutCancel}
                  whileHover={{ borderColor: "#4facfe", color: "#e8e8f0" }}
                  whileTap={{ scale: 0.97 }}
                >
                  Stay
                </motion.button>
                <motion.button
                  className="flex-1 py-3 rounded-lg text-sm font-bold cursor-pointer text-[#ffcccc]"
                  style={{ backgroundImage: "linear-gradient(135deg, #DC143C, #8B0000)" }}
                  onClick={handleLogoutConfirm}
                  whileHover={{ scale: 1.02, boxShadow: "0 0 25px rgba(220,20,60,0.4)" }}
                  whileTap={{ scale: 0.97 }}
                >
                  Leave Voyage
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
